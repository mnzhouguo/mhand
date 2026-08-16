#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>

namespace {
constexpr int kSdaPin = 4;
constexpr int kSclPin = 5;
constexpr uint8_t kPcaAddress = 0x40;
constexpr uint8_t kServoCount = 5;
constexpr uint8_t kServoChannels[kServoCount] = {0, 1, 2, 3, 4};
constexpr uint16_t kPulseMinUs = 500;
constexpr uint16_t kPulseMaxUs = 2500;
constexpr uint8_t kAngleMin = 0;
constexpr uint8_t kAngleMax = 180;
constexpr uint8_t kCenterAngle = 90;

Adafruit_PWMServoDriver pwm(kPcaAddress);
String commandBuffer;
uint8_t servoAngles[kServoCount] = {
    kCenterAngle, kCenterAngle, kCenterAngle, kCenterAngle, kCenterAngle};
bool driverReady = false;

void initWire() {
  Wire.begin(kSdaPin, kSclPin);
  Wire.setClock(100000);
  delay(20);
}

bool probePca() {
  Wire.beginTransmission(kPcaAddress);
  return Wire.endTransmission() == 0;
}

bool initDriver() {
  initWire();
  pwm.begin();
  initWire();
  if (!probePca()) {
    return false;
  }
  pwm.reset();
  pwm.setOscillatorFrequency(27000000);
  pwm.setPWMFreq(50);
  delay(10);
  return true;
}

uint8_t clampAngle(int angle) {
  if (angle < kAngleMin) {
    return kAngleMin;
  }
  if (angle > kAngleMax) {
    return kAngleMax;
  }
  return static_cast<uint8_t>(angle);
}

void setServoByIndex(uint8_t index, uint8_t angle) {
  if (index >= kServoCount) {
    return;
  }
  const uint16_t pulseUs =
      map(angle, kAngleMin, kAngleMax, kPulseMinUs, kPulseMaxUs);
  pwm.writeMicroseconds(kServoChannels[index], pulseUs);
  servoAngles[index] = angle;
}

void setAll(uint8_t angle) {
  for (uint8_t i = 0; i < kServoCount; ++i) {
    setServoByIndex(i, angle);
  }
}

void printStatus() {
  Serial.printf(
      "STATUS S1=%u S2=%u S3=%u S4=%u S5=%u DRIVER=%s ADDR=0x%02X\r\n",
      servoAngles[0], servoAngles[1], servoAngles[2], servoAngles[3],
      servoAngles[4], driverReady ? "OK" : "FAIL", kPcaAddress);
}

bool parseAngleToken(const String &token, uint8_t *angleOut) {
  if (token.length() == 0) {
    return false;
  }
  for (size_t i = 0; i < token.length(); ++i) {
    if (!isDigit(token.charAt(i))) {
      return false;
    }
  }
  *angleOut = clampAngle(token.toInt());
  return true;
}

int servoIndexFromName(const String &name) {
  if (name == "S1" || name == "THUMB" || name == "F1") {
    return 0;
  }
  if (name == "S2" || name == "INDEX" || name == "F2") {
    return 1;
  }
  if (name == "S3" || name == "MIDDLE" || name == "F3") {
    return 2;
  }
  if (name == "S4" || name == "RING" || name == "F4") {
    return 3;
  }
  if (name == "S5" || name == "PINKY" || name == "F5") {
    return 4;
  }
  return -1;
}

bool parseHandPayload(const String &payload, uint8_t out[kServoCount]) {
  int start = 0;
  for (uint8_t i = 0; i < kServoCount; ++i) {
    int comma = payload.indexOf(',', start);
    String token;
    if (i == kServoCount - 1) {
      token = payload.substring(start);
    } else {
      if (comma < 0) {
        return false;
      }
      token = payload.substring(start, comma);
      start = comma + 1;
    }
    token.trim();
    if (!parseAngleToken(token, &out[i])) {
      return false;
    }
  }
  return true;
}

void handleCommand(String command) {
  command.trim();
  command.toUpperCase();
  if (command.isEmpty()) {
    return;
  }

  if (command == "PING") {
    Serial.println("PONG ESP32-C3 HAND 5DOF PCA9685");
    return;
  }

  if (command == "HELP") {
    Serial.println(
        "OK cmds: S1..S5 <0-180>, HAND a,b,c,d,e, BOTH/ALL <angle>, "
        "CENTER, OPEN, FIST, STATUS, SCAN, INIT, PING, HELP");
    return;
  }

  if (command == "INIT") {
    driverReady = initDriver();
    if (driverReady) {
      setAll(kCenterAngle);
      Serial.println("OK INIT DRIVER=OK");
    } else {
      Serial.println("ERR INIT DRIVER=FAIL");
    }
    return;
  }

  if (command == "STATUS") {
    printStatus();
    return;
  }

  if (command == "SCAN") {
    initWire();
    uint8_t found = 0;
    Serial.print("SCAN");
    for (uint8_t address = 1; address < 127; ++address) {
      Wire.beginTransmission(address);
      if (Wire.endTransmission() == 0) {
        Serial.printf(" 0x%02X", address);
        ++found;
      }
    }
    if (found == 0) {
      Serial.println(" none");
    } else {
      Serial.printf(" count=%u\r\n", found);
    }
    return;
  }

  if (!driverReady && command != "PING" && command != "STATUS" &&
      command != "HELP" && command != "SCAN" && command != "INIT") {
    Serial.println("ERR PCA9685 not ready; send INIT or check wiring");
    return;
  }

  if (command == "CENTER") {
    setAll(kCenterAngle);
    Serial.println("OK CENTER");
    return;
  }

  if (command == "OPEN") {
    setAll(0);
    Serial.println("OK OPEN");
    return;
  }

  if (command == "FIST") {
    setAll(180);
    Serial.println("OK FIST");
    return;
  }

  if (command.startsWith("HAND ")) {
    uint8_t angles[kServoCount] = {};
    String payload = command.substring(5);
    payload.trim();
    if (!parseHandPayload(payload, angles)) {
      Serial.println("ERR HAND needs 5 angles: HAND 0,30,60,90,120");
      return;
    }
    for (uint8_t i = 0; i < kServoCount; ++i) {
      setServoByIndex(i, angles[i]);
    }
    Serial.printf("OK HAND %u,%u,%u,%u,%u\r\n", angles[0], angles[1],
                  angles[2], angles[3], angles[4]);
    return;
  }

  const int space = command.indexOf(' ');
  if (space <= 0) {
    Serial.println("ERR unknown command; send HELP");
    return;
  }

  const String target = command.substring(0, space);
  String angleToken = command.substring(space + 1);
  angleToken.trim();

  uint8_t angle = 0;
  if (!parseAngleToken(angleToken, &angle)) {
    Serial.println("ERR angle must be integer 0-180");
    return;
  }

  if (target == "BOTH" || target == "ALL") {
    setAll(angle);
    Serial.printf("OK ALL=%u\r\n", angle);
    return;
  }

  const int index = servoIndexFromName(target);
  if (index >= 0) {
    setServoByIndex(static_cast<uint8_t>(index), angle);
    Serial.printf("OK S%u=%u\r\n", index + 1, servoAngles[index]);
    return;
  }

  Serial.println("ERR unknown command; send HELP");
}
}  // namespace

void setup() {
  Serial.begin(115200);
  delay(300);

  driverReady = initDriver();
  if (driverReady) {
    setAll(kCenterAngle);
  }

  Serial.println(
      "READY ESP32-C3 HAND 5DOF PCA9685 SDA=GPIO4 SCL=GPIO5 CH0-CH4");
  printStatus();
}

void loop() {
  while (Serial.available() > 0) {
    const char incoming = static_cast<char>(Serial.read());
    if (incoming == '\n' || incoming == '\r') {
      if (!commandBuffer.isEmpty()) {
        handleCommand(commandBuffer);
        commandBuffer = "";
      }
    } else if (commandBuffer.length() < 96) {
      commandBuffer += incoming;
    } else {
      commandBuffer = "";
      Serial.println("ERR command too long");
    }
  }
  delay(1);
}
