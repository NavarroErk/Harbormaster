from fastapi import FastAPI, APIRouter
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from pathlib import Path
from typing import Any
import json
import os
from prometheus import list_jobs
from config import CONFIG_PATH, init_config

app = FastAPI()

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


app.include_router(api)

# In Docker, also serve the built React app. In dev, Vite does that instead.
static_dir = Path(__file__).parent / "static"
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
