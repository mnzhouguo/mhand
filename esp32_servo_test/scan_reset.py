import time
import serial

ser = serial.Serial()
ser.port = "COM8"
ser.baudrate = 115200
ser.timeout = 2
ser.dtr = False
ser.rts = False
ser.open()
try:
    ser.dtr = True
    time.sleep(0.15)
    ser.dtr = False
    time.sleep(1.5)
    ser.reset_input_buffer()
    deadline = time.time() + 2
    while time.time() < deadline:
        line = ser.readline().decode("utf-8", errors="replace").strip()
        if line:
            print("BOOT:", line)
    ser.write(b"STATUS\n")
    print("STATUS:", ser.readline().decode("utf-8", errors="replace").strip())
    ser.write(b"SCAN\n")
    print("SCAN:", ser.readline().decode("utf-8", errors="replace").strip())
finally:
    ser.close()
