import { useEffect, useRef, useState, type PointerEvent } from "react";

/**
 * Tracks whether the viewport matches a mobile media query so layout and motion
 * modes can adapt reactively on resize or device rotation.
 */
export function useIsMobile(breakpointQuery = "(max-width: 639px)"): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia(breakpointQuery).matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia(breakpointQuery);
    const update = () => setIsMobile(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [breakpointQuery]);

  return isMobile;
}

/**
 * Enables click-and-drag horizontal scrolling on mouse pointers while
 * preserving native touch swipe momentum and pausing auto-drift during interaction.
 */
export function useHorizontalDragScroll<T extends HTMLElement>() {
  const scrollRef = useRef<T | null>(null);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isTouching, setIsTouching] = useState(false);

  const onPointerDown = (event: PointerEvent<T>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const container = scrollRef.current;
    if (!container || container.scrollWidth <= container.clientWidth) return;

    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      scrollLeft: container.scrollLeft,
    };
    setIsDragging(true);
    container.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<T>) => {
    if (!dragStateRef.current.active) return;
    const container = scrollRef.current;
    if (!container) return;

    const deltaX = event.clientX - dragStateRef.current.startX;
    container.scrollLeft = dragStateRef.current.scrollLeft - deltaX;
  };

  const stopDragging = (event: PointerEvent<T>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);

    const container = scrollRef.current;
    if (container && container.hasPointerCapture(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }
  };

  return {
    scrollRef,
    isDragging,
    isInteracting: isDragging || isTouching,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: stopDragging,
      onPointerCancel: stopDragging,
      onTouchStart: () => setIsTouching(true),
      onTouchEnd: () => setIsTouching(false),
      onTouchCancel: () => setIsTouching(false),
    },
  };
}
