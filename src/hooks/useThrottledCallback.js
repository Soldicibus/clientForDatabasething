import { useRef, useEffect, useCallback } from "react";

export default function useThrottledCallback(callback) {
  const frame = useRef(null);

  const throttled = useCallback(
    (...args) => {
      if (frame.current) return;

      frame.current = requestAnimationFrame(() => {
        callback(...args);
        frame.current = null;
      });
    },
    [callback]
  );

  return throttled;
}