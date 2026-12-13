import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
from random import randint
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="SecureBox API", version="0.4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://skiddo06.github.io"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = Path(__file__).parent / "securebox.db"


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS device_state (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                device_id TEXT NOT NULL,
                device_name TEXT NOT NULL,
                connection TEXT NOT NULL,
                is_locked INTEGER NOT NULL,
                security_status TEXT NOT NULL,
                lid_status TEXT NOT NULL,
                active_otp TEXT,
                otp_expires_at TEXT
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS activity_log (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                detail TEXT NOT NULL,
                status TEXT NOT NULL,
                device_id TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                created_at REAL NOT NULL
            )
            """
        )
        existing = conn.execute("SELECT id FROM device_state WHERE id = 1").fetchone()
        if not existing:
            conn.execute(
                """
                INSERT INTO device_state (
                    id, device_id, device_name, connection,
                    is_locked, security_status, lid_status,
                    active_otp, otp_expires_at
                ) VALUES (1, 'SB-001', 'SecureBox #001', 'Simulated', 1, 'Normal', 'Closed', NULL, NULL)
                """
            )


init_db()


class DeviceState(BaseModel):
    device_id: str
    device_name: str
    connection: str
    is_locked: bool
    security_status: str
    lid_status: str


class TelemetryPayload(BaseModel):
    device_id: str = "SB-001"
    lid_open: bool = False
    tamper_detected: bool = False
    connection: str = "Wi-Fi (ESP32)"


class OtpRequest(BaseModel):
    device_id: str = "SB-001"
    reason: str = "Document retrieval"


class OtpVerifyRequest(BaseModel):
    device_id: str = "SB-001"
    otp: str = Field(..., min_length=6, max_length=6)
    reason: str = "Authorized access"


class ActivityEvent(BaseModel):
    id: str
    title: str
    detail: str
    status: Literal["Success", "Info", "Alert"]
    device_id: str
    timestamp: str


def fetch_device_row(conn: sqlite3.Connection) -> sqlite3.Row:
    row = conn.execute("SELECT * FROM device_state WHERE id = 1").fetchone()
    if not row:
        raise HTTPException(status_code=500, detail="Device state missing in database.")
    return row


def row_to_device_state(row: sqlite3.Row) -> DeviceState:
    return DeviceState(
        device_id=row["device_id"],
        device_name=row["device_name"],
        connection=row["connection"],
        is_locked=bool(row["is_locked"]),
        security_status=row["security_status"],
        lid_status=row["lid_status"],
    )


def record_event(
    conn: sqlite3.Connection,
    title: str,
    detail: str,
    status: Literal["Success", "Info", "Alert"] = "Info",
    device_id: str = "SB-001",
) -> ActivityEvent:
    now = datetime.now()
    entry = ActivityEvent(
        id=f"{int(now.timestamp() * 1000)}-{randint(100, 999)}",
        title=title,
        detail=detail,
        status=status,
        device_id=device_id,
        timestamp=now.strftime("%I:%M:%S %p"),
    )
    conn.execute(
        """
        INSERT INTO activity_log (id, title, detail, status, device_id, timestamp, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            entry.id,
            entry.title,
            entry.detail,
            entry.status,
            entry.device_id,
            entry.timestamp,
            now.timestamp(),
        ),
    )
    return entry


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "SecureBox API", "storage": "sqlite"}


@app.get("/api/device", response_model=DeviceState)
def get_device_state():
    with get_db() as conn:
        row = fetch_device_row(conn)
        return row_to_device_state(row)


@app.post("/api/device/reset-alert")
def reset_security_alert(device_id: str = "SB-001"):
    with get_db() as conn:
        row = fetch_device_row(conn)
        next_lid = "Closed" if bool(row["is_locked"]) else "Unlocked / Ready"
        conn.execute(
            """
            UPDATE device_state
            SET device_id = ?,
                security_status = 'Normal',
                lid_status = ?
            WHERE id = 1
            """,
            (device_id, next_lid),
        )
        event = record_event(
            conn,
            title="Security Alert Cleared",
            detail=f"Reset tamper/alert state back to Normal for {device_id}",
            status="Info",
            device_id=device_id,
        )
        updated_row = fetch_device_row(conn)
        return {"device": row_to_device_state(updated_row), "event": event}


