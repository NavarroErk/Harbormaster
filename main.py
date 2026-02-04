from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import json

app = FastAPI()

# Define the name of the config file
file_name_config = "config.json"

# Load JSON data to variable
with open(file_name_config, "r") as config_data:
    config = json.load(config_data)
    config_scripts = config["scripts"]

# Root Endpoint
@app.get("/")
def get_root():
    return {"Endpoint Reached: " : "/"}

# Define Argument Structure
class Arguments(BaseModel):
    # Optional Argument(s)
    arguments: list[str] = []

@app.post("/scripts/{script_name}")
def post_script(script_name: str, args: Arguments):
    for category in config_scripts:
        for script in config_scripts[category]:
            if script_name == script:
                return {"Script Found": script_name}
    # Raise Exception If No Matching Script Is Found
    raise HTTPException(status_code=404, detail="Script Not Found") 

