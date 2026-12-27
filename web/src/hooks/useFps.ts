import { useRef } from "react";

export function useFpsMeter() {
  const frames = useRef(0);
  const last = useRef<number | null>(null);
  const fps = useRef(0);

  const tick = (): number => {
    frames.current += 1;
    const now = performance.now();
    if (last.current === null) {
      last.current = now;
    }
    const elapsed = now - last.current;
    if (elapsed >= 500) {
      fps.current = (frames.current * 1000) / elapsed;
      frames.current = 0;
      last.current = now;
    }
    return fps.current;
  };

  return { tick, fps };
}
