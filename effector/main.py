import asyncio
import os
from picogrid_ecn_client import load_config, ECNClient, Entity, EntityCategory, EntityStatus, EntityMetadata
from uuid import uuid5, NAMESPACE_DNS
from datetime import datetime, timezone
from docker_tools import get_docker_containers

async def main() -> None:
    """Connect to the broker and report this server's containers."""
    config = load_config()
    host_ip = os.environ.get("HOST_IP")
    


    async with ECNClient(config) as effector:
        while True:
            docker_containers = get_docker_containers()
            for container in docker_containers:
                container_entity = Entity(
                    id = uuid5(NAMESPACE_DNS, f"{config.integration_name}/{container["container"]}"),
                    category= EntityCategory.SYSTEM, # domain category of the entity
                    integration= config.integration_name, # who is reporting the entity
                    recorded_at= datetime.now(timezone.utc),
                    type= "container", # source-defined entity type
                    name= container["container"],
                    status= EntityStatus.ACTIVE if container["status"] == "running" else EntityStatus.INACTIVE,
                    metadata= EntityMetadata(properties={
                        "ports": container["ports"],
                        "image": container["image"],
                        "project": container["project"],
                        "host_ip": host_ip
                    })
                )
                # effector sends an Entity
                await effector.entities.publish(container_entity)
            print(f"Published entities at {datetime.now(timezone.utc)}")
            # ping docker every 5 seconds
            await asyncio.sleep(5)
            
            

    
    
asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
