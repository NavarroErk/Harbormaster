import asyncio
import os
from pydantic import BaseModel
from typing import Literal
from picogrid_ecn_client import load_config, ECNClient, Entity, EntityCategory, EntityStatus, EntityMetadata
from uuid import uuid5, NAMESPACE_DNS, UUID
from datetime import datetime, timezone
from docker_tools import get_docker_containers



# What the FastAPI server must send to act on a container
class ContainerRequest(BaseModel):
    container_name: str
    action: Literal["start", "stop", "restart"]
    
# What this effector sends back once it is done
class ContainerResult(BaseModel):
    ok: bool
    message: str


async def main() -> None:
    """Connect to the broker and report this server's containers."""
    config = load_config()
    host_ip = os.environ.get("HOST_IP")
    server_entity_id = os.environ["SERVER_ENTITY_ID"] # required
    
    
    # Runs whenever the FastAPI server sends a container_action task
    async def handle_container_action(
        request: ContainerRequest
    ) -> ContainerResult:
        print("Got:", request.action, request.container_name)
        return ContainerResult(ok= True, message= "not wired up yet")
    


    async with ECNClient(config) as effector:
        # Tell the broker to send container_action tasks here (for this specific server)
        await effector.tasks.register(
            entity_id = UUID(server_entity_id),
            command = "container_action",
            request_model=ContainerRequest,
            handler=handle_container_action,
            result_model=ContainerResult,
        )
        
        
        # Keeps the program alive, so it can both report and answer tasks
        while True:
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
            # run loop every 5 seconds
            await asyncio.sleep(5)
            
            

    
    
asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
