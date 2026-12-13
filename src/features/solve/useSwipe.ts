import { useRef, type PointerEvent } from 'react';

const MIN_DISTANCE_PX = 70;

/** Detecta arrasto horizontal para a esquerda em telas de toque. */
export function useSwipeLeft(onSwipe: () => void, enabled: boolean) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (event: PointerEvent) => {
      start.current =
        event.pointerType === 'touch'
          ? { x: event.clientX, y: event.clientY }
          : null;
    },
    onPointerUp: (event: PointerEvent) => {
      const origin = start.current;
      start.current = null;
      if (!enabled || !origin) {
        return;
      }
      const dx = event.clientX - origin.x;
      const dy = Math.abs(event.clientY - origin.y);
      if (dx < -MIN_DISTANCE_PX && dy < Math.abs(dx) / 2) {
        onSwipe();
      }
    },
  };
}
