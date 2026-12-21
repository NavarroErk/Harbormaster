from fastapi import FastAPI, APIRouter
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from pydantic import BaseModel
from pathlib import Path
from typing import Any
import asyncio
import json

from prometheus import list_jobs, list_usages, CPU_QUERY, MEMORY_QUERY, DISK_QUERY
from config import CONFIG_PATH, init_config
from mock_ecn import run_mock_ecn, docker_containers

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
    print(list(docker_containers.values())[0])
    return list(docker_containers.values())


app.include_router(api)

# In Docker, also serve the built React app. In dev, Vite does that instead.
static_dir = Path(__file__).parent / "static"
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
