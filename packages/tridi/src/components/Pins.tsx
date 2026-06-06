import { Dot } from "@workspace/tridi/models";
import { ReactNode } from "react";
import styles from "./styles.module.css";

const statusClassMap: Record<string, string | undefined> = {
  Libre: styles["status-Libre"],
  Réservé: styles["status-Reserve"],
  Acté: styles["status-Acte"],
  Indisponible: styles["status-Indisponible"],
  Livré: styles["status-Livre"],
  Optionné: styles["status-Optionne"],
};

type Props = {
  pins: Array<Dot>;
  viewerWidth: number;
  viewerHeight: number;
  pinWidth: number;
  pinHeight: number;
  currentFrameId: number;
  currentPin?: string;
  renderPin?: (pin: Dot) => ReactNode;
  onPinClick: (pin: Dot) => void;
  onPinDoubleClick: (pin: Dot) => void;
};
const Pins = ({
  pins,
  viewerWidth,
  viewerHeight,
  currentFrameId,
  pinWidth,
  pinHeight,
  currentPin = undefined,
  renderPin,
  onPinDoubleClick,
  onPinClick,
}: Props) => {
  const getPosition = (pin: Dot) => {
    if (viewerWidth >= 0 && viewerHeight >= 0) {
      return {
        left: (pin.x * 100).toFixed(3) + "%",
        marginTop: `-${pinHeight / 2}px`,
        marginLeft: `-${pinWidth / 2}px`,
        top: (pin.y * 100).toFixed(3) + "%",
      };
    }
    return { display: "none" };
  };
  return (
    <div>
      {pins?.length > 0 &&
        pins
          .filter((pin) => pin.frameId === currentFrameId)
          .map((pin, index) =>
            renderPin ? (
              <div
                key={index}
                className={`${styles["tridi-pin"]}`}
                style={getPosition(pin)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onPinDoubleClick(pin);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onPinClick(pin);
                }}>
                {renderPin(pin)}
              </div>
            ) : (
              <div
                key={index}
                className={`${styles["tridi-dot"]} 
              ${pin.title ? styles.hasTitle : ""} 
              ${pin.title === currentPin ? styles.isEqual : ""} 
              ${pin.unit?.is_delete ? styles.is_delete : pin.unit ? statusClassMap[pin.unit.status] : ""}`}
                style={getPosition(pin)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onPinDoubleClick(pin);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onPinClick(pin);
                }}>
                {pin.title && (
                  <span className={styles["pin-title"]}>{pin.title}</span>
                )}
              </div>
            )
          )}
    </div>
  );
};
export default Pins;
