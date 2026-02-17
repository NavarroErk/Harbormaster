from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import subprocess
import json

app = FastAPI()

origins = [
    "http://192.168.40.175:5173",
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define the name of the config file
file_name_config = "config.json"

# Load JSON data to variable
with open(file_name_config, "r") as config_data:
    config = json.load(config_data)
    config_scripts = config["dashboard"]["scripts"]

# Root Endpoint
@app.get("/")
def get_root():
    return {"Endpoint Reached: " : "/"}

@app.get("/config")
def get_config():
    return config

# Define Argument Structure
class Arguments(BaseModel):
    # Optional Argument(s)
    arguments: list[str] = []

@app.post("/scripts/{script_name}")
def execute_script(script_name: str, args: Arguments):
    for category in config_scripts:
        for script in config_scripts[category]:
            if script_name == script:
                # store config to variables for ease of access
                script_info = config_scripts[category][script]
                host = script_info["host"]
                path = script_info["path"]
                # join arguments from list to space-separated string
                arguments = " ".join(args.arguments)
                # combine script path and arguments to form command
                command = f"{path} {arguments}"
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

