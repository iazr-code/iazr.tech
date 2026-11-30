"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

import { cn } from "@/lib/utils";

/**
 * next/image with a designed fallback: if the file cannot load (offline, a
 * server restart), the frame shows the label on the brand ground instead of
 * a broken-image icon or an empty black box.
 */
export function SafeImage({ fallbackLabel, className, ...props }: ImageProps & { fallbackLabel: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span role="img" aria-label={typeof props.alt === "string" ? props.alt : fallbackLabel} className={cn("img-fallback", className)}>
        <span className="img-fallback__label">{fallbackLabel}</span>
      </span>
    );
  }
  // eslint-disable-next-line jsx-a11y/alt-text -- alt is passed through props
  return <Image {...props} className={className} onError={() => setFailed(true)} />;
}
