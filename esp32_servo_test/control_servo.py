import argparse
import time

import serial


def main() -> int:
    parser = argparse.ArgumentParser(description="Control two PCA9685 servos via ESP32-C3")
    parser.add_argument(
        "command",
        nargs="+",
        help="S1 90, S2 45, BOTH 120, CENTER, SWEEP, STATUS, PING, HELP",
    )
    parser.add_argument("--port", default="COM8")
    parser.add_argument("--timeout", type=float, default=8.0, help="Read timeout seconds")
    args = parser.parse_args()

    command = " ".join(args.command).upper()
    device = serial.Serial()
    device.port = args.port
    device.baudrate = 115200
    device.timeout = args.timeout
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
