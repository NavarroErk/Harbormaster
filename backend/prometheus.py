from fastapi import HTTPException
import httpx
from config import PROMETHEUS_URL
from typing import Any

def fetch_prometheus(
    endpoint: str
) -> dict[str, Any]:
    """Pass in an endpoint to reach the Prometheus API on a predefined base URL.

    Args:
        endpoint (str): the Prometheus endpoint to reach: "/api/v1/query?query=up"
        
    Returns:
        dict: prometheus data

    Raises:
        HTTPException: 502 if Prometheus can not be reached.
    """
    try:
        with httpx.Client(timeout=5.0) as client:
            response = client.get(f"{PROMETHEUS_URL}{endpoint}")
            response.raise_for_status()
            data = response.json()
            return data
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Can't reach Prometheus")
    
def list_jobs() -> list[dict[str, Any]]:
    """Calls fetch_prometheus and returns a list of jobs with their title, ip, active status, and uptime length.

    Args:
        None:

    Returns:
        list[dict[str, str]]: Job, IP, Active-status for each job in Prometheus

    Raises:
        HTTPException: 502 If Prometheus can't be reached.
    """
    jobs_response = fetch_prometheus("/api/v1/query?query=up")
    uptimes_response = fetch_prometheus("/api/v1/query?query=time() - node_boot_time_seconds or time() - windows_system_boot_time_timestamp")
    
    jobs_list = []
    uptimes_dict = {}
    
    # build uptimes_dict
    for result in uptimes_response["data"]["result"]:
        uptimes_dict[result["metric"]["instance"]] = round(float(result["value"][1]))

    # build jobs_list - use uptimes_dict for uptime values
    for result in jobs_response["data"]["result"]:
        jobs_list.append({
            "job": result["metric"]["job"],
            "instance": result["metric"]["instance"],
            "active": result["value"][1] == "1",
            "uptime": uptimes_dict.get(result["metric"]["instance"])
        })

    return jobs_list
