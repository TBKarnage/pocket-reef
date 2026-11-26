import React, { useEffect, useRef } from 'react';
import { drawFishSprite } from '../game/fishRenderer';
import type { DiseaseState } from '../game/types';

interface FishPreviewCanvasProps {
  finId: number;
  speciesId: number;
  age?: number;
  disease?: DiseaseState;
  pregnant?: boolean;
  dead?: boolean;
  silhouette?: boolean;
  width?: number;
  height?: number;
}

export const FishPreviewCanvas: React.FC<FishPreviewCanvasProps> = ({
  finId,
  speciesId,
  age = 35,
  disease = 'none',
  pregnant = false,
  dead = false,
  silhouette = false,
  width = 88,
  height = 56,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (silhouette) {
      ctx.filter = 'brightness(0.14) saturate(0) opacity(0.62)';
    } else {
      ctx.filter = 'none';
    }

    drawFishSprite(
      ctx,
      {
        visibleFin: finId,
        visibleSpecies: speciesId,
        age,
        vx: 0.08,
        swimPhase: 0.7,
        disease,
        pregnant,
        dead,
      },
      width * 0.54,
      height * 0.54,
      Math.min(width / 82, height / 52) * 0.92,
      1.2,
      false,
    );
    ctx.filter = 'none';
  }, [finId, speciesId, age, disease, pregnant, dead, silhouette, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height, display: 'block' }}
      className="fish-preview-canvas"
    />
  );
};