@app.post("/api/esp32/telemetry")
def receive_esp32_telemetry(payload: TelemetryPayload):
    with get_db() as conn:
        row = fetch_device_row(conn)
        prev_tamper = row["security_status"] == "Alert"
        prev_lid = row["lid_status"]

        next_security = "Alert" if payload.tamper_detected else "Normal"
        if payload.tamper_detected:
            next_lid = "Tamper Alert"
        elif payload.lid_open:
            next_lid = "Open"
        else:
            next_lid = "Closed" if bool(row["is_locked"]) else "Unlocked / Ready"

        conn.execute(
            """
            UPDATE device_state
            SET device_id = ?,
                connection = ?,
                security_status = ?,
                lid_status = ?
            WHERE id = 1
            """,
            (payload.device_id, payload.connection, next_security, next_lid),
        )

        if payload.tamper_detected and not prev_tamper:
            record_event(
                conn,
                title="Tamper Sensor Triggered",
                detail=f"Hardware reported forced entry or enclosure disturbance on {payload.device_id}",
                status="Alert",
                device_id=payload.device_id,
            )
        elif next_lid != prev_lid and not payload.tamper_detected:
            record_event(
                conn,
                title=f"Lid Status: {next_lid}",
                detail=f"Telemetry update from {payload.device_id} ({payload.connection})",
                status="Info",
                device_id=payload.device_id,
            )

        updated_row = fetch_device_row(conn)
        return {
            "device": row_to_device_state(updated_row),
            "target_is_locked": bool(updated_row["is_locked"]),
        }


@app.get("/api/esp32/command")
def get_esp32_command(device_id: str = "SB-001"):
    with get_db() as conn:
        row = fetch_device_row(conn)
        is_locked = bool(row["is_locked"])
        return {
            "device_id": device_id,
            "is_locked": is_locked,
            "command": "LOCK" if is_locked else "UNLOCK",
        }


@app.post("/api/otp/generate")
def generate_otp(payload: OtpRequest):
    code = f"{randint(100000, 999999)}"
    expires = (datetime.now(timezone.utc) + timedelta(minutes=5)).isoformat()

    with get_db() as conn:
        conn.execute(
            """
            UPDATE device_state
            SET device_id = ?, active_otp = ?, otp_expires_at = ?
            WHERE id = 1
            """,
            (payload.device_id, code, expires),
        )
        event = record_event(
            conn,
            title="OTP Generated",
            detail=f"6-digit code issued for {payload.reason}",
            status="Info",
            device_id=payload.device_id,
        )

    return {
        "device_id": payload.device_id,
        "otp": code,
        "expires_in_seconds": 300,
        "event": event,
    }


@app.post("/api/otp/verify")
def verify_otp_and_toggle_lock(payload: OtpVerifyRequest):
    now_utc = datetime.now(timezone.utc)

    with get_db() as conn:
        row = fetch_device_row(conn)
        active_otp = row["active_otp"]
        expires_raw = row["otp_expires_at"]

        if not active_otp or not expires_raw:
            raise HTTPException(
                status_code=400, detail="No active OTP found. Generate one first."
            )

        expires_at = datetime.fromisoformat(expires_raw)
        if now_utc > expires_at:
            conn.execute(
                "UPDATE device_state SET active_otp = NULL, otp_expires_at = NULL WHERE id = 1"
            )
            raise HTTPException(
                status_code=400, detail="OTP has expired. Generate a new code."
            )

        if payload.otp.strip() != active_otp:
            record_event(
                conn,
                title="OTP Verification Failed",
                detail=f"Invalid OTP attempt ({payload.otp}) for {payload.reason}",
                status="Alert",
                device_id=payload.device_id,
            )
            raise HTTPException(status_code=401, detail="Invalid OTP code.")

        next_locked = 0 if bool(row["is_locked"]) else 1
        next_lid = "Closed" if next_locked == 1 else "Unlocked / Ready"

        conn.execute(
            """
            UPDATE device_state
            SET active_otp = NULL,
                otp_expires_at = NULL,
                is_locked = ?,
                lid_status = ?
            WHERE id = 1
            """,
            (next_locked, next_lid),
        )

        action_title = "Box Locked via OTP" if next_locked == 1 else "Box Unlocked via OTP"
        event = record_event(
            conn,
            title=action_title,
            detail=f"{payload.reason} verified by backend OTP check",
            status="Success",
            device_id=payload.device_id,
        )

        updated_row = fetch_device_row(conn)
        return {
            "device": row_to_device_state(updated_row),
            "event": event,
        }


@app.get("/api/activity", response_model=list[ActivityEvent])
def get_activity_log():
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT id, title, detail, status, device_id, timestamp
            FROM activity_log
            ORDER BY created_at DESC
            """
        ).fetchall()
        return [
            ActivityEvent(
                id=r["id"],
                title=r["title"],
                detail=r["detail"],
                status=r["status"],
                device_id=r["device_id"],
                timestamp=r["timestamp"],
            )
            for r in rows
        ]


@app.delete("/api/activity")
def clear_activity_log():
    with get_db() as conn:
        conn.execute("DELETE FROM activity_log")
    return {"cleared": True}