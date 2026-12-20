import docker
from typing import Any

client = docker.from_env()


def get_docker_containers() -> list[dict[str, Any]]:
    """Return every container on this server, running or stopped, with its basic info."""
    docker_list = client.containers.list(all=True)
    temp_list = []
    for container in docker_list:
        temp_list.append({
            "container": container.name,
            "status": container.status,
            "ports": container.ports,
            "image": container.attrs["Config"]["Image"],
            "project": container.labels.get("com.docker.compose.project"),
        })
    return temp_list