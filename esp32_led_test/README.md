# ESP32-C3 onboard LED serial test

Target: LuatOS CORE ESP32-C3 with CH343, 4 MB flash.

- D4: GPIO12, active high
- D5: GPIO13, active high
- Serial: COM8 at 115200 baud
- Flash mode: DIO (required to free GPIO12 and GPIO13)

Examples:

```powershell
py control_led.py ON
py control_led.py STATUS
py control_led.py OFF
py control_led.py D5 ON
py control_led.py ALL OFF
py verify_flow.py
```

Build and upload (from this directory):

```powershell
.\.venv\Scripts\python.exe -m platformio run
.\.venv\Scripts\python.exe -m platformio run --target upload
```

`control_led.py` opens COM8 with DTR/RTS inactive so issuing a command does not
reset the board. Only one serial application can use COM8 at a time.

The original 4 MB flash backup is `original_flash_4mb.bin`.

## Local web control panel

```powershell
py web_server.py
```

Then open `http://127.0.0.1:8765`. The service binds only to localhost and
controls the board through COM8.
