import styles from "./styles.module.css";

type Props = {
  isRecording: boolean;
  currentImageIndex: number;
};

const StatusBar = ({ isRecording, currentImageIndex }: Props) => (
  <div className={`${styles["tridi-status-bar"]}`}>
    <div className={styles["status-info"]}>
      <span className={styles["tridi-info-label"]}>Frame Id: </span>
      <span className={styles["tridi-info-value"]}>{currentImageIndex}</span>
    </div>
    {isRecording && (
      <div className={styles["tridi-status-info"]}>
        <span className={styles["tridi-info-label"]}>Recording...</span>
      </div>
    )}
  </div>
);

export default StatusBar;
