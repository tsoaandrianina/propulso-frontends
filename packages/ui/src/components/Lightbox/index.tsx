import { useFullscreen } from "@workspace/ui/hooks/use-fullscreen";
import {
  ArrowLeft,
  ArrowRight,
  Maximize,
  Minimize,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import React, { useCallback, useState, WheelEvent } from "react";

interface LightboxProps {
  image: string;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  hasNavigation?: boolean;
}

const Lightbox = ({
  image,
  onClose,
  onPrevious,
  onNext,
  hasNavigation = true,
}: LightboxProps) => {
  const [scale, setScale] = useState(1);
  const { isSupported, active, toggle } = useFullscreen();

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    setScale((current) => {
      const newScale = current + (e.deltaY > 0 ? -0.1 : 0.1);
      return Math.min(Math.max(0.5, newScale), 3);
    });
  }, []);

  const handleZoomIn = () => {
    setScale((current) => Math.min(current + 0.2, 3));
  };

  const handleZoomOut = () => {
    setScale((current) => Math.max(current - 0.2, 0.5));
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px]"
      onClick={handleBackdropClick}>
      <div className="relative h-full w-full flex items-center justify-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-white hover:bg-white/10 rounded-full transition-colors"
          aria-label="Close lightbox">
          <X className="h-6 w-6" />
        </button>

        {hasNavigation && (
          <>
            <button
              onClick={onPrevious}
              className="absolute -left-2 landscape:max-lg:left-4 md:left-4 p-2 text-white hover:bg-white/10 rounded-full transition-colors z-40"
              aria-label="Previous image">
              <ArrowLeft className="h-6 w-6" />
            </button>
            <button
              onClick={onNext}
              className="absolute -right-2 landscape:max-lg:right-4 md:right-4 p-2 text-white hover:bg-white/10 rounded-full transition-colors z-40"
              aria-label="Next image">
              <ArrowRight className="h-6 w-6" />
            </button>
          </>
        )}

        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-black/80 p-2 rounded-lg z-40">
          <button
            onClick={handleZoomOut}
            className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="Zoom out">
            <ZoomOut className="h-5 w-5" />
          </button>
          <button
            onClick={handleZoomIn}
            className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="Zoom in">
            <ZoomIn className="h-5 w-5" />
          </button>
          {isSupported && (
            <button
              onClick={toggle}
              className="p-2 text-white hover:bg-white/10 rounded-full transition-colors"
              aria-label="Toggle fullscreen">
              {active ? (
                <Minimize className="h-5 w-5" />
              ) : (
                <Maximize className="h-5 w-5" />
              )}
            </button>
          )}
        </div>

        <div
          className="max-h-[90vh] max-w-[90vw] relative overflow-hidden"
          onWheel={handleWheel}>
          <img
            src={image}
            alt="Lightbox view"
            className="h-auto w-auto max-h-[90vh] max-w-[90vw] object-contain transition-transform duration-200"
            style={{ transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
};

export default Lightbox;
