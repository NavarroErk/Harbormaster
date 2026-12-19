from fastapi import FastAPI, APIRouter
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import json
import os
from prometheus import list_jobs
from typing import Any

app = FastAPI()

# Every endpoint starts with /api, so it never clashes with the frontend
api = APIRouter(prefix="/api")

# Load the config file. Docker sets HARBORMASTER_CONFIG to its own path.
config_path = os.environ.get("HARBORMASTER_CONFIG", "config.json")
with open(config_path) as file:
    config = json.load(file)
                

@api.get("/servers")
def get_servers() -> list[dict[str, str | Any]]:
    prometheus_jobs = list_jobs()
    return prometheus_jobs



app.include_router(api)

# In Docker, also serve the built React app. In dev, Vite does that instead.
static_dir = Path(__file__).parent / "static"
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
