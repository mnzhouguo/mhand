import time

import serial

ser = serial.Serial()
ser.port = "COM8"
ser.baudrate = 115200
ser.timeout = 1
ser.dtr = False
ser.rts = False
ser.open()
try:
    time.sleep(0.3)
    ser.reset_input_buffer()
    ser.write(b"SCAN\n")
    deadline = time.time() + 25
    while time.time() < deadline:
        line = ser.readline().decode("utf-8", errors="replace").strip()
        if not line:
            continue
        print(line)
        if line.startswith("SCANALL done"):
            break
finally:
    ser.close()
