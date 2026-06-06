import { animated, to, useSpring } from "@react-spring/web";
import { compass, vizionStudio } from "@workspace/tridi/assets";
import ControlBar from "@workspace/tridi/components/ControlBar";
import Pins from "@workspace/tridi/components/Pins";
import StatusBar from "@workspace/tridi/components/StatusBar";
import { usePreloadImages } from "@workspace/tridi/hooks/use-preload-images";
import useInterval from "@workspace/tridi/hooks/useInterval";
import useTridiKeyPressHandler from "@workspace/tridi/hooks/useTridiKeyPressHandler";
import { TridiUtils } from "@workspace/tridi/lib/utils";
import { Dot } from "@workspace/tridi/models";
import { cn } from "@workspace/ui/lib/utils";
import Hammer from "hammerjs";
import { Hand } from "lucide-react";
import {
  CSSProperties,
  forwardRef,
  Fragment,
  MouseEvent,
  ReactNode,
  TouchEvent,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./index.module.css";

const AnimatedDiv = animated("div");

type OffsetXY = { x: number; y: number };

export interface TridiProps {
  className?: string;
  compassClassName?: string;
  style?: CSSProperties;
  images: "numbered" | string[];
  pins?: Dot[];
  pinWidth?: number;
  pinHeight?: number;
  format?: string;
  location?: string;
  count?: number | string;
  draggable?: boolean;
  hintOnStartup?: boolean;
  hintText?: string | null;
  autoplay?: boolean;
  autoplaySpeed?: number;
  stopAutoplayOnClick?: boolean;
  stopAutoplayOnMouseEnter?: boolean;
  resumeAutoplayOnMouseLeave?: boolean;
  touch?: boolean;
  mousewheel?: boolean;
  inverse?: boolean;
  dragInterval?: number;
  touchDragInterval?: number;
  mouseleaveDetect?: boolean;
  showControlBar?: boolean;
  showStatusBar?: boolean;
  hideRecord?: boolean;
  currentPin?: string;
  renderPin?: (pin: Dot) => ReactNode;
  setPins?: (pins: Dot[]) => void;
  renderHint?: () => ReactNode;
  zoom?: number;
  maxZoom?: number;
  minZoom?: number;
  onHintHide?: VoidFunction;
  onAutoplayStart?: VoidFunction;
  onAutoplayStop?: VoidFunction;
  onNextMove?: VoidFunction;
  onPrevMove?: VoidFunction;
  onNextFrame?: VoidFunction;
  onPrevFrame?: VoidFunction;
  onDragStart?: VoidFunction;
  onDragEnd?: VoidFunction;
  onFrameChange?: (newIndex: number) => void;
  onRecordStart?: (sessionId: string) => void;
  onRecordStop?: (sessionId: string) => void;
  onPinClick?: (pin: Dot) => void;
  onZoom?: (zoom: number) => void;
  onLoadChange?: (loaded: boolean, percentage: number) => void;
}

export interface TridiHandle {
  setZoom: (zoom: number) => void;
  toggleRecording: (state: boolean, recordingSessionId?: string) => void;
  toggleAutoplay: (state: boolean) => void;
  toggleMoving: (isMoving: boolean) => void;
  next?: VoidFunction;
  prev?: VoidFunction;
}

interface LoadingIndicatorProps {
  className?: string;
  progress: number;
}

const LoadingIndicator = ({
  progress,
  className = "",
}: LoadingIndicatorProps) => (
  <div className={className}>
    <div className={styles.container}>
      <div className={styles.powered_by}>Powered by</div>
      <div className={styles.logo}>
        <img src={vizionStudio} alt="Vizion Studio" width={500} height={150} />
      </div>
      <div className={styles.loader_container}>
        <span className={styles.loader}></span>
        <span className={styles.progress}>Chargement... {progress} %</span>
      </div>
    </div>
  </div>
);

export const Tridi = forwardRef<TridiHandle, TridiProps>(
  (
    {
      className = "",
      compassClassName = "",
      style = undefined,
      images = "numbered",
      pins = [],
      pinWidth = 10,
      pinHeight = 10,
      setPins = () => {},
      format = "",
      location = "",
      count,
      draggable = true,
      hintOnStartup = false,
      hintText = null,
      autoplay = false,
      autoplaySpeed = 50,
      stopAutoplayOnClick = false,
      stopAutoplayOnMouseEnter = false,
      resumeAutoplayOnMouseLeave = false,
      touch = true,
      mousewheel = false,
      inverse = false,
      dragInterval = 1,
      touchDragInterval = 2,
      mouseleaveDetect = false,
      showControlBar = false,
      showStatusBar = false,
      hideRecord = false,
      zoom = 1,
      minZoom = 1,
      maxZoom = 3,
      renderPin = undefined,
      renderHint = undefined,
      currentPin = undefined,
      onHintHide = () => {},
      onAutoplayStart = () => {},
      onAutoplayStop = () => {},
      onNextMove = () => {},
      onPrevMove = () => {},
      onNextFrame = () => {},
      onPrevFrame = () => {},
      onDragStart = () => {},
      onDragEnd = () => {},
      onFrameChange = () => {},
      onRecordStart = () => {},
      onRecordStop = () => {},
      onPinClick = () => {},
      onZoom = () => {},
      onLoadChange = () => {},
    },
    ref
  ) => {
    // Local state and refs
    const [moveBuffer, setMoveBuffer] = useState<number[]>([]);
    const [hintVisible, setHintVisible] = useState<boolean>(hintOnStartup);
    const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [isAutoPlayRunning, setIsAutoPlayRunning] = useState<boolean>(false);
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [recordingSessionId, setRecordingSessionId] = useState<string | null>(
      null
    );
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [isMoving, setIsMoving] = useState<boolean>(false);
    const [springs, api] = useSpring(() => ({
      x: 0,
      y: 0,
      zoom: zoom,
    }));
    const compassRef = useRef<HTMLImageElement | null>(null);
    const rotationRef = useRef(0);
    const previousIndexRef = useRef(0);

    const stateRef = useRef<{
      originZoom: number;
      originOffset: OffsetXY | null;
      isZooming: boolean;
    }>({
      originZoom: 1,
      originOffset: null,
      isZooming: false,
    });

    const [viewerSize, setViewerSize] = useState<{
      width: number;
      height: number;
    } | null>(null);

    // Normalize images using your utility. (Ensure TridiUtils.normalizedImages is correctly typed.)
    const _count = Array.isArray(images) ? images.length : Number(count);
    const _images: string[] = TridiUtils.normalizedImages(
      images,
      format,
      location,
      _count
    );
    const {
      isLoading,
      preloadedImages,
      progress: _progress,
    } = usePreloadImages(_images);
    const _viewerImageRef = useRef<HTMLDivElement | null>(null);
    const _viewerZoomRef = useRef<HTMLDivElement | null>(null);
    const _draggable = !isRecording && draggable;
    const [loadedImagesCount, setLoadedImagesCount] = useState<number>(0);

    // Helpers
    const hideHint = (): void => {
      setHintVisible(false);
      onHintHide();
    };

    const nextFrame = useCallback((): void => {
      const newIndex =
        currentImageIndex >= _count - 1 ? 0 : currentImageIndex + 1;
      setCurrentImageIndex(newIndex);
      onNextFrame();
      onFrameChange(newIndex);
    }, [_count, currentImageIndex, onFrameChange, onNextFrame]);

    const prevFrame = useCallback((): void => {
      const newIndex =
        currentImageIndex <= 0 ? _count - 1 : currentImageIndex - 1;
      setCurrentImageIndex(newIndex);
      onPrevFrame();
      onFrameChange(newIndex);
    }, [_count, currentImageIndex, onFrameChange, onPrevFrame]);

    const nextMove = useCallback((): void => {
      if (!isLoading) {
        onNextMove();
        if (inverse) {
          prevFrame();
        } else {
          nextFrame();
        }
      }
    }, [inverse, isLoading, nextFrame, onNextMove, prevFrame]);

    const prevMove = useCallback((): void => {
      if (!isLoading) {
        onPrevMove();
        if (inverse) {
          nextFrame();
        } else {
          prevFrame();
        }
      }
    }, [inverse, isLoading, nextFrame, onPrevMove, prevFrame]);

    const rotateViewerImage = useCallback(
      (e: MouseEvent<HTMLDivElement> | TouchEvent<HTMLDivElement>): void => {
        const interval = "touches" in e ? touchDragInterval : dragInterval;
        const eventX =
          "touches" in e
            ? Math.round(e.touches[0]!.clientX)
            : (e as MouseEvent<HTMLDivElement>).clientX;

        const offsetLeft = _viewerImageRef.current?.offsetLeft || 0;
        const coord = eventX - offsetLeft;
        let newMoveBuffer = moveBuffer;
        if (moveBuffer.length < 2) {
          newMoveBuffer = moveBuffer.concat(coord);
        } else {
          newMoveBuffer = [moveBuffer[1]!, coord];
        }
        setMoveBuffer(newMoveBuffer);
        const threshold = !(coord % interval);
        const oldMove = newMoveBuffer[0]!;
        const newMove = newMoveBuffer[1]!;
        if (threshold && newMove < oldMove) {
          nextMove();
        } else if (threshold && newMove > oldMove) {
          prevMove();
        }
      },
      [dragInterval, moveBuffer, nextMove, prevMove, touchDragInterval]
    );

    const resetMoveBuffer = (): void => setMoveBuffer([]);

    const startDragging = useCallback((): void => {
      setIsDragging(true);
      onDragStart();
    }, [onDragStart]);

    const stopDragging = useCallback((): void => {
      setIsDragging(false);
      onDragEnd();
    }, [onDragEnd]);

    const toggleAutoplay = useCallback(
      (state: boolean): void => {
        setIsAutoPlayRunning(state);
        if (state) {
          onAutoplayStart();
        } else {
          onAutoplayStop();
        }
      },
      [onAutoplayStart, onAutoplayStop]
    );

    const toggleRecording = useCallback(
      (state: boolean, existingSessionId?: string): void => {
        setIsRecording(state);
        const sessionId =
          recordingSessionId || existingSessionId || TridiUtils.uid();
        if (state) {
          if (!recordingSessionId) {
            setRecordingSessionId(sessionId);
          }
          onRecordStart(sessionId);
        } else {
          setRecordingSessionId(null);
          onRecordStop(sessionId);
        }
      },
      [onRecordStart, onRecordStop, recordingSessionId]
    );

    const resetPosition = useCallback((): void => {
      api.start({ x: 0, y: 0, zoom: zoom });
    }, [api, zoom]);

    const toggleMoving = useCallback(
      (isMoving: boolean): void => {
        if (isMoving) {
          toggleRecording(false);
          setIsMoving(true);
        } else {
          resetPosition();
          setIsMoving(false);
        }
      },
      [resetPosition, toggleRecording]
    );

    const setZoom = useCallback(
      (newZoom: number): void => {
        let clampedZoom = Math.max(minZoom, newZoom);
        clampedZoom = Math.min(maxZoom, clampedZoom);
        api.start({ zoom: clampedZoom });
        onZoom(clampedZoom);
      },
      [api, maxZoom, minZoom, onZoom]
    );

    // Event handlers
    const imageViewerMouseDownHandler = (
      e: MouseEvent<HTMLDivElement>
    ): void => {
      if (_draggable) {
        e.preventDefault();
        startDragging();
        rotateViewerImage(e);
      }
      if (isMoving && _viewerImageRef.current) {
        stateRef.current.originOffset = {
          x: e.clientX - springs.x.get(),
          y: e.clientY - springs.y.get(),
        };
      }
      if (isAutoPlayRunning && stopAutoplayOnClick) {
        toggleAutoplay(false);
      }
    };

    const imageViewerMouseUpHandler = (e: MouseEvent<HTMLDivElement>): void => {
      if (_draggable) {
        e.preventDefault();
        stopDragging();
        resetMoveBuffer();
      }
      stateRef.current.originOffset = null;
    };

    const imageViewerMouseMoveHandler = (
      e: MouseEvent<HTMLDivElement>
    ): void => {
      if (isDragging && isMoving && stateRef.current.originOffset) {
        const { originOffset } = stateRef.current;
        api.start({
          x: e.clientX - originOffset.x,
          y: e.clientY - originOffset.y,
        });
        return;
      }
      if (_draggable && isDragging) {
        rotateViewerImage(e);
      }
    };

    const imageViewerMouseLeaveHandler = (): void => {
      if (_draggable) resetMoveBuffer();
      if (!isAutoPlayRunning && resumeAutoplayOnMouseLeave) {
        toggleAutoplay(true);
      }
      if (mouseleaveDetect) {
        stopDragging();
        resetMoveBuffer();
      }
    };

    const imageViewerMouseEnterHandler = (): void => {
      if (isAutoPlayRunning && stopAutoplayOnMouseEnter) {
        toggleAutoplay(false);
      }
    };

    const imageViewerWheelHandler = useCallback(
      (e: WheelEvent): void => {
        if (mousewheel) {
          e.preventDefault();
          const delta = e.deltaY > 0 ? -0.1 : 0.1;
          setZoom(springs.zoom.get() + delta);
        }
      },
      [mousewheel, setZoom, springs.zoom]
    );

    const imageViewerTouchStartHandler = useCallback(
      (e: TouchEvent<HTMLDivElement>): void => {
        if (isMoving) {
          const clientX = e.touches[0]!.clientX;
          const clientY = e.touches[0]!.clientY;
          stateRef.current.originOffset = {
            x: clientX - springs.x.get(),
            y: clientY - springs.y.get(),
          };
          return;
        }
        if (touch) {
          startDragging();
          rotateViewerImage(e);
        }
        if (isAutoPlayRunning && stopAutoplayOnClick) {
          toggleAutoplay(false);
        }
      },
      [
        isAutoPlayRunning,
        isMoving,
        rotateViewerImage,
        springs.x,
        springs.y,
        startDragging,
        stopAutoplayOnClick,
        toggleAutoplay,
        touch,
      ]
    );

    const imageViewerTouchMoveHandler = useCallback(
      (e: TouchEvent<HTMLDivElement>): void => {
        if (stateRef.current.isZooming) {
          return;
        }
        if (isMoving && stateRef.current.originOffset) {
          const clientX = e.touches[0]!.clientX;
          const clientY = e.touches[0]!.clientY;
          const { originOffset } = stateRef.current;
          api.start({
            x: clientX - originOffset.x,
            y: clientY - originOffset.y,
          });
          return;
        }
        if (touch) {
          rotateViewerImage(e);
        }
      },
      [isMoving, touch, api, rotateViewerImage]
    );

    const imageViewerTouchEndHandler = useCallback(
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      (_e: TouchEvent<HTMLDivElement>): void => {
        stateRef.current.originOffset = null;
        if (touch) {
          stopDragging();
          resetMoveBuffer();
        }
        if (!isAutoPlayRunning && resumeAutoplayOnMouseLeave) {
          toggleAutoplay(true);
        }
      },
      [
        isAutoPlayRunning,
        resumeAutoplayOnMouseLeave,
        stopDragging,
        toggleAutoplay,
        touch,
      ]
    );

    const imageViewerClickHandler = (e: MouseEvent<HTMLDivElement>): void => {
      if (isRecording && _viewerImageRef.current) {
        const viewerWidth = _viewerImageRef.current.clientWidth;
        const viewerHeight = _viewerImageRef.current.clientHeight;

        const currentValues = {
          x: springs.x.get(),
          y: springs.y.get(),
          zoom: springs.zoom.get(),
        };

        const clientX =
          (e.clientX -
            currentValues.x -
            (viewerWidth - viewerWidth * currentValues.zoom) / 2) /
          currentValues.zoom;
        const clientY =
          (e.clientY -
            currentValues.y -
            (viewerHeight - viewerHeight * currentValues.zoom) / 2) /
          currentValues.zoom;

        const rect = _viewerImageRef.current.getBoundingClientRect();
        const calcX = ((clientX - rect.left) / viewerWidth).toFixed(6);
        const calcY = ((clientY - rect.top) / viewerHeight).toFixed(6);
        const pin = {
          id: TridiUtils.uid(),
          frameId: currentImageIndex,
          x: parseFloat(calcX),
          y: parseFloat(calcY),
          recordingSessionId: recordingSessionId || "",
        };

        const newPins = pins.concat(pin);

        if (setPins) setPins(newPins);
      }
    };

    const pinDoubleClickHandler = (pin: Dot): void => {
      if (isRecording) {
        const newPins = pins.filter((item) => item.id !== pin.id);
        if (setPins) setPins(newPins);
      }
    };

    const pinClickHandler = (pin: Dot): void => {
      if (!isRecording) {
        onPinClick(pin);
      }
    };

    // Effects
    useEffect(() => {
      const viewerRef = _viewerImageRef.current;
      if (!viewerRef) return;
      viewerRef.addEventListener(
        "touchstart",
        imageViewerTouchStartHandler as unknown as EventListener,
        {
          passive: false,
        }
      );
      viewerRef.addEventListener(
        "touchmove",
        imageViewerTouchMoveHandler as unknown as EventListener,
        {
          passive: false,
        }
      );
      viewerRef.addEventListener(
        "touchend",
        imageViewerTouchEndHandler as unknown as EventListener,
        {
          passive: false,
        }
      );
      viewerRef.addEventListener(
        "wheel",
        imageViewerWheelHandler as EventListener,
        {
          passive: false,
        }
      );
      return () => {
        viewerRef.removeEventListener(
          "touchstart",
          imageViewerTouchStartHandler as unknown as EventListener
        );
        viewerRef.removeEventListener(
          "touchmove",
          imageViewerTouchMoveHandler as unknown as EventListener
        );
        viewerRef.removeEventListener(
          "touchend",
          imageViewerTouchEndHandler as unknown as EventListener
        );
        viewerRef.removeEventListener(
          "wheel",
          imageViewerWheelHandler as EventListener
        );
      };
    }, [
      imageViewerTouchEndHandler,
      imageViewerTouchMoveHandler,
      imageViewerTouchStartHandler,
      imageViewerWheelHandler,
    ]);

    useInterval(() => nextMove(), isAutoPlayRunning ? autoplaySpeed : null);

    useEffect(() => {
      if (autoplay) {
        toggleAutoplay(autoplay);
      }
    }, [autoplay, toggleAutoplay]);

    useEffect(() => {
      if (!hideRecord) {
        const currentZoom = springs.zoom.get();
        if (zoom !== undefined && zoom !== currentZoom) {
          let newZoom = Math.max(minZoom, zoom);
          newZoom = Math.min(maxZoom, newZoom);
          api.start({ zoom: newZoom });
          onZoom(newZoom);
        }
      }
    }, [zoom, onZoom, minZoom, maxZoom, api, springs.zoom, hideRecord]);

    useImperativeHandle(ref, () => ({
      setZoom,
      toggleRecording: (state: boolean, sessionId?: string) =>
        toggleRecording(state, sessionId),
      toggleAutoplay,
      toggleMoving,
      next: nextMove,
      prev: prevMove,
    }));

    const onImageLoaded = useCallback((): void => {
      onLoadChange(
        loadedImagesCount + 1 === _count,
        Math.round(((loadedImagesCount + 1) / _count) * 100)
      );
    }, [_count, loadedImagesCount, onLoadChange]);

    const loadImage = useCallback(() => {
      setLoadedImagesCount((prev) => prev + 1);
      onImageLoaded();
      if (!viewerSize && _viewerImageRef.current) {
        setViewerSize({
          width: _viewerImageRef.current.clientWidth,
          height: _viewerImageRef.current.clientHeight,
        });
      }
    }, [onImageLoaded, viewerSize]);

    useTridiKeyPressHandler({ nextMove, prevMove });

    // Render helpers
    const renderImages = useCallback(
      (): ReactNode =>
        preloadedImages.map((img, index) =>
          img ? (
            <img
              key={index}
              src={img}
              onLoad={loadImage}
              className={
                styles["tridi-viewer-image"] +
                " " +
                (currentImageIndex === index
                  ? styles["tridi-viewer-image-shown"]
                  : styles["tridi-viewer-image-hidden"])
              }
              alt=""
            />
          ) : null
        ),
      [currentImageIndex, loadImage, preloadedImages]
    );

    const renderedImage = useMemo(() => renderImages(), [renderImages]);

    const renderHintOverlay = (): ReactNode => (
      <div
        className={`${styles["tridi-hint-overlay"]}`}
        onClick={hideHint}
        onTouchStart={hideHint}>
        {!renderHint ? (
          <Fragment>
            <Hand />
            {hintText && (
              <span className={`${styles["tridi-hint-text"]}`}>{hintText}</span>
            )}
          </Fragment>
        ) : (
          renderHint()
        )}
      </div>
    );

    const generateViewerClassName = (): string => {
      let classNameStr = styles["tridi-viewer"]!;
      if (_draggable) classNameStr += " " + styles["tridi-draggable-true"];
      if (isRecording) classNameStr += " " + styles["tridi-recording-true"];
      if (touch) classNameStr += " " + styles["tridi-touch-true"];
      if (mousewheel) classNameStr += " " + styles["tridi-mousewheel-true"];
      if (hintOnStartup)
        classNameStr += " " + styles["tridi-hintOnStartup-true"];
      if (className) classNameStr += " " + className;
      return classNameStr;
    };

    const initHammer = useCallback((): void => {
      const element = document.getElementById("viewerImage");
      if (!element) return;
      const mc = new Hammer.Manager(element);
      const pinch = new Hammer.Pinch();
      mc.add([pinch]);
      mc.on("pinchstart", (ev) => {
        stateRef.current.originOffset = {
          x: ev.center.x - springs.x.get(),
          y: ev.center.y - springs.y.get(),
        };
        stateRef.current.originZoom = springs.zoom.get();
        stateRef.current.isZooming = true;
      });
      mc.on("pinchend", () => {
        stateRef.current.isZooming = false;
        stateRef.current.originOffset = null;
      });
      mc.on("pinchcancel", () => {
        stateRef.current.isZooming = false;
        stateRef.current.originOffset = null;
      });
      mc.on("pinch", (ev) => {
        let scale = stateRef.current.originZoom - 1 + ev.scale;
        scale = Math.max(minZoom, scale);
        scale = Math.min(maxZoom, scale);
        const currentZoom = springs.zoom.get();
        if (scale !== currentZoom) {
          api.start({ zoom: scale });
          onZoom(scale);
        }
      });
    }, [springs.x, springs.y, springs.zoom, minZoom, maxZoom, api, onZoom]);

    useEffect(() => {
      initHammer();
    }, [initHammer]);

    useEffect(() => {
      const count = _images?.length ?? 1;
      const degreesPerImage = 360 / count;

      let delta = currentImageIndex - previousIndexRef.current;

      // Gérer les boucles (ex: 0 → 4 ou 4 → 0)
      if (delta > count / 2) {
        delta -= count;
      } else if (delta < -count / 2) {
        delta += count;
      }

      rotationRef.current += delta * degreesPerImage;

      if (compassRef.current) {
        compassRef.current.style.transform = `rotate(${rotationRef.current}deg)`;
      }

      previousIndexRef.current = currentImageIndex;
    }, [currentImageIndex, _images?.length]);

    if (!TridiUtils.isValidProps({ images, format, location })) {
      console.error("Invalid Settings");
      return null;
    }

    const transform = to(
      [springs.x, springs.y, springs.zoom],
      (x, y, z) => `translate(${x}px, ${y}px) scale(${z})`
    );

    return (
      <div className={generateViewerClassName()} style={style}>
        {isLoading && (
          <LoadingIndicator
            className={styles["tridi-loading-indicator"]}
            progress={_progress}
          />
        )}
        {hintVisible && renderHintOverlay()}
        <div className={cn(styles["tridi-compass"], compassClassName)}>
          <img
            ref={compassRef}
            src={compass}
            alt="Compass"
            className={styles["tridi-compass-img"]}
          />
        </div>
        <div
          id="viewerImage"
          ref={_viewerImageRef}
          onMouseDown={imageViewerMouseDownHandler}
          onMouseUp={imageViewerMouseUpHandler}
          onMouseMove={imageViewerMouseMoveHandler}
          onMouseLeave={imageViewerMouseLeaveHandler}
          onMouseEnter={imageViewerMouseEnterHandler}
          onClick={imageViewerClickHandler}
          style={{ width: "100%" }}>
          <AnimatedDiv
            ref={_viewerZoomRef}
            style={{
              width: "100%",
              transform,
            }}>
            {renderedImage}
            {viewerSize ? (
              <Pins
                pins={pins}
                viewerWidth={viewerSize.width}
                viewerHeight={viewerSize.height}
                currentFrameId={currentImageIndex}
                pinWidth={pinWidth}
                pinHeight={pinHeight}
                onPinDoubleClick={pinDoubleClickHandler}
                onPinClick={pinClickHandler}
                renderPin={renderPin}
                currentPin={currentPin}
              />
            ) : null}
          </AnimatedDiv>
        </div>
        {showStatusBar && (
          <StatusBar
            isRecording={isRecording}
            currentImageIndex={currentImageIndex}
          />
        )}
        {showControlBar && (
          <ControlBar
            hideRecord={hideRecord}
            isPlaying={isPlaying}
            isRecording={isRecording}
            isMoving={isMoving}
            setIsPlaying={setIsPlaying}
            setIsRecording={setIsRecording}
            onStartMoving={() => toggleMoving(true)}
            onStopMoving={() => toggleMoving(false)}
            onPlay={() => toggleAutoplay(true)}
            onPause={() => toggleAutoplay(false)}
            onNext={() => nextMove()}
            onPrev={() => prevMove()}
            onRecordStart={() => {
              toggleRecording(true);
              setIsMoving(false);
            }}
            onRecordStop={() => toggleRecording(false)}
            onZoomOut={() => {
              setZoom(springs.zoom.get() - 0.1);
            }}
            onZoomIn={() => {
              setZoom(springs.zoom.get() + 0.1);
            }}
          />
        )}
      </div>
    );
  }
);

Tridi.displayName = "Tridi";
