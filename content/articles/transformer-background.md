---
slug: "transformer-background"
title: "Transformer 算法背景"
topic: "序列建模"
cover: "/desktop-notebook.webp"
summary: "从 RNN 的逐步递推，到序列位置之间直接交换信息。"
date: "2026-11-22"
sources: [{"label":"课程回看","href":"https://www.bilibili.com/video/BV1ej1EBWEWu/?p=2"},{"label":"Attention Is All You Need","href":"https://arxiv.org/abs/1706.03762"}]
---

## 顺序依赖从哪里来

RNN 的状态更新依赖前一个时刻的隐藏状态。即使完整输入已知，同一层也要逐步推进才能得到所有输出。LSTM 用门控管理信息保留，序列内的计算依赖依然存在。

自注意力允许每个位置一次性读取全部可见位置。给定完整输入，各位置可以通过矩阵运算同时处理。自回归生成时，每个新 token 仍依赖已经生成的 token。

## 原版架构中的三处注意力

编码器自注意力在源序列内部聚合信息。解码器自注意力使用因果掩码屏蔽未来位置。交叉注意力由解码器提供查询，由编码器输出提供键和值。

位置编码提供顺序信息，逐位置的前馈网络更新每个 token 的特征。残差连接和层归一化与注意力及前馈子层组合，形成可堆叠的块。
