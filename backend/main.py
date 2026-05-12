from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

incidents = [
    {
        "id": "INC-1001",
        "name": "Ali Khan",
        "email": "ali@example.com",
        "user_type": "Student",
        "category": "Medical Emergency",
        "location": "Main Cafeteria",
        "description": "A student fainted near the cafeteria.",
        "priority": "Critical",
        "status": "In Progress",
        "assigned_to": "Medical Response Team",
        "submitted_at": "2026-04-25 10:30"
    },
    {
        "id": "INC-1002",
        "name": "Mariam",
        "email": "mariam@example.com",
        "user_type": "Faculty Member",
        "category": "Security Issue",
        "location": "Block B Parking",
        "description": "Suspicious activity near parking area.",
        "priority": "High",
        "status": "Pending",
        "assigned_to": "Security Officer",
        "submitted_at": "2026-04-25 11:10"
    }
]


@app.get("/")
def home():
    return {"message": "Smart Campus Emergency Backend is running"}


@app.get("/incidents")
def get_incidents():
    return incidents


@app.post("/incidents")
def create_incident(incident: dict):
    incident["id"] = "INC-" + str(uuid.uuid4())[:8].upper()
    incident["status"] = "Pending"
    incident["assigned_to"] = "Not Assigned"
    incident["submitted_at"] = datetime.now().strftime("%Y-%m-%d %H:%M")

    incidents.insert(0, incident)

    return {
        "message": "Incident submitted successfully",
        "incident": incident
    }


@app.get("/incidents/{incident_id}")
def track_incident(incident_id: str):
    for incident in incidents:
        if incident["id"].lower() == incident_id.lower():
            return incident

    return {"error": "Incident not found"}


@app.put("/incidents/{incident_id}")
def update_incident(incident_id: str, status: str, assigned_to: str):
    for incident in incidents:
        if incident["id"].lower() == incident_id.lower():
            incident["status"] = status
            incident["assigned_to"] = assigned_to
            return {
                "message": "Incident updated successfully",
                "incident": incident
            }

    return {"error": "Incident not found"}


@app.get("/dashboard")
def dashboard_stats():
    total = len(incidents)
    pending = len([i for i in incidents if i["status"] == "Pending"])
    progress = len([i for i in incidents if i["status"] == "In Progress"])
    resolved = len([i for i in incidents if i["status"] == "Resolved"])
    critical = len([i for i in incidents if i["priority"] == "Critical"])

    return {
        "total_incidents": total,
        "pending": pending,
        "in_progress": progress,
        "resolved": resolved,
        "critical": critical
    }