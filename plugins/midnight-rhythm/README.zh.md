# 企鹅午夜节拍

[English](README.md)

跟着夜班列车在上下两条轨道间穿行。在 Agent 中打开“企鹅午夜节拍”，或用浏览器直接打开[游戏](workbenches/midnight-rhythm/ui/index.html)。选好曲目，点击“开始演奏”。五首曲目都能离线游玩。

## 演奏方法

- 选择“分段练习”，以 70%、85% 或原速反复演奏四小节。每段提前两拍进入，结算后可重练或演奏整曲。漏拍的段落会被标出，练习分数不计入纪录。
- 轨道下方会显示最近八次击打的时间偏差。黄色标记在左侧表示偏早，在右侧表示偏晚。
- “轻松”只需单点，“标准”保留原谱面，“双押”需要在 130 毫秒内按下金色连线两端的音符，成功可多得 100 分。不同难度的成绩分开保存。
- 结算页会显示平均偏差。如果总是偏晚，按偏差量将校准滑块向右调。可调整范围为 −180 到 +180 毫秒，设置保存在本机。
- 薄荷绿箭头到达星门时，按 F 或 ↑ 展翅起飞。杏色箭头到达时，按 J 或 ↓ 贴着雪橇滑行。触屏上直接点对应的按键。
- 遇到带光带的长音，按住直到圆环填满，额外得 80 分。漏接会中断连击，击中空拍还会扣 25 分。连续命中 5 次后显示连击数，达到 15 次时点亮“高能”提示。
- 按空格暂停或继续，也可按 Esc 暂停。暂停后可以重新开始或点“换曲”。开启减少动态效果后仍能换轨，背景会静止。
- 准确率达到 65% 即可通关，达到 95% 可获 S 级。浏览器允许本地存储时，每首歌都会单独记录最高分。

## 曲目与来源

“夜班”和“安可”分别演奏原创器乐曲《午夜末班车》和《桥上回声》，速度均为 112 BPM。另外三首录音由 MintoDog 和 Vitalezzz 在 OpenGameArt 上以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 发布。

| 路线 | 录音来源 | 谱面速度 | 内置文件 |
| --- | --- | --- | --- |
| 原野疾行 | [Plains Stage](https://opengameart.org/content/plains-stage) | 125 BPM | `plains.mp3` |
| 冲线时刻 | [Racing Game Result Best](https://opengameart.org/content/racing-game-result) | 145 BPM | `summit.mp3` |
| 虚拟冲刺 | [Virtual Rush](https://opengameart.org/content/virtual-rush) · Vitalezzz | 120 BPM | `virtual-rush.mp3` |

《Virtual Rush》使用 44.1 kHz 立体声、128 kb/s 的 MP3。MintoDog 的两首 MP3 均重新编码为 44.1 kHz、立体声、160 kb/s。“冲线时刻”的原始文件名标注 140 BPM，谱面按录音实际时长对齐，约 62.9 秒内有 152 拍。
