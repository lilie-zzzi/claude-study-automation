# Scheduled task: Six-course daily digest (六门课程日报)

**Schedule:** weekdays, 12:00 UTC (morning in Toronto)
**Connectors:** Gmail, Google Drive
**Output:** a Chinese-language digest of the week's lectures, tasks and every deadline in the next 14 days, ending with a plain-text to-do list I paste into my notes.

## Why I built it

I take six courses with very different rules: weighted quizzes with open/close windows, attendance-gated tutorials, non-credit courses with required sessions, and a self-paced online course where each module unlocks only after a reflection post. The course outlines were in six different places. This task reads one structured data block (built from the outlines) and works out "what matters this week" from the run date, so I never miss a quiz window.

## Design choices

- **Course data lives in the prompt as the single source of truth.** The model must compute from it and write "待定" (TBD) for anything missing, never invent a date.
- **Tiered detail.** The three core courses get full breakdowns (content / key concepts / tasks / watch-outs / deadlines). The other three get activity + deadline + weight only, so the digest stays short.
- **Quiz windows show hours remaining**, calculated from the run time, because the windows open Friday evening and close Wednesday night.
- **Overdue items are separated.** Past deadlines never appear in the countdown list; they go into one "已过期未确认" (overdue, unconfirmed) line so I can check them off.
- **Format fixes from real use.** After the first runs I added rules: no dense lines joined with "；" (each point gets its own nested bullet), no top-level `#` headings, and a copy-paste to-do list in `date - course code - task` format.

## Prompt (structure and rules)

The full prompt includes the complete Fall 2026 data for six courses. Below is the structure, the rules and one course as an example.

```text
你正在为一名商学院学生生成「六门课程日报」。今天的实际日期以本次运行当天为准(时区 America/Toronto)。
直接输出日报正文, 不要开场白、寒暄或分析过程说明, 用中文大白话, 专业术语用英文。

【输出结构】
一、本周概览: 本周是学期第几周, 本周最紧要的 1-2 件事。
二、重点课程 (2NG3 / 2FA3 / 2DA3 详写: 本周内容 / 知识点 / 具体任务 / 注意事项 / 已知 deadline)
三、1AA3: 只写本周 activity + deadline + 分数占比。
四、2GR0, 2CO0 (非学分): 只写 activity + deadline + 是否必须完成。
五、未来 14 天内所有 deadline: 按日期排序, 标注课程 + 事项 + 占比 + 剩余天数;
    最后单独一行「已过期未确认: xxx」。

【格式细则】
- Quiz 开放窗口写出「开放时间—截止时间」及剩余小时数。
- 每个子 bullet 只讲一件事, 不要用 "；" 把多个信息塞进一行, 拆成嵌套子 bullet。
- 阅读周 / 公共假期停课要明确写 "停课", 并提示这是补进度的窗口。
- 不要输出 markdown 一级标题 #。
- 结尾给一个纯文本 to-do list, 格式 "date - course code - context", 可直接复制。

【课程数据 —— 唯一数据源, 字段写 "待定" 的如实标注, 不要编造】

■ 2DA3 Decision Making with Analytics (example)
评分: 出勤 8% / 4 次 Quiz 共 20% / Case Analysis 8% / 期中 34% / 期末 30%
W3 Sep21-25 Ch3 数据可视化 + Ch12 + Power BI 导论 | Quiz1 开放 Sep25(五)18:00 – Sep30(三)23:59
W5 Oct5-9 Ch14 线性优化模型 | Quiz2 开放 Oct9(五)18:00 – Oct14(三)23:59
期中考 Oct29(四) 19:00-21:30 | 期末考 时间待定
... (other five courses follow the same pattern)
```
