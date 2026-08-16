import atexit
import json
import re
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

import serial
from serial import SerialException


HOST = "127.0.0.1"
HTTP_PORT = 8766
SERIAL_PORT = "COM8"
BAUD_RATE = 115200
WEB_ROOT = Path(__file__).parent / "web"

FINGER_NAMES = ("thumb", "index", "middle", "ring", "pinky")
ALLOWED_EXACT = {
    "PING",
    "STATUS",
    "CENTER",
    "OPEN",
    "FIST",
    "HELP",
    "INIT",
    "SCAN",
}
SINGLE_ANGLE = re.compile(r"^(S[1-5]|THUMB|INDEX|MIDDLE|RING|PINKY|F[1-5]|BOTH|ALL)\s+(\d{1,3})$")

CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".mp4": "video/mp4",
}

serial_lock = threading.Lock()
_serial_device: serial.Serial | None = None
_latest_vision: dict = {
    "pose": "unknown",
    "angles": [90, 90, 90, 90, 90],
    "curls": [0.5, 0.5, 0.5, 0.5, 0.5],
    "sync": False,
    "updated_at": 0.0,
}


def open_serial() -> serial.Serial:
    global _serial_device
    if _serial_device is not None and _serial_device.is_open:
        return _serial_device

    device = serial.Serial()
    device.port = SERIAL_PORT
    device.baudrate = BAUD_RATE
    device.timeout = 8
    device.write_timeout = 1
    device.dtr = False
    device.rts = False
    device.open()
    time.sleep(0.12)
    device.reset_input_buffer()
    _serial_device = device
    return device


def close_serial() -> None:
    global _serial_device
    if _serial_device is not None:
        try:
            _serial_device.close()
        except Exception:
            pass
        _serial_device = None


def send_line(device: serial.Serial, command: str) -> str:
    device.reset_input_buffer()
    device.write((command + "\n").encode("ascii"))
    device.flush()
    response = device.readline().decode("utf-8", errors="replace").strip()
    if not response:
        close_serial()
        raise SerialException("ESP32 未返回数据")
    if response.startswith("ERR"):
        raise SerialException(response)
    return response


def parse_status(response: str) -> dict:
    match = re.fullmatch(
        r"STATUS S1=(\d+) S2=(\d+) S3=(\d+) S4=(\d+) S5=(\d+) DRIVER=(OK|FAIL) ADDR=0x([0-9A-Fa-f]+)",
        response,
    )
    if not match:
        raise SerialException(f"无法解析设备状态：{response}")
    angles = [int(match.group(i)) for i in range(1, 6)]
    return {
        "s1": angles[0],
        "s2": angles[1],
        "s3": angles[2],
        "s4": angles[3],
        "s5": angles[4],
        "angles": angles,
        "fingers": dict(zip(FINGER_NAMES, angles)),
        "driver": match.group(6),
        "addr": f"0x{match.group(7)}",
    }


def clamp_angle(value: int) -> int:
    return max(0, min(180, int(value)))


def validate_command(command: str) -> str:
    command = command.strip().upper()
    if command == "FIST":
        return "HAND 180,180,180,180,180"
    if command == "OPEN":
        return "HAND 0,0,0,0,0"
    if command in ALLOWED_EXACT:
        return command

    if command.startswith("HAND"):
        payload = command[4:].strip()
        parts = [p.strip() for p in payload.replace(" ", "").split(",") if p.strip()]
        if len(parts) != 5:
            raise ValueError("HAND 需要 5 个角度，例如 HAND 0,45,90,135,180")
        angles = [clamp_angle(int(p)) for p in parts]
        return "HAND " + ",".join(str(a) for a in angles)

    match = SINGLE_ANGLE.fullmatch(command)
    if not match:
        raise ValueError("不支持的控制命令")
    angle = clamp_angle(int(match.group(2)))
    return f"{match.group(1)} {angle}"


def with_serial(action):
    with serial_lock:
        try:
            device = open_serial()
            return action(device)
        except (SerialException, OSError):
            close_serial()
            raise


def get_device_state() -> dict:
    def action(device: serial.Serial) -> dict:
        identity = send_line(device, "PING")
        status = parse_status(send_line(device, "STATUS"))
        return {
            "connected": True,
            "identity": identity,
            "port": SERIAL_PORT,
            "baud": BAUD_RATE,
            "vision": _latest_vision,
            **status,
        }

    return with_serial(action)


