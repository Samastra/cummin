"use client";

import { useEffect, useRef } from "react";
import { useWorkspace } from "./WorkspaceProvider";

export default function Canvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const { initCanvas, disposeCanvas } = useWorkspace();
  const initialized = useRef(false);

  useEffect(() => {
    if (!canvasElRef.current || initialized.current) return;
    initialized.current = true;
    initCanvas(canvasElRef.current);

    return () => {
      initialized.current = false;
      disposeCanvas();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      style={{ width: "100%", height: "100%" }}
    >
      <canvas ref={canvasElRef} />
    </div>
  );
}
