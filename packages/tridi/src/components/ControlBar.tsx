import { useFullscreen } from "@workspace/ui/hooks/use-fullscreen";
import {
  CirclePause,
  CirclePlay,
  CircleStop,
  Maximize,
  Minimize,
  Move,
  SkipForward,
  Target,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import styles from "./styles.module.css";

type Props = {
  isPlaying: boolean;
  isRecording: boolean;
  isMoving: boolean;
  hideRecord: boolean;
  setIsPlaying: (value: boolean) => void;
  setIsRecording: (value: boolean) => void;
  onPlay: VoidFunction;
  onPause: VoidFunction;
  onNext: VoidFunction;
  onPrev: VoidFunction;
  onRecordStart: VoidFunction;
  onRecordStop: VoidFunction;
  onZoomOut: VoidFunction;
  onZoomIn: VoidFunction;
  onStartMoving: VoidFunction;
  onStopMoving: VoidFunction;
};

const ControlBar = ({
  isPlaying,
  isRecording,
  isMoving,
  setIsPlaying,
  setIsRecording,
  onPlay,
  onPause,
  onNext,
  onPrev,
  onRecordStart,
  onRecordStop,
  onZoomOut,
  onZoomIn,
  onStartMoving,
  onStopMoving,
  hideRecord,
}: Props) => {
  const { isSupported, toggle, active } = useFullscreen();
  const playHandler = () => {
    setIsPlaying(true);
    onPlay();
  };

  const pauseHandler = () => {
    setIsPlaying(false);
    onPause();
  };

  const recordStartHandler = () => {
    setIsRecording(true);
    onRecordStart();
  };

  const recordStopHandler = () => {
    setIsRecording(false);
    onRecordStop();
  };

  const moveStartHandler = () => {
    onStartMoving();
  };

  const moveStopHandler = () => {
    onStopMoving();
  };

  return (
    <div
      className={`${styles["tridi-control-bar"]}`}
      onClick={(e) => e.stopPropagation()}>
      {!hideRecord && !isRecording && (
        <a
          className={`${styles["tridi-control-button"]}`}
          onClick={recordStartHandler}>
          <Target />
        </a>
      )}
      {!hideRecord && isRecording && (
        <a
          className={`${styles["tridi-control-button"]}`}
          onClick={recordStopHandler}>
          <CircleStop />
        </a>
      )}
      {!isPlaying && (
        <a
          className={`${styles["tridi-control-button"]}`}
          onClick={playHandler}>
          <CirclePlay />
        </a>
      )}
      {isPlaying && (
        <a
          className={`${styles["tridi-control-button"]}`}
          onClick={pauseHandler}>
          <CirclePause />
        </a>
      )}
      <a
        className={`${styles["tridi-control-button"]}`}
        style={{ transform: "rotate(180deg)" }}
        onClick={onPrev}>
        <SkipForward />
      </a>

      <a className={`${styles["tridi-control-button"]}`} onClick={onNext}>
        <SkipForward />
      </a>

      <a className={`${styles["tridi-control-button"]}`} onClick={onZoomIn}>
        <ZoomIn />
      </a>

      <a className={`${styles["tridi-control-button"]}`} onClick={onZoomOut}>
        <ZoomOut />
      </a>

      {isSupported && (
        <a className={`${styles["tridi-control-button"]}`} onClick={toggle}>
          {active ? <Minimize /> : <Maximize />}
        </a>
      )}

      {!isMoving && (
        <a
          className={`${styles["tridi-control-button"]}`}
          onClick={moveStartHandler}>
          <Move />
        </a>
      )}
      {isMoving && (
        <a
          className={`${styles["tridi-control-button"]}`}
          onClick={moveStopHandler}>
          <CircleStop />
        </a>
      )}
    </div>
  );
};

export default ControlBar;