def execute_command(command: str) -> dict:
    def action(device: serial.Serial) -> dict:
        response = send_line(device, command)
        status = parse_status(send_line(device, "STATUS"))
        return {"ok": True, "command": command, "response": response, **status}

    return with_serial(action)


def apply_hand_angles(angles: list[int], pose: str = "custom", curls: list[float] | None = None, sync: bool = True) -> dict:
    if len(angles) != 5:
        raise ValueError("angles 必须包含 5 个值")
    cleaned = [clamp_angle(a) for a in angles]
    command = "HAND " + ",".join(str(a) for a in cleaned)
    result = execute_command(command)
    _latest_vision.update(
        {
            "pose": pose,
            "angles": cleaned,
            "curls": curls if curls is not None else [a / 180.0 for a in cleaned],
            "sync": sync,
            "updated_at": time.time(),
        }
    )
    result["vision"] = _latest_vision
    return result


class ControlHandler(BaseHTTPRequestHandler):
    server_version = "ESP32HandControl/2.0"

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length < 1 or length > 4096:
            raise ValueError("请求内容长度无效")
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def send_json(self, payload: dict, status: HTTPStatus = HTTPStatus.OK) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(data)

    def send_static(self, filename: str) -> None:
        path = WEB_ROOT / filename
        if not path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        data = path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", CONTENT_TYPES.get(path.suffix, "application/octet-stream"))
        self.send_header("Content-Length", str(len(data)))
        if path.suffix in {".js", ".html", ".css"}:
            self.send_header("Cache-Control", "no-store")
        else:
            self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path in ("/", "/index.html"):
            self.send_static("index.html")
        elif path in ("/learn", "/learn/"):
            self.send_static("learn/index.html")
        elif path == "/api/status":
            try:
                self.send_json(get_device_state())
            except (SerialException, OSError) as error:
                self.send_json(
                    {
                        "connected": False,
                        "error": str(error),
                        "port": SERIAL_PORT,
                        "vision": _latest_vision,
                    },
                    HTTPStatus.SERVICE_UNAVAILABLE,
                )
        elif path == "/api/vision":
            self.send_json({"ok": True, "vision": _latest_vision})
        else:
            relative = path.lstrip("/")
            if relative and ".." not in relative and (WEB_ROOT / relative).is_file():
                self.send_static(relative)
            else:
                self.send_error(HTTPStatus.NOT_FOUND)

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        try:
            if path == "/api/command":
                payload = self._read_json()
                command = validate_command(str(payload.get("command", "")))
                self.send_json(execute_command(command))
                return

            if path == "/api/hand":
                payload = self._read_json()
                angles = payload.get("angles")
                if not isinstance(angles, list):
                    raise ValueError("缺少 angles 数组")
                pose = str(payload.get("pose", "custom"))
                curls = payload.get("curls")
                sync = bool(payload.get("sync", True))
                if sync:
                    self.send_json(apply_hand_angles(angles, pose=pose, curls=curls, sync=True))
                else:
                    cleaned = [clamp_angle(a) for a in angles]
                    _latest_vision.update(
                        {
                            "pose": pose,
                            "angles": cleaned,
                            "curls": curls if isinstance(curls, list) else [a / 180.0 for a in cleaned],
                            "sync": False,
                            "updated_at": time.time(),
                        }
                    )
                    self.send_json({"ok": True, "synced": False, "vision": _latest_vision})
                return

            self.send_error(HTTPStatus.NOT_FOUND)
        except (ValueError, json.JSONDecodeError) as error:
            self.send_json({"ok": False, "error": str(error)}, HTTPStatus.BAD_REQUEST)
        except (SerialException, OSError) as error:
            self.send_json(
                {"ok": False, "error": str(error)}, HTTPStatus.SERVICE_UNAVAILABLE
            )

    def log_message(self, format: str, *args) -> None:
        print(f"[{self.log_date_time_string()}] {format % args}")


def main() -> None:
    atexit.register(close_serial)
    server = ThreadingHTTPServer((HOST, HTTP_PORT), ControlHandler)
    print(f"Dexterous hand page: http://{HOST}:{HTTP_PORT}", flush=True)
    print(f"Teen academy: http://{HOST}:{HTTP_PORT}/learn/", flush=True)
    print(f"Serial device: {SERIAL_PORT} @ {BAUD_RATE}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        close_serial()
        server.server_close()


if __name__ == "__main__":
    main()
