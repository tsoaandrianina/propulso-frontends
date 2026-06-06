import { useEffect, useRef } from "react";

interface TridiKeyPressHandlerProps {
  nextMove: () => void;
  prevMove: () => void;
}

export default function useTridiKeyPressHandler({
  nextMove,
  prevMove,
}: TridiKeyPressHandlerProps) {
  const refPrevMove = useRef<() => void>(() => {});
  const refNextMove = useRef<() => void>(() => {});

  useEffect(() => {
    refPrevMove.current = prevMove;
    refNextMove.current = nextMove;
  }, [nextMove, prevMove]);

  function downHandler(event: KeyboardEvent) {
    console.log("down", event.key);
  }

  const upHandler = (event: KeyboardEvent) => {
    const keyEventConfig: Record<
      string,
      React.RefObject<(() => void) | undefined>
    > = {
      ArrowLeft: refPrevMove,
      ArrowRight: refNextMove,
    };

    const keyEventHandler = keyEventConfig[event.key];
    if (keyEventHandler?.current) {
      keyEventHandler.current();
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", downHandler);
    window.addEventListener("keyup", upHandler);
    return () => {
      window.removeEventListener("keydown", downHandler);
      window.removeEventListener("keyup", upHandler);
    };
  }, []);
}
