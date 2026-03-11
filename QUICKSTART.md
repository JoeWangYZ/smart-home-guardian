# Smart Home Guardian

OpenClaw 驱动的智能家居安全管家

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置
cp config.example.json config.json
# 编辑 config.json，填入你的 OpenClaw Gateway 地址

# 3. 运行
npm run dev
```

## 功能特性

- ✅ 基础架构（Gateway 连接、事件存储）
- ✅ 移动侦测模拟
- ✅ 多级响应机制（低/中/高风险）
- ✅ 控制台通知
- ✅ 离家/在家模式切换
- ✅ 事件查询和日报生成
- ⏳ AI 图像识别（待实现）
- ⏳ Telegram/飞书通知（待实现）
- ⏳ 真实摄像头集成（待实现）

## 项目结构

```
src/
├── index.ts          # 主入口
├── cli.ts            # CLI 命令
├── guardian.ts       # 核心守护进程
├── gateway.ts        # OpenClaw Gateway 客户端
├── events.ts         # 事件存储
├── detector.ts       # 移动侦测和 AI 分析
└── notifications.ts  # 通知管理
```

## 下一步

1. 集成真实的 OpenClaw Node 摄像头
2. 实现 AI 图像识别（使用 GPT-4 Vision 或 Claude）
3. 添加 Telegram/飞书通知
4. 实现自动离家检测（基于位置）
5. 添加 Web 控制面板

## 许可证

MIT
