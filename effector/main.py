import asyncio
from picogrid_ecn_client import load_config, ECNClient, Entity, EntityCategory, EntityStatus
from uuid import uuid4
from datetime import datetime, timezone
from docker_tools import get_docker_containers

async def main() -> None:
    """Connect to the broker and report this server's containers."""
    config = load_config()
    
    docker_containers = get_docker_containers()


    async with ECNClient(config) as effector:
        # print(effector.status.model_dump())
        # print(effector.status.ready)
        for container in docker_containers:
            container_entity = Entity(
                id = uuid4(),
                category= EntityCategory.SYSTEM, # domain category of the entity
                integration= config.integration_name, # who is reporting the entity
                recorded_at= datetime.now(timezone.utc),
                type= "container", # source-defined entity type
                name= container["container"],
                status=EntityStatus.ACTIVE if container["status"] == "running" else EntityStatus.INACTIVE,
            )
            # effector sends an Entity
            await effector.entities.publish(container_entity)
            
            

    
    
asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
