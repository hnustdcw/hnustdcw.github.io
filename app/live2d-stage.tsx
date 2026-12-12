"use client";

import { useState } from "react";
import { Live2DCanvas, type Live2DStatus } from "./live2d-model";

export function Live2DStage() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Live2DStatus>("loading");

  return (
    <div className="live2d-stage" data-status={status}>
      <Live2DCanvas key={attempt} className="live2d-stage-canvas" onStatus={setStatus} />
      {status !== "ready" && (
        <span className="live2d-stage-note" role="status">
          {status === "error" || status === "slow" ? (
            <button className="quiet-button" type="button" onClick={() => setAttempt(a => a + 1)}>
              {status === "slow" ? "加载较慢，可继续等待或点击重试" : "加载失败，点击重试"}
            </button>
          ) : "模型加载中…"}
        </span>
      )}
    </div>
  );
}
