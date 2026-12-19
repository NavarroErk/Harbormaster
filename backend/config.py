import os
from pathlib import Path

PROMETHEUS_URL = os.environ["PROMETHEUS_URL"]
CONFIG_PATH = Path(os.environ.get("HARBORMASTER_CONFIG", "config.json"))

def init_config() -> None:
    """Create config.json if it doesn't already exist."""
    if not CONFIG_PATH.exists():
        CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
        CONFIG_PATH.write_text('{"servers": []}')