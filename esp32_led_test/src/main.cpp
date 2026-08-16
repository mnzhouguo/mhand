#include <Arduino.h>

namespace {
constexpr uint8_t kLedD4 = 12;
constexpr uint8_t kLedD5 = 13;

bool d4On = false;
bool d5On = false;
String commandBuffer;

void setLed(uint8_t pin, bool on) {
  digitalWrite(pin, on ? HIGH : LOW);
  if (pin == kLedD4) {
    d4On = on;
  } else if (pin == kLedD5) {
    d5On = on;
  }
}

void printStatus() {
  Serial.printf("STATUS D4=%s D5=%s\r\n", d4On ? "ON" : "OFF",
                d5On ? "ON" : "OFF");
}

void handleCommand(String command) {
  command.trim();
  command.toUpperCase();

  if (command == "ON" || command == "D4 ON") {
    setLed(kLedD4, true);
    Serial.println("OK D4 ON");
  } else if (command == "OFF" || command == "D4 OFF") {
    setLed(kLedD4, false);
    Serial.println("OK D4 OFF");
  } else if (command == "D5 ON") {
    setLed(kLedD5, true);
    Serial.println("OK D5 ON");
  } else if (command == "D5 OFF") {
    setLed(kLedD5, false);
    Serial.println("OK D5 OFF");
  } else if (command == "ALL ON") {
    setLed(kLedD4, true);
    setLed(kLedD5, true);
    Serial.println("OK ALL ON");
  } else if (command == "ALL OFF") {
    setLed(kLedD4, false);
    setLed(kLedD5, false);
    Serial.println("OK ALL OFF");
  } else if (command == "STATUS") {
    printStatus();
  } else if (command == "PING") {
    Serial.println("PONG ESP32-C3 LED TEST");
  } else if (!command.isEmpty()) {
    Serial.println("ERR commands: ON, OFF, D4 ON, D4 OFF, D5 ON, D5 OFF, ALL ON, ALL OFF, STATUS, PING");
  }
}
}  // namespace

void setup() {
  pinMode(kLedD4, OUTPUT);
  pinMode(kLedD5, OUTPUT);
  setLed(kLedD4, false);
  setLed(kLedD5, false);

  Serial.begin(115200);
  delay(300);
  Serial.println("READY ESP32-C3 LED TEST D4=GPIO12 D5=GPIO13 ACTIVE_HIGH");

  // Visual boot self-test: D4 flashes twice, then remains off.
  for (int i = 0; i < 2; ++i) {
    setLed(kLedD4, true);
    delay(150);
    setLed(kLedD4, false);
    delay(150);
  }
}

void loop() {
  while (Serial.available() > 0) {
    const char incoming = static_cast<char>(Serial.read());
    if (incoming == '\n' || incoming == '\r') {
      if (!commandBuffer.isEmpty()) {
        handleCommand(commandBuffer);
        commandBuffer = "";
      }
    } else if (commandBuffer.length() < 64) {
      commandBuffer += incoming;
    } else {
      commandBuffer = "";
      Serial.println("ERR command too long");
    }
  }
  delay(1);
}

