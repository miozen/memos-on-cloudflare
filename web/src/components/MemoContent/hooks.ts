import { useCallback, useEffect, useRef, useState } from "react";
import { COMPACT_STATES, getMaxDisplayHeight } from "./constants";
import type { ContentCompactView } from "./types";

export const useCompactMode = (enabled: boolean) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<ContentCompactView | undefined>(undefined);
  const modeRef = useRef<ContentCompactView | undefined>(undefined);

  useEffect(() => {
    if (!enabled) {
      modeRef.current = undefined;
      setMode(undefined);
      return;
    }

    const element = containerRef.current;
    if (!element) return;

    let collapsedAt: { width: number; maxHeight: number } | null = null;
    let uncollapsedAt: { width: number; maxHeight: number } | null = null;

    const evaluate = () => {
      const maxHeight = Math.floor(getMaxDisplayHeight());
      const scrollHeight = Math.ceil(element.scrollHeight);
      const measuredHeight = scrollHeight > 0 ? scrollHeight : Math.ceil(element.getBoundingClientRect().height);
      const currentWidth = element.clientWidth;
      const currentMode = modeRef.current;

      if (currentMode === undefined) {
        if (uncollapsedAt && currentWidth >= uncollapsedAt.width && maxHeight >= uncollapsedAt.maxHeight) {
          return;
        }
        if (measuredHeight > maxHeight) {
          uncollapsedAt = null;
          collapsedAt = { width: currentWidth, maxHeight };
          modeRef.current = "ALL";
          setMode("ALL");
        }
        return;
      }

      // Moving tags outside (`hideTags = true`) shrinks `scrollHeight` on borderline memos.
      // Only un-collapse when the layout viewport genuinely expanded (ignoring small vertical URL-bar resizes),
      // so tag extraction or subpixel rounding never causes an infinite collapse/un-collapse loop.
      const layoutExpanded = !collapsedAt || currentWidth > collapsedAt.width || maxHeight >= collapsedAt.maxHeight + 100;

      if (layoutExpanded && scrollHeight > 0 && scrollHeight <= maxHeight) {
        collapsedAt = null;
        uncollapsedAt = { width: currentWidth, maxHeight };
        modeRef.current = undefined;
        setMode(undefined);
      }
    };

    evaluate();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", evaluate);
      return () => window.removeEventListener("resize", evaluate);
    }

    const observer = new ResizeObserver(evaluate);
    observer.observe(element);
    window.addEventListener("resize", evaluate);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", evaluate);
    };
  }, [enabled]);

  const toggle = useCallback(() => {
    setMode((prev) => {
      if (!prev) return prev;
      const next = COMPACT_STATES[prev].next;
      modeRef.current = next;
      return next;
    });
  }, []);

  return { containerRef, mode, toggle };
};

export const useCompactLabel = (mode: ContentCompactView | undefined, t: (key: string) => string): string => {
  if (!mode) return "";
  return t(COMPACT_STATES[mode].textKey);
};
