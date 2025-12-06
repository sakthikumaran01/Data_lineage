# lineage_agent.py

import os
import requests

# Base URL of your lineage backend API
LINEAGE_API_BASE = os.getenv("LINEAGE_API_BASE", "http://localhost:4000/api")


def send_lineage_event(
    job_name: str,
    inputs: list[str],
    outputs: list[str],
    domain: str = "Sales",
    environment: str = "Prod",
    technology: str = "PySpark",
):
    """
    Send a lineage event to the backend.

    - job_name: unique job identifier
    - inputs: list of dataset names read by the job
    - outputs: list of dataset names written by the job
    - domain: business domain (Sales / Purchase / Revenue)
    - environment: environment (Dev / UAT / Prod)
    - technology: PySpark (for this agent)
    """
    payload = {
        "job": {
            "name": job_name,
            "technology": technology,
            "domain": domain,
            "environment": environment,
        },
        "inputs": [{"type": "dataset", "name": inp} for inp in inputs],
        "outputs": [{"type": "dataset", "name": out} for out in outputs],
    }

    try:
        url = f"{LINEAGE_API_BASE}/ingest/lineage"
        print(f"[lineage_agent] Sending lineage to {url} …")
        print(f"[lineage_agent] Payload: {payload}")

        resp = requests.post(url, json=payload, timeout=5)
        resp.raise_for_status()

        print("[lineage_agent] ✅ Lineage event sent successfully.")
    except Exception as e:
        # For demo, just log the error but don't crash the job
        print(f"[lineage_agent] ❌ Failed to send lineage event: {e}")
