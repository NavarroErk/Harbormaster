from fastapi import HTTPException
import httpx
from config import PROMETHEUS_URL
from typing import Any
import time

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
        list[dict[str, Any]]: Job, IP, Active-status, uptime for each job in Prometheus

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


CPU_QUERY = "100 - avg by (job) (rate(node_cpu_seconds_total{mode='idle'}[1m]) or rate(windows_cpu_time_total{mode='idle'}[1m])) * 100"
MEMORY_QUERY = "100 * (1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) or 100 * (1 - windows_memory_available_bytes / windows_memory_physical_total_bytes)"
DISK_QUERY = "max by (job) (100 * (1 - node_filesystem_avail_bytes{mountpoint='/'} / node_filesystem_size_bytes{mountpoint='/'}) or 100 * (1 - windows_logical_disk_free_bytes{volume='C:'} / windows_logical_disk_size_bytes{volume='C:'}))"
def list_usages(query) -> list[dict[str, Any]]:
    """Calls fetch_prometheus and returns a list of jobs with their past 5 minutes CPU, Memory, Disk usage.

    Args:
        Query: Prometheus query to fetch usage for CPU, Memory, Disk

    Returns:
        list[dict[str, str]]: Job, Usage for each job in Prometheus

    Raises:
        HTTPException: 502 If Prometheus can't be reached.
    """
    
    end = time.time()
    start = end - 300

    # fetch jobs/usage at given range for all jobs
    prometheus_response = fetch_prometheus(
        f"/api/v1/query_range?query={query}"
        + f"&start={start}&end={end}&step=5"
    )
    
    usage_list = []
    
    for item in prometheus_response["data"]["result"]:
        points = []
        # append "time:value" dict at each point to points list
        for pair in item["values"]:
            points.append({
                "time" : pair[0],
                "value" : float(pair[1])
            })
        
        # append job and points-list dict to usage list
        usage_list.append({
            "job": item["metric"]["job"],
            "points": points
        })

    return usage_list
