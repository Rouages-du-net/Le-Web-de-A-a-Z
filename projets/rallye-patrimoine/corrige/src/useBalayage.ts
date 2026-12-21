// src/useBalayage.ts — brancher classerGeste sur les Pointer Events d'un élément
import { useRef } from 'react';
import type { PointerEvent } from 'react';
import { classerGeste } from './gestes.ts';
import type { Point } from './gestes.ts';

export function useBalayage(surGeste: (geste: 'suivante' | 'precedente') => void) {
  const debut = useRef<Point | null>(null);
  const point = (e: PointerEvent<HTMLElement>): Point => ({ x: e.clientX, y: e.clientY, t: e.timeStamp });
  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.isPrimary) debut.current = point(e); // un deuxième doigt (zoom) n'est pas un balayage
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      if (!e.isPrimary || !debut.current) return;
      const geste = classerGeste(debut.current, point(e));
      debut.current = null;
      if (geste) surGeste(geste);
    },
    onPointerCancel() {
      debut.current = null; // le navigateur a repris le geste (défilement, zoom) : on l'oublie
    },
  };
}
