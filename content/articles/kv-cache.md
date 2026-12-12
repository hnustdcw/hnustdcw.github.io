---
slug: "kv-cache"
title: "KV Cache 里到底存了什么"
topic: "推理"
cover: "/mint-research-notebook.webp"
summary: "用张量形状和实际字节数理解解码缓存。"
date: "2026-12-08"
sources: [{"label":"KV Cache 文档","href":"https://huggingface.co/docs/transformers/kv_cache"},{"label":"GQA 论文","href":"https://arxiv.org/abs/2305.13245"}]
---

## 缓存的内容

每层为已经处理过的 token 保留键和值。解码下一步只用当前 token 的查询来读取历史键和值，所以历史查询无需保留。全上下文注意力仍需读取历史缓存。

常见配置下，缓存字节数等于 2 × 层数 × 批大小 × 缓存长度 × KV 头数 × 头维度 × 每个元素字节数。这里的 2 来自键和值。

## 代入数字

32 层、批大小 1、4096 个 token、8 个 KV 头、头维度 128、每元素 2 字节时，估算为 512 MiB。使用 32 个 KV 头时，同一公式得到 2 GiB。

这只是缓存张量的估算。实际服务还需要计入模型权重、运行时工作区、分配策略和并发请求。估算时先说清哪些项被包含。
