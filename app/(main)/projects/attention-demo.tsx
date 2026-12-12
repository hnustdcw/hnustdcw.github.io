"use client";

import { useState } from "react";

const initialScores = [2, 1, 0];
const values = [10, 0, 4];
const allVisible = [true, true, true];

export function AttentionDemo() {
  const [scores, setScores] = useState(initialScores);
  const [visible, setVisible] = useState(allVisible);
  const activeScores = scores.filter((_, index) => visible[index]);
  const base = Math.max(...activeScores);
  const numerators = scores.map((score, index) => visible[index] ? Math.exp(score - base) : 0);
  const sum = numerators.reduce((total, weight) => total + weight, 0);
  const weights = numerators.map(numerator => sum ? numerator / sum : 0);
  const output = weights.reduce((total, weight, index) => total + weight * values[index], 0);

  return (
    <div className="attention-demo">
      <p>拖动分数，或取消某个键的可见性，观察三个权重与加权输出。</p>
      {scores.map((score, index) => (
        <div className="demo-row" key={index}>
          <label htmlFor={`score-${index}`}>键 {index + 1} · 值 {values[index]} · 分数 {score}</label>
          <input id={`score-${index}`} type="range" min="-4" max="4" step=".25" value={score}
            aria-valuetext={`分数 ${score}`}
            onChange={event => {
              const value = Number(event.target.value);
              setScores(current => current.map((entry,i) => i === index ? value : entry));
            }} />
          <label className="demo-visibility">
            <input type="checkbox" checked={visible[index]} onChange={event => {
              const checked = event.target.checked;
              setVisible(current => current.map((entry,i) => i === index ? checked : entry));
            }} aria-label={`键 ${index + 1} 可见`} />可见
          </label>
          <div className="demo-weight">
            <meter min={0} max={1} value={weights[index]} aria-label={`键 ${index + 1} 权重`} />
            <span>{(weights[index] * 100).toFixed(1)}%</span>
          </div>
        </div>
      ))}
      <div className="demo-result">
        <output aria-live="polite">{sum ? `注意力输出 ${output.toFixed(2)}` : "请至少启用一个键"}</output>
        <button type="button" className="quiet-button" onClick={() => {setScores(initialScores);setVisible(allVisible);}}>重置样例</button>
      </div>
    </div>
  );
}
