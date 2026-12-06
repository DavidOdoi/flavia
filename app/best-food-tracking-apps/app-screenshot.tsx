"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import styles from "./food-tracking.module.css";

type Props = {
  src: string;
  alt: string;
  fallback: ReactNode;
  loadedCaption?: ReactNode;
  fallbackCaption?: ReactNode;
  compact?: boolean;
};

export function AppScreenshot({ src, alt, fallback, loadedCaption, fallbackCaption, compact = false }: Props) {
  const [status, setStatus] = useState<"pending" | "loaded" | "failed">("pending");
  const loaded = status === "loaded";
  const Wrapper = compact ? "div" : "figure";

  return (
    <Wrapper className={compact ? styles.thumbnailMedia : styles.screenshotMedia} data-loaded={loaded}>
      <div className={styles.imageFrame}>
        {loaded ? null : fallback}
        {status !== "failed" && (
          <img
            className={styles.screenshot}
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            ref={(image) => {
              if (status === "pending" && image?.complete) setStatus(image.naturalWidth > 0 ? "loaded" : "failed");
            }}
            onLoad={() => setStatus("loaded")}
            onError={() => setStatus("failed")}
          />
        )}
      </div>
      {compact ? null : <figcaption className={styles.screenshotCaption}>{loaded ? loadedCaption : fallbackCaption}</figcaption>}
    </Wrapper>
  );
}
