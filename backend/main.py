from fastapi import FastAPI, APIRouter
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from pydantic import BaseModel
from pathlib import Path
from typing import Any, Literal
from picogrid_ecn_client.exceptions import OutcomeUnknownError
from datetime import datetime, timezone
import asyncio
import json
import uuid

from prometheus import list_jobs, list_usages, CPU_QUERY, MEMORY_QUERY, DISK_QUERY
from config import CONFIG_PATH, init_config
from mock_ecn import run_mock_ecn, entities
import mock_ecn

@asynccontextmanager
async def lifespan(app:FastAPI):
    # startup logic
    mock_ecn_task = asyncio.create_task(run_mock_ecn())
    
    yield
    # shutdown logic (as necessary)
    mock_ecn_task.cancel()

app = FastAPI(lifespan=lifespan)

# Every endpoint starts with /api, so it never clashes with the frontend
api = APIRouter(prefix="/api")


init_config()
# Load the config file. Docker sets HARBORMASTER_CONFIG to its own path.
with open(CONFIG_PATH) as file:
    config = json.load(file)
                

@api.get("/servers_prometheus")
def get_servers_prometheus() -> list[dict[str, str | Any]]:
    prometheus_jobs = list_jobs()
    return prometheus_jobs

# Use BaseModel to define the body type for server_list
class Server(BaseModel):
    job: str
    name: str
    size: int
    color: str
@api.put("/servers_config")
def put_servers_config(server_list: list[Server]):
    # convert objects of type 'Server' to dict then write to config
    config["servers"] = [server.model_dump() for server in server_list]
    CONFIG_PATH.write_text(json.dumps(config, indent=2))
    return config["servers"]
        
@api.get("/servers_config")
def get_servers_config() -> list[dict]:
    return config["servers"]

@api.get("/cpu_usages_prometheus")
def get_cpu_usages_prometheus():
    prometheus_cpu_usages = list_usages(CPU_QUERY)
    return prometheus_cpu_usages

@api.get("/memory_usages_prometheus")
def get_memory_usages_prometheus():
    prometheus_memory_usages = list_usages(MEMORY_QUERY)
    return prometheus_memory_usages

@api.get("/disk_usages_prometheus")
def get_disk_usages_prometheus():
    prometheus_disk_usages = list_usages(DISK_QUERY)
    return prometheus_disk_usages

@api.get("/docker_containers")
def get_docker_containers() -> list[dict]:
    now = datetime.now(timezone.utc)
    
    containers_list = []
    for entity in entities.values():
        if entity["type"] != "container":
            continue
        if ((now - entity["last_seen"]).total_seconds() > 15):
            containers_list.append({**entity, "status" : "INACTIVE"})
        else:
            containers_list.append(entity)
    
    return containers_list



# What the frontend must send to create an action request
class FrontendProjectActionRequest(BaseModel):
    project_name: str
    action: Literal["start", "stop", "restart"]
    server: str
    
# What the FastAPI server must send to the client act on all containers in a project
class ProjectRequest(BaseModel):
    project_name: str
    action: Literal["start", "stop", "restart"]

# What this effector sends back once it is done
class ProjectResult(BaseModel):
    ok: bool
    message: str
    
@api.post("/container_action")
async def post_container_action(request: FrontendProjectActionRequest):
    # Tasks are addressed to an entity, so find the server the frontend named
    target_server_uuid = ""
    for entity in entities: # entity = UUID of Entity
        if entities[entity]["type"] == "server" and entities[entity]["name"] == request.server:
            target_server_uuid = entity
            break # target_server_uuid found

    # Target server has no history of reporting, no known target to reach
    if not target_server_uuid:
        return {"ok": False, "status": "NOT_FOUND", "message": f"{request.server} has not reported in"}

    try:
        # Hands the task to the broker, then waits for that effector to answer
        result = await mock_ecn.backend_client.tasks.send(
            target_entity_id= uuid.UUID(target_server_uuid),
            target_integration= request.server,
            command="container_action",
            request= ProjectRequest(
                project_name=request.project_name,
                action=request.action
            ),
            result_model= ProjectResult,
            timeout=60 # increase timeout for awaiting effector response
        )

        # The effector answered. this can still be a failure, but the only place for a success to reach
        if isinstance(result.data, ProjectResult):
            return {"ok": result.data.ok, "status": result.status, "message": result.data.message}

        # The task came back without a usable result, so the handler failed or was rejected
        return {"ok": False, "status": result.status, "message": result.error_message or "Unknown error"}

    # Nothing came back in time. The action may still have happened after the timeout period, status remains unknown
    except OutcomeUnknownError:
        return {"ok": False, "status": "NO_RESPONSE", "message": "No response from the server"}


app.include_router(api)

# In Docker, also serve the built React app. In dev, Vite does that instead.
static_dir = Path(__file__).parent / "static"
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
