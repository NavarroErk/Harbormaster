from picogrid_ecn_client import ECNClient
from picogrid_ecn_client.testing import MockECN

entities = {}
backend_client = None

async def run_mock_ecn() -> None:
    """Run the mock broker, and the backend client that listens to every effector."""
    async with MockECN(mqtt_port=1883) as mock:
        async with ECNClient(mock.client_config("harbormaster")) as backend:
            global backend_client
            backend_client = backend
            print("Connected, reporting containers..." if backend.status.ready else "Not ready")

            # backend starts listening
            stream = await backend.entities.watch()

            # backend reads the Entity
            async for event in stream:
                entities[str(event.entity.id)] = {
                    "name": event.entity.name,
                    "type": event.entity.type,
                    "status": event.entity.status,
                    "server": event.entity.integration,
                    "last_seen": event.entity.recorded_at,
                    **event.entity.metadata.properties,
                }

