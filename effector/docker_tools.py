import docker

client = docker.from_env()


def get_docker_containers() -> list[dict[str, str]]:
    """Return every container on this server, running or stopped, with its name and status."""
    docker_list = client.containers.list(all=True)
    temp_list = []
    for container in docker_list:
        temp_list.append({
            "container": container.name,
            "status": container.status,
        })
    return temp_list