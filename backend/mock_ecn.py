import asyncio
from picogrid_ecn_client import ECNClient
from picogrid_ecn_client.testing import MockECN


async def main() -> None:
    """Run the mock broker, and the backend client that listens to every effector."""
    async with MockECN(mqtt_port=1883) as mock:
        async with ECNClient(mock.client_config("harbormaster")) as backend:
            # print(backend.status.model_dump())
            print("Listening..." if backend.status.ready else "Not ready")

                # backend starts listening
            stream = await backend.entities.watch()
                

                
            # backend reads the Entity
            async for event in stream:
                print("Entity:", event.entity.name,"| Status:", event.entity.status)


asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)