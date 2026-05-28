import docker
from docker.errors import NotFound, ImageNotFound, APIError


def _get_client():
    return docker.from_env()


def start_container(image: str, container_name: str) -> dict:
    client = _get_client()

    # Stop existing container with same name if any
    try:
        old = client.containers.get(container_name)
        old.stop()
        old.remove()
    except NotFound:
        pass

    # Pull image if not available locally
    try:
        client.images.get(image)
    except ImageNotFound:
        client.images.pull(image)

    container = client.containers.run(
        image,
        detach=True,
        name=container_name,
        ports={"80/tcp": None},
        remove=False,
    )

    container.reload()
    port_bindings = container.ports.get("80/tcp")
    if not port_bindings:
        container.stop()
        container.remove()
        raise RuntimeError("Container started but no port binding found")

    host_port = int(port_bindings[0]["HostPort"])

    return {
        "container_id": container.id,
        "host_port": host_port,
        "target_url": f"http://localhost:{host_port}",
    }


def stop_container(container_id: str):
    client = _get_client()
    try:
        container = client.containers.get(container_id)
        container.stop()
        container.remove()
    except NotFound:
        pass


def get_container_status(container_id: str) -> str:
    client = _get_client()
    try:
        container = client.containers.get(container_id)
        return container.status  # running, exited, paused, etc.
    except NotFound:
        return "not_found"
