from fastapi import FastAPI
from pydantic import BaseModel
import json

app = FastAPI()

@app.get("/")
def get_root():
    return {"Endpoint Reached: " : "/"}

class Argument(BaseModel):
    argument: list[str] = []

@app.post("/scripts/{script_name}")
def post_script(script_name: str, arg: Argument):
    return {"Endpoint Reached" : script_name}

# Define the name of the config file
file_name_config = "config.json"

# Load JSON data to variable
with open(file_name_config, "r") as config_data:
    config = json.load(config_data)

# Print config file contents
print(config)