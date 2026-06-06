export const preloadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
};

export interface TridiUtilsProps {
  images: "numbered" | string[];
  format?: string;
  location?: string;
}

export class TridiUtils {
  static isValidProps = ({
    images,
    format,
    location,
  }: TridiUtilsProps): boolean => {
    let isValid = true;
    if (!images && !format) {
      console.error(
        "'format' property is missing or invalid. Image format must be provided for 'numbered' property."
      );
      isValid = false;
    }
    if (images === "numbered" && !location) {
      console.error(
        "'location' property is missing or invalid. Image location must be provided for 'numbered' property."
      );
      isValid = false;
    }
    return isValid;
  };

  static normalizedImages = (
    images: "numbered" | string[],
    format: string,
    location: string,
    count: number
  ): string[] => {
    if (images === "numbered") {
      return Array.from({ length: count }).map((_, index: number) => {
        return `${location}/${index + 1}.${format.toLowerCase()}`;
      });
    }
    return images as string[];
  };

  static uid = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };
}
