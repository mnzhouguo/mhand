# 仿生灵巧手（5 舵机）

ESP32-C3 + PCA9685 五指舵机，电脑端 MediaPipe 识别人手姿态，反向同步驱动灵巧手，并在网页模拟映射。

## 硬件接线

| ESP32-C3 | PCA9685 |
| --- | --- |
| 3.3V | VCC |
| GND | GND |
| GPIO4 | SDA |
| GPIO5 | SCL |
| 外部 5V | V+（绿色端子，与 GND 共地） |

舵机通道：

| 手指 | 命令 | PCA9685 通道 |
| --- | --- | --- |
| 拇指 | S1 | CH0 |
| 食指 | S2 | CH1 |
| 中指 | S3 | CH2 |
| 无名指 | S4 | CH3 |
| 小指 | S5 | CH4 |

## 启动

```powershell
cd D:\code\embodiedai\esp32_servo_test
D:\code\embodiedai\esp32_led_test\.venv\Scripts\python.exe -m platformio run --target upload
py web_server.py
```

打开 http://127.0.0.1:8766

1. 点击「启动摄像头」并允许权限  
2. 做握拳 / 张开 / OK / 指点 / 耶 等姿势  
3. 页面右侧模拟灵巧手跟随，左侧视觉框显示关键点  
4. 开启「视觉反向同步到舵机」后，实物五指同步动作  
5. 每个手指可单独开「反向映射」，适配机械安装方向  

## 串口命令

```text
HAND 0,45,90,135,180
S1 90
OPEN
FIST
CENTER
STATUS
```
