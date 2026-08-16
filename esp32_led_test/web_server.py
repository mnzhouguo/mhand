import json
import re
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import serial
from serial import SerialException


HOST = "127.0.0.1"
HTTP_PORT = 8765
SERIAL_PORT = "COM8"
BAUD_RATE = 115200
WEB_ROOT = Path(__file__).parent / "web"

ALLOWED_COMMANDS = {
    "PING",
    "STATUS",
    "D4 ON",
    "D4 OFF",
    "D5 ON",
    "D5 OFF",
    "ALL ON",
    "ALL OFF",
    "BLINK D4",
    "BLINK D5",
}

CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
}

serial_lock = threading.Lock()


def open_serial() -> serial.Serial:
    device = serial.Serial()
    device.port = SERIAL_PORT
    device.baudrate = BAUD_RATE
    device.timeout = 1
    device.write_timeout = 1
    device.dtr = False
    device.rts = False
    device.open()
    time.sleep(0.12)
    device.reset_input_buffer()
    return device


def send_line(device: serial.Serial, command: str) -> str:
    device.write((command + "\n").encode("ascii"))
    device.flush()
    response = device.readline().decode("utf-8", errors="replace").strip()
    if not response:
        raise SerialException("ESP32 未返回数据")
    if response.startswith("ERR"):
        raise SerialException(response)
    return response


def parse_status(response: str) -> dict[str, bool]:
    match = re.fullmatch(r"STATUS D4=(ON|OFF) D5=(ON|OFF)", response)
    if not match:
        raise SerialException(f"无法解析设备状态：{response}")
    return {"d4": match.group(1) == "ON", "d5": match.group(2) == "ON"}


def get_device_state() -> dict:
    with serial_lock:
        with open_serial() as device:
            identity = send_line(device, "PING")
            status = parse_status(send_line(device, "STATUS"))
    return {
        "connected": True,
        "identity": identity,
        "port": SERIAL_PORT,
        "baud": BAUD_RATE,
        **status,
    }


def execute_command(command: str) -> dict:
    with serial_lock:
        with open_serial() as device:
            if command.startswith("BLINK "):
                led = command.removeprefix("BLINK ")
                for _ in range(3):
                    send_line(device, f"{led} ON")
                    time.sleep(0.22)
                    send_line(device, f"{led} OFF")
                    time.sleep(0.18)
                response = f"OK {led} BLINK"
            else:
                response = send_line(device, command)
            status = parse_status(send_line(device, "STATUS"))
    return {"ok": True, "command": command, "response": response, **status}


class ControlHandler(BaseHTTPRequestHandler):
    server_version = "ESP32Control/1.0"

    def send_json(self, payload: dict, status: HTTPStatus = HTTPStatus.OK) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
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
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:  # noqa: N802
        if self.path in ("/", "/index.html"):
            self.send_static("index.html")
        elif self.path == "/styles.css":
            self.send_static("styles.css")
        elif self.path == "/app.js":
            self.send_static("app.js")
        elif self.path == "/api/status":
            try:
                self.send_json(get_device_state())
            except (SerialException, OSError) as error:
                self.send_json(
                    {"connected": False, "error": str(error), "port": SERIAL_PORT},
                    HTTPStatus.SERVICE_UNAVAILABLE,
                )
        else:
            self.send_error(HTTPStatus.NOT_FOUND)

    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/api/command":
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 1 or length > 256:
                raise ValueError("请求内容长度无效")
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            command = str(payload.get("command", "")).strip().upper()
            if command not in ALLOWED_COMMANDS:
                raise ValueError("不支持的控制命令")
            self.send_json(execute_command(command))
        except (ValueError, json.JSONDecodeError) as error:
            self.send_json({"ok": False, "error": str(error)}, HTTPStatus.BAD_REQUEST)
        except (SerialException, OSError) as error:
            self.send_json(
                {"ok": False, "error": str(error)}, HTTPStatus.SERVICE_UNAVAILABLE
            )

    def log_message(self, format: str, *args) -> None:
        print(f"[{self.log_date_time_string()}] {format % args}")


def main() -> None:
    server = ThreadingHTTPServer((HOST, HTTP_PORT), ControlHandler)
    print(f"ESP32 control page: http://{HOST}:{HTTP_PORT}", flush=True)
    print(f"Serial device: {SERIAL_PORT} @ {BAUD_RATE}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

