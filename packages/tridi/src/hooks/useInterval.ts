import { useEffect, useRef } from "react";

type Callback = (...args: unknown[]) => void;

export default function useInterval(
  callback: Callback,
  delay: number | null,
  ...args: unknown[]
) {
  const savedCallback = useRef<Callback | null>(null);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    function tick() {
      if (savedCallback.current) {
        savedCallback.current(...args);
      }
    }
    if (delay !== null && delay !== undefined) {
      const id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [args, delay]);
}
