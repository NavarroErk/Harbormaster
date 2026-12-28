import asyncio
import os
from pydantic import BaseModel
from typing import Literal
from picogrid_ecn_client import load_config, ECNClient, Entity, EntityCategory, EntityStatus, EntityMetadata
from uuid import uuid5, NAMESPACE_DNS, UUID
from datetime import datetime, timezone
from docker_tools import get_docker_containers, client



# What the FastAPI server must send to the client act on all containers in a project
class ProjectRequest(BaseModel):
    project_name: str
    action: Literal["start", "stop", "restart"]
    
# What this effector sends back once it is done
class ProjectResult(BaseModel):
    ok: bool
    message: str


async def main() -> None:
    """Connect to the broker and report this server's containers."""
    config = load_config()
    host_ip = os.environ.get("HOST_IP")
    server_entity_id = os.environ["SERVER_ENTITY_ID"] # required


    # Runs whenever the FastAPI server sends a container_action task
    async def handle_project_action(
        request: ProjectRequest
    ) -> ProjectResult:
        # Call get_docker_containers
        current_docker_containers = get_docker_containers()
        containers_to_handle = []
        # keep the ones where 'project' or 'name' matches -> 
        for container in current_docker_containers:
            if (container["project"] or container["container"]) == request.project_name:
                containers_to_handle.append(container)


        # for each match, client.containers.get(name) then .start() .stop() .restart() based on incoming action
        if not containers_to_handle:
            return ProjectResult(ok= False, message= f"{request.project_name} not found on this machine")
           
        failed_containers = []
        for container in containers_to_handle:
            try:
                getattr(client.containers.get(container["container"]), request.action)()
            except Exception as error:
                failed_containers.append(f"{container["container"]}: {error}")

        # result response when at least 1 container action fails
        if failed_containers:
            return ProjectResult(ok= False, message=f"Failed: {', '.join(failed_containers)}")
        
        # result response when all container actions succeeed
        return ProjectResult(ok= True, message= f"{request.action} done on all {len(containers_to_handle)} container(s)")



    async with ECNClient(config) as effector:
        # Tell the broker to send container_action tasks here (for this specific server)
        await effector.tasks.register(
            entity_id = UUID(server_entity_id),
            command = "container_action",
            request_model=ProjectRequest,
            handler=handle_project_action,
            result_model=ProjectResult,
        )


        # Keeps the program alive, so it can both report and answer tasks
        while True:
            try:
            # This server reports itself, so tasks have something to target
                await effector.entities.publish(Entity(
                    id = UUID(server_entity_id),
                    category = EntityCategory.SYSTEM,
                    integration = config.integration_name,
                    recorded_at = datetime.now(timezone.utc),
                    type = "server",
                    name = config.integration_name,
                    status = EntityStatus.ACTIVE,
                ))


                # A fresh list every time, so stopped containers show up as down
                docker_containers = get_docker_containers()
                for container in docker_containers:
                    container_entity = Entity(
                        id = uuid5(NAMESPACE_DNS, f"{config.integration_name}/{container["container"]}"),
                        category = EntityCategory.SYSTEM, # domain category of the entity
                        integration = config.integration_name, # who is reporting the entity
                        recorded_at = datetime.now(timezone.utc),
                        type = "container", # source-defined entity type
                        name = container["container"],
                        status = EntityStatus.ACTIVE if container["status"] == "running" else EntityStatus.INACTIVE,
                        metadata = EntityMetadata(properties = {
                            "ports": container["ports"],
                            "image": container["image"],
                            "project": container["project"],
                            "host_ip": host_ip
                        })
                    )
                    await effector.entities.publish(container_entity)
                    print(f"Published entities at {datetime.now(timezone.utc)}")
                    
                    
            except Exception as error:
                print("Publish failed:", error)
                
            # run loop every 5 seconds
            await asyncio.sleep(5)
            








asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
