from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from pathlib import Path
import subprocess
import shlex
import secrets
import json
import os

app = FastAPI()

# All API endpoints live under /api so they never clash with frontend pages
api = APIRouter(prefix="/api")

# Config file location (override with HARBORMASTER_CONFIG, e.g. in Docker)
file_name_config = os.environ.get("HARBORMASTER_CONFIG", "config.json")

# Built React app (frontend/dist). In Docker it is copied to ./static
static_dir = Path(os.environ.get("HARBORMASTER_STATIC", Path(__file__).parent / "static"))

# Load JSON data to variable
with open(file_name_config, "r") as config_data:
    config = json.load(config_data)
    config_scripts = config["dashboard"]["scripts"]
    config_secrets = config["dashboard"]["secrets"]

# Tokens handed out by /login. Kept in memory, so restarting the backend logs everyone out.
active_tokens = set()

class LoginRequest(BaseModel):
    password: str

@api.post("/login")
def login(body: LoginRequest):
    # compare_digest avoids leaking info through response timing
    if not secrets.compare_digest(body.password, config_secrets["harbormaster-password"]):
        raise HTTPException(status_code=401, detail="Wrong password")
    token = secrets.token_urlsafe(32)
    active_tokens.add(token)
    return {"token": token}

@api.post("/logout")
def logout(authorization: str = Header(default="")):
    active_tokens.discard(authorization.removeprefix("Bearer "))
    return {"status": "ok"}

# Add `dependencies=[Depends(require_auth)]` to any endpoint that should need a login
def require_auth(authorization: str = Header(default="")):
    if authorization.removeprefix("Bearer ") not in active_tokens:
        raise HTTPException(status_code=401, detail="Not logged in")

@api.get("/config", dependencies=[Depends(require_auth)])
def get_config():
    # never send secrets to the browser
    dashboard = {k: v for k, v in config["dashboard"].items() if k != "secrets"}
    return {"dashboard": dashboard}

@api.put("/config", dependencies=[Depends(require_auth)])
def update_config():
    pass

# Define Argument Structure
class Arguments(BaseModel):
    # Optional Argument(s)
    arguments: list[str] = []

@api.post("/scripts/{script_name}", dependencies=[Depends(require_auth)])
def execute_script(script_name: str, args: Arguments):
    for category in config_scripts:
        for script in config_scripts[category]:
            if script_name == script:
                # store config to variables for ease of access
                script_info = config_scripts[category][script]
                host = script_info["host"]
                path = script_info["path"]
                # quote path and each argument so the remote shell treats them as plain text
                # (prevents injection like "bob; rm -rf ~")
                command = " ".join([shlex.quote(path)] + [shlex.quote(arg) for arg in args.arguments])
                print("\nHost:", host,  "\nCommand:", command)
                # attempt to make ssh connection and run the command on the host machine
                try:
                    result = subprocess.run(
                        ["ssh", host, command],
                        capture_output=True, # Captures stdout and stderr
                        text=True, # Decodes output as a string
                        check=True, # Raises an exception on non-zero exit status
                    )
                    if result.stdout:
                        print("STDOUT:", result.stdout)
                    else:
                        print("STDERR:", result.stderr)
                    return {"Result" : result.stdout}
                except subprocess.CalledProcessError as e:
                    print(f"Command failed with return code {e.returncode}")
                    print("\nSTDOUT:", e.stdout, "\nSTDERR:", e.stderr)
                    return {"\nSTDOUT:" : e.stdout, "\nSTDERR:" : e.stderr}

    # Raise Exception If No Matching Script Is Found
    raise HTTPException(status_code=404, detail="Script Not Found")


app.include_router(api)

# Serve the frontend last, so /api routes take priority.
# Skipped when there is no build (e.g. local dev, where Vite serves the frontend).
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
