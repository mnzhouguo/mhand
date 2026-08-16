# 感知与行动规则

**Canon Status：** Proposed  
**Category：** Rule  
**Last Updated：** 2026-08-14

## 核心规则

1. 摄像头、图片和视频提供视觉输入。
2. 识别模型从画面中估计 21 个手部关键点。
3. 关键点是估计结果，数量完整不代表位置绝对准确。
4. 仿真预览只证明软件链路的可视结果，不证明真机安全。
5. 真机命令必须经过独立安全检查；第一关不发送电机控制。

## 故事映射

- 观察窗＝视觉输入界面。
- 追踪星＝手部关键点估计。
- 雾、遮挡和边缘＝识别不稳定因素。
- 稳定环＝连续帧验证。

## Notes for Writers

每关只启用与本关知识目标有关的映射，不在第一关提前解释 curl、串口或舵机脉冲。

## Sources

- `esp32_servo_test/web/hand.js`
- `esp32_servo_test/web/hand3d.js`
- `PRODUCT_BLUEPRINT.md`
