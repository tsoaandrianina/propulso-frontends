import {
  FullscreenContextType,
  FullscreenContext,
} from "@workspace/ui/context/fullscreen_context";
import { useContext } from "react";

export const useFullscreen = (): FullscreenContextType => {
  const context = useContext(FullscreenContext);
  if (!context)
    throw new Error("useFullscreen must be used within a FullscreenProvider");
  return context;
};
