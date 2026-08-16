import time

import serial


STEPS = [
    ("PING", "PONG ESP32-C3 LED TEST"),
    ("ON", "OK D4 ON"),
    ("STATUS", "STATUS D4=ON D5=OFF"),
    ("OFF", "OK D4 OFF"),
    ("STATUS", "STATUS D4=OFF D5=OFF"),
    ("D5 ON", "OK D5 ON"),
    ("STATUS", "STATUS D4=OFF D5=ON"),
    ("ALL OFF", "OK ALL OFF"),
    ("STATUS", "STATUS D4=OFF D5=OFF"),
]


def main() -> int:
    device = serial.Serial()
    device.port = "COM8"
    device.baudrate = 115200
    device.timeout = 1
    device.dtr = False
    device.rts = False
    device.open()

    failed = False
    try:
        time.sleep(0.2)
        device.reset_input_buffer()
        for command, expected in STEPS:
            device.write((command + "\n").encode("ascii"))
            device.flush()
            response = device.readline().decode("utf-8", errors="replace").strip()
            passed = response == expected
            failed |= not passed
            result = "PASS" if passed else "FAIL"
            print(f"{command:8} -> {response} [{result}]")
    finally:
        device.close()

    print("RESULT=" + ("FAIL" if failed else "PASS"))
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())

