import argparse
import time

import serial


def main() -> int:
    parser = argparse.ArgumentParser(description="Control LuatOS ESP32-C3 onboard LEDs")
    parser.add_argument("command", nargs="+", help="ON, OFF, STATUS, D4 ON, D5 OFF, ...")
    parser.add_argument("--port", default="COM8")
    args = parser.parse_args()

    command = " ".join(args.command).upper()
    # Open with DTR/RTS inactive so connecting does not reset the ESP32-C3.
    device = serial.Serial()
    device.port = args.port
    device.baudrate = 115200
    device.timeout = 1
    device.dtr = False
    device.rts = False
    device.open()
    try:
        time.sleep(0.2)
        device.reset_input_buffer()
        device.write((command + "\n").encode("ascii"))
        response = device.readline().decode("utf-8", errors="replace").strip()
    finally:
        device.close()

    if not response:
        print("ERROR: no response")
        return 1

    print(response)
    return 0 if not response.startswith("ERR") else 2


if __name__ == "__main__":
    raise SystemExit(main())

