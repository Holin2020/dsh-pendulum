# dsh-pendulum — DSH 摆钟 ⏰

> GitHub 仓库：<https://github.com/Holin2020/dsh-pendulum> · npm 包：[dsh-pendulum](https://www.npmjs.com/package/dsh-pendulum)


给 [DeepSeek Harness](https://github.com/deepseek-ai/dsh) 的轻量插件：**每轮对话自动向系统提示注入当前时间/日期/天气**（约 35 token/轮），让 AI 不用调工具就知道「现在几点」。

灵感来自 B 站作者的小插件 dsh-sense。

## 功能

- 每轮注入一行环境信息，例如：
  `现在是 2026-11-24 19:10 星期二（本地时间），上海 7.9°C 晴（5.3~12.6°C）。`
- 时间/日期：本地时间，中文星期
- 天气：Open-Meteo 免费 API（无需 Key），**6 小时缓存**
- 零外部依赖（Node 22 内置 fetch）
- 坐标/城市名可配置

## 安装

```sh
dsh plugin --profile desktop add dsh-pendulum
```

也可以直接从 GitHub 安装：`dsh plugin --profile desktop add github:Holin2020/dsh-pendulum`。npm 包页面：<https://www.npmjs.com/package/dsh-pendulum>。

重启 DSH 后生效。

## 配置

```yaml
config:
  latitude: 31.23
  longitude: 121.47
  cityName: 上海
```

## 原理

通过 `ctx.systemPrompt.section({ name, order, text })` 注册系统提示词段；`text` 为函数，每次组装时求值（时间即时、天气读 6 小时缓存）。

## License

MIT