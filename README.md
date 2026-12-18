<img src="showcase/marine.svg" width="56" height="56" alt="" />

# 澜知海洋

[![Build](https://github.com/Chumaniac/marine-fisheries-app/actions/workflows/user-edition.yml/badge.svg?branch=main)](https://github.com/Chumaniac/marine-fisheries-app/actions/workflows/user-edition.yml) [![License](https://img.shields.io/badge/license-MIT-555)](LICENSE)

登记渔获，筛出漏填或需要复核的样本，跟踪每批渔获的加工、冷链和交付进度。

交班时，输入登记编号或鱼种，核对重复和漏填的行。下载的 CSV 只包含当前显示的记录。采集工作台有未提交内容时，点「继续填写」可回到上次编辑的字段。

**[查看渔获趋势](https://chumaniac.github.io/marine-fisheries-app/)** · **[试一试交班检查](https://chumaniac.github.io/marine-fisheries-app/#handover)**

在网页示例中，拖动曲线下方的时间条即可对比三种鱼。查看最近 90 分钟的七次模拟观测均值，点击最高点或最低点定位到对应时刻。模拟离线时，曲线、表格和下载文件都只保留历史观测。

Mac 工作台在图表下列出起点、最高点和最近一分钟的记录数。断网或读取缓存时只显示历史观测，预测过期后会自动隐藏数值。

## 下载

[Windows x64](https://github.com/Chumaniac/marine-fisheries-app/releases/latest/download/Marine-offline-windows-x64.zip) · [Mac（Apple 芯片）](https://github.com/Chumaniac/marine-fisheries-app/releases/latest/download/Marine-macos-arm64.zip) · [Linux x64](https://github.com/Chumaniac/marine-fisheries-app/releases/latest/download/Marine-offline-linux-x64.tar.gz)

- **Mac 版**可录入实际渔获，断网时先保存，联网后同步。图片识别需自行配置模型。
- **网页、Windows 和 Linux 演示版**使用模拟数据，可按鱼种查看趋势，调整识别分数门槛，下载待复核清单。

解压后，Windows 双击 `Marine.exe`，Linux 运行 `./Marine`。使用时保留终端窗口，按 Ctrl+C 退出。

[![澜知海洋的观测趋势、网络状态与批次进度](docs/preview/online.png)](https://chumaniac.github.io/marine-fisheries-app/)

## 交班前查漏、查重

打开[网页版交班检查](https://chumaniac.github.io/marine-fisheries-app/#handover)，用 7 行模拟登记练习，不用上传文件。

1. 选「重复编号」，展开第 4 行。两张原单显示第 7 行抄错了编号，点「按原单修正第 7 行」。两行都会保留。
2. 选「漏填或无效」，核对渔获量和作业时长。渔获可以是 0 公斤，时长必须大于 0。
3. 下载当前清单，按原表行号和核对原因交接。要带走完整登记表，先选「全部」。

修正可以逐步撤销，刷新后恢复示例。此演示只检查编号、渔获量和作业时长，不会提交交班或修改真实记录。

## 可以做什么

- 创建采集工单，录入或导入观测记录。
- 检查缺失字段、单位和传感器标记，找出需要核对的记录。
- 查看渔情趋势和预测范围，导出当前数据。
- 为批次上传加密证据，记录登陆、加工、冷链和交付状态。
- 断网时可继续录入。在「待同步操作」查看进度。
- 装入自己的识别模型后，对图像做鱼种分类并人工复核。

## 安装 Mac 版

1. 在[发行页](https://github.com/Chumaniac/marine-fisheries-app/releases/latest)下载 `Marine-macos-arm64.zip`，解压后把「澜知海洋」放进「应用程序」。
2. 打开澜知海洋，按[使用说明](docs/user-guide.md)建立第一条采集记录。

安装包没有经过 Apple 公证，系统可能会拦截。可以用发行页的 `SHA256SUMS` 核对下载的文件，或者改为从源码运行。

## 从源码运行

需要 macOS 或 Linux、Python 3.12 和 [uv](https://docs.astral.sh/uv/)。

```sh
git clone https://github.com/Chumaniac/marine-fisheries-app.git
cd marine-fisheries-app
uv venv --python 3.12
uv pip sync --python .venv/bin/python requirements.local.lock
.venv/bin/python tools/start_app.py --no-open
```

首次联网打开工作台并完成静态资源缓存后，断网也能查看已保存的观测图表。切换账号会清空当前视图。图表组件加载失败时，仍可展开数据表核对原始记录。

终端会给出本机访问地址。检查环境是否就绪：

```sh
.venv/bin/python tools/start_app.py --check-env
.venv/bin/python tools/check_contracts.py
```

## 系统要求

| 用法 | 要求 |
|---|---|
| 浏览器试用 | 当前版本的 Chrome、Edge、Safari 或 Firefox |
| Mac 版 | Apple 芯片，macOS 14 或更高 |
| 源码运行 | macOS 或 Linux，Python 3.12，uv |
| 图像识别（可选） | 自备 ONNX 模型和同次导出的 `report.json` |
| 外部服务（可选） | Kafka、Flink、IPFS、Fabric 需要另行部署 |

## 数据保存在哪里

工作区在 `~/Library/Application Support/MarineFisheries/workspace`（macOS）或 `~/.local/share/marine-fisheries/workspace`（Linux）。程序只监听本机地址。数据库、密钥和模型不要提交或分享。

没有接入 Fabric 时，批次记录只保存在本机，界面会标明未接入，不算链上存证。

## 文档

- [使用说明](docs/user-guide.md)
- [采集工单与交接](docs/collection-workorders.md)
- [批次处置摘要](docs/batch-disposition.md)
- [同步队列诊断](docs/queue-diagnostics.md) · [运行状态与存储预算](docs/operational-workload.md)
- [证据恢复](docs/evidence-recovery.md)
- [隐私与数据](docs/privacy.md) · [排错](docs/troubleshooting.md)
- [可选外部服务](docs/local-runtime.md) · [部署到自己的服务器](docs/production-readiness.md) · [接口定义](docs/openapi.json)
- [构建桌面程序](docs/build.md)
- [设计参考](docs/references.md) · [第三方许可](THIRD_PARTY_NOTICES.md)

## 参与

提交问题或改动前请看[贡献说明](CONTRIBUTING.md)；安全问题见[安全反馈](SECURITY.md)。代码以 [MIT](LICENSE) 许可发布。
