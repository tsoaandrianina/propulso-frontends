import { preloadImage } from "@workspace/tridi/lib/utils";
import { useEffect, useState } from "react";

const preloadWithRetry = async (
  src: string,
  retries = 5,
  delay = 300
): Promise<string | null> => {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const img = await preloadImage(src);
      return img.src;
    } catch (err) {
      console.error(err);
      if (attempt < retries - 1) {
        await new Promise((res) => setTimeout(res, delay));
      }
    }
  }
  return null;
};

export const usePreloadImages = (urls: string[]) => {
  const [preloadedImages, setPreloadedImages] = useState<(string | null)[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    const total = urls.length;
    let loadedCount = 0;

    setPreloadedImages(new Array(total).fill(null));
    setProgress(0);
    setIsLoading(true);

    if (total === 0) {
      setIsLoading(false);
      setProgress(100);
      return;
    }

    urls.forEach((src, index) => {
      preloadWithRetry(src, 5)
        .then((loadedSrc) => {
          if (!isCancelled && loadedSrc) {
            setPreloadedImages((prev) => {
              const updated = [...prev];
              updated[index] = loadedSrc;
              return updated;
            });
          }
        })
        .finally(() => {
          if (!isCancelled) {
            loadedCount++;
            setProgress(Math.round((loadedCount / total) * 100));
            if (loadedCount === total) {
              setIsLoading(false);
            }
          }
        });
    });

    return () => {
      isCancelled = true;
    };
  }, [urls]);

  return { isLoading, preloadedImages, progress };
};
