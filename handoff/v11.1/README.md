# 蘑菇莎 V11.1 · A2 数字样件｜AI 接手入口

本分支 `feature/v11-1-fit` 从正式版 `a40ee21` 分出，A2 实现 `d070626`。这是独立试验，不是生产定版。先读 [AGENTS.md](../../AGENTS.md)、[V11.1-REPORT.md](../../V11.1-REPORT.md) 和 [19 组数据](../../V11.1-QA.csv)。接手时核对远端最新提交；从这个分支另开工作分支，不要用旧 `main` 或 V10.6 覆盖。不要推送私人参考模型或擅自部署。

## 先看哪一套？

三个 ZIP 都是当前**蘑菇莎默认脸、眼型 1、闭口**的一对出件，单位 mm。同包前后壳共用装配坐标，分目录解压，勿单独居中、缩放、跨包混装。W4 是两侧各最多外移 4 mm，不是整体等比例放大。

| ZIP（点开后选 Download raw file） | 用途 | 四孔台中心设计深度 | 基准间距 | 前移 5 后 | 前脸 / 后壳三角面 |
|---|---|---:|---:|---:|---:|
| [shallow-W0](Mogusha-111-A2-shallow-W0.zip) | 默认；先复现此套，ID 0 | 4.26 | 20.55 | 17.36 | 173770 / 133226 |
| [deep-W0](Mogusha-111-A2-deep-W0.zip) | 固定原宽，比较凹位深浅，ID 100 | 8.24 | 16.59 | 16.23 | 173754 / 133230 |
| [deep-W4](Mogusha-111-A2-deep-W4.zip) | 固定深底，比较壳宽，ID 114 | 8.24 | 20.47 | 17.36 | 173792 / 133094 |

间距是 58 cm 头围模拟最小采样距离，目标单侧 20 mm **已含内衬**。三套前移 5 mm 均低于目标。全部 `review-required`，未验证实际佩戴和打印。四孔凹位深度不是内侧安装槽深度。

**仅能读文字时**，先看 [samples.json](samples.json)，含三套的草稿、开关、STL 三角面数、尺寸、抽样、装配、净空和 SHA256，不能代替实测网格。每包内 `front.stl`、`back.stl` 是打印路径产物，`DJ054.json` 是造型，`print-settings.json` 是出件开关；仅导入草稿不会自动复原深底开关。另见 `Ashe-interface.json`、`preflight.json` 与 `README.txt`。STL 头保留旧标识，请以设置文件的 build 为准。

[正面](renders/Mogusha-A2-front.jpg) · [装配](renders/Mogusha-A2-assembled.jpg) · [拆开](renders/Mogusha-A2-split.jpg) · [后脑](renders/Mogusha-A2-rear.jpg) · [四孔特写](renders/Mogusha-A2-mount.jpg) · [深浅对照](renders/Mogusha-A2-depth.jpg) · [双视图](renders/Mogusha-A2-pair.jpg)。除深浅对照外，均为原宽深底 STL 渲染，颜色仅用于区分零件。

## 接手和复测

```sh
git clone --single-branch -b feature/v11-1-fit https://github.com/YuzuFujisawa/Mogusha-Studio.git
cd Mogusha-Studio
git log -1 --oneline
sha256sum -c handoff/v11.1/SHA256SUMS
python3 -B dj054/build-v111.py
git diff --exit-code -- V11.1-Preview.html
python3 -m http.server 8082 --bind 127.0.0.1
```

依赖 Python 3 和 Node。浏览器打开 `http://127.0.0.1:8082/V11.1-Preview.html`，不是根目录的旧版。`dj054/qa111.html` 是浏览器回归入口。新结构查 `dj054/fit111.js`，构建和模式开关查 `dj054/build-v111.py`，实件视角查 `dj054/view111.py`。保留 A1 和经典，修改源模块后重新构建，不只改 HTML。日后改版另记版本和校验值，不覆盖这三套比对样件。

## 建议下一轮（先给出证据再调整）

1. 基于**同一套**前后壳，复核耳后、四孔槽底、孔边和颈口的实际切面、薄边与拆装路径。原版实测是离散位置，不证明连续无卡碰。保留原警告，不能只以 3 mm 中位数或零干涉认定合格。没有原始配件或实测尺寸，不能承诺互换。
2. 比较三套的内腔包络和前移时最紧位置，优先改善深底侵入，不改已确认的五官、连续平牙、眉窗及固定孔距。固定侧宽内另测多种脸型的接缝与后壳互换可能性；不要先假定通用。
3. 先给真实网格渲染与可复现测量，再分列手机、切片、试印、装配、视野、通风与快拆未验收项。真实 STL、切片、实际佩戴是不同验收阶段。
