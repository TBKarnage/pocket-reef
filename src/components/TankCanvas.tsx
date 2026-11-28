import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Baby,
  Coins,
  Droplets,
  Egg,
  Heart,
  Leaf,
  Pill,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  drawAquariumBackdrop,
  drawEggs,
  drawFishSprite,
  drawFoodParticles,
  drawStorefrontCustomers,
} from '../game/fishRenderer';
import { getLifeStage } from '../game/genetics';
import { ISO_CAPACITY, getZoneCapacity } from '../game/simulation';
import type { Fish, FloatingToast, FoodType, GameState, TankZone } from '../game/types';

interface TankCanvasProps {
  stateRef: React.MutableRefObject<GameState>;
  viewZone: 'tank1' | 'tank2' | 'sell';
  selectedFishId: string | null;
  toasts: FloatingToast[];
  onSelectFish: (fishId: string | null) => void;
  onDropFood: (zone: 'tank1' | 'tank2' | 'iso' | 'sell', x: number, y: number) => void;
  onSelectFoodType: (type: FoodType) => void;
  onMoveFishZone: (fishId: string, targetZone: TankZone) => void;
  onCleanWater: (tankKey: 'tank1' | 'tank2' | 'sell') => void;
  onUseMedicine: (med: 'ichMed' | 'fungalMed' | 'bioCure', zone: TankZone) => void;
  onScoopDead: (fishId: string) => void;
}

// Isolation box normalized rect inside Main Tank canvas
const ISO_RECT = { x: 0.28, y: 0.03, w: 0.44, h: 0.26 };

export const TankCanvas: React.FC<TankCanvasProps> = ({
  stateRef,
  viewZone,
  selectedFishId,
  toasts,
  onSelectFish,
  onDropFood,
  onSelectFoodType,
  onMoveFishZone,
  onCleanWater,
  onUseMedicine,
  onScoopDead,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{
    fishId: string;
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    dragging: boolean;
    fromIso: boolean;
  } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const isMainTank = viewZone === 'tank1' || viewZone === 'tank2';

  useEffect(() => {
    let rafId = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        const rect = container.getBoundingClientRect();
        const w = Math.max(200, Math.floor(rect.width));
        const h = Math.max(180, Math.floor(rect.height));
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const s = stateRef.current;
          const t = now * 0.001;
          const waterQ = s.waterQuality[viewZone];

          drawAquariumBackdrop(
            ctx,
            w,
            h,
            waterQ,
            s.decorations,
            s.hardware.aeration,
            s.hardware.heater,
            viewZone === 'sell',
            t,
          );

          // Storefront customers behind Sell Tank glass
          if (viewZone === 'sell') {
            drawStorefrontCustomers(ctx, s.customers, w, h);
          }

          // Food & eggs in main/sell tank
          drawFoodParticles(ctx, s.foodParticles, viewZone, w, h, t);
          drawEggs(ctx, s.eggs, viewZone, w, h, t);

          const baseScale = Math.max(0.74, Math.min(1.18, w / 680));

          // Fish in active tank
          for (const fish of s.fish) {
            if (fish.zone !== viewZone) continue;
            const isDragged = dragRef.current?.dragging && dragRef.current.fishId === fish.id;
            const fx = isDragged ? dragRef.current!.currX : fish.x * w;
            const fy = isDragged ? dragRef.current!.currY : fish.y * h;
            drawFishSprite(ctx, fish, fx, fy, baseScale, t, fish.id === selectedFishId);

            // Price pill above fish in Sell Tank
            if (viewZone === 'sell' && !fish.dead) {
              ctx.save();
              ctx.font = '700 11px system-ui, sans-serif';
              const tag = `$${fish.sellPrice}`;
              const tw = ctx.measureText(tag).width + 10;
              ctx.fillStyle = 'rgba(7, 36, 56, 0.78)';
              ctx.beginPath();
              ctx.roundRect(fx - tw / 2, fy - 28 * baseScale, tw, 17, 8);
              ctx.fill();
              ctx.fillStyle = '#ffe57f';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(tag, fx, fy - 28 * baseScale + 8.5);
              ctx.restore();
            }
          }

          // Translucent Isolation Box overlay at top-center of Main Tank 1 / 2
          if (isMainTank) {
            const ix = ISO_RECT.x * w;
            const iy = ISO_RECT.y * h;
            const iw = ISO_RECT.w * w;
            const ih = ISO_RECT.h * h;

            const isDropTarget = Boolean(dragRef.current?.dragging);

            ctx.save();
            ctx.fillStyle = isDropTarget
              ? 'rgba(128, 222, 234, 0.34)'
              : 'rgba(180, 240, 255, 0.22)';
            ctx.strokeStyle = isDropTarget ? '#fff176' : 'rgba(220, 250, 255, 0.78)';
            ctx.lineWidth = isDropTarget ? 2.6 : 1.8;
            ctx.beginPath();
            ctx.roundRect(ix, iy, iw, ih, 10);
            ctx.fill();
            ctx.stroke();

            // Header bar inside Isolation Box
            const isoFish = s.fish.filter((f) => f.zone === 'iso');
            const breedableAdults = isoFish.filter(
              (f) => !f.dead && f.disease === 'none' && getLifeStage(f.age) !== 'fry',
            ).length;

            ctx.fillStyle = 'rgba(6, 42, 66, 0.62)';
            ctx.beginPath();
            ctx.roundRect(ix + 1, iy + 1, iw - 2, 18, [9, 9, 0, 0]);
            ctx.fill();

            ctx.font = '700 10.5px system-ui, sans-serif';
            ctx.fillStyle = '#e0f7fa';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(`ISOLATION BOX (${isoFish.length}/${ISO_CAPACITY})`, ix + 8, iy + 10);

            if (breedableAdults >= 2) {
              ctx.fillStyle = '#ff80ab';
              ctx.textAlign = 'right';
              const label = 'Breeding Pair';
              const lw = ctx.measureText(label).width;
              const hx = ix + iw - 12 - lw - 6;
              const hy = iy + 10.5;
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(hx, hy + 2.5);
              ctx.bezierCurveTo(hx - 4.5, hy - 1.5, hx - 4.5, hy - 5, hx, hy - 2.2);
              ctx.bezierCurveTo(hx + 4.5, hy - 5, hx + 4.5, hy - 1.5, hx, hy + 2.5);
              ctx.fill();
              ctx.restore();
              ctx.fillText(label, ix + iw - 8, iy + 10);
            } else {
              ctx.fillStyle = 'rgba(224, 247, 250, 0.78)';
              ctx.textAlign = 'right';
              ctx.fillText('Drag 2 adults here', ix + iw - 8, iy + 10);
            }

            // Food inside iso box
            ctx.save();
            ctx.beginPath();
            ctx.rect(ix, iy + 18, iw, ih - 18);
            ctx.clip();
            for (const food of s.foodParticles) {
              if (food.zone !== 'iso') continue;
              ctx.fillStyle = food.foodType === 'miracle' ? '#fff176' : '#d7a86e';
              ctx.beginPath();
              ctx.ellipse(ix + food.x * iw, iy + 18 + food.y * (ih - 18), 3.6, 2.2, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            // Fish inside iso box
            for (const fish of isoFish) {
              const isDragged = dragRef.current?.dragging && dragRef.current.fishId === fish.id;
              const fx = isDragged ? dragRef.current!.currX : ix + fish.x * iw;
              const fy = isDragged ? dragRef.current!.currY : iy + 18 + fish.y * (ih - 22);
              drawFishSprite(ctx, fish, fx, fy, baseScale * 0.74, t, fish.id === selectedFishId);
            }
            ctx.restore();
            ctx.restore();
          }

          // If dragging a fish out of iso box, draw it on top of everything
          if (dragRef.current?.dragging && dragRef.current.fromIso) {
            const dragged = s.fish.find((f) => f.id === dragRef.current?.fishId);
            if (dragged) {
              drawFishSprite(
                ctx,
                dragged,
                dragRef.current.currX,
                dragRef.current.currY,
                baseScale * 0.9,
                t,
                true,
              );
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [stateRef, viewZone, selectedFishId, isMainTank]);

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      w: rect.width,
      h: rect.height,
    };
  };

  const isInsideIso = (px: number, py: number, w: number, h: number) => {
    if (!isMainTank) return false;
    const ix = ISO_RECT.x * w;
    const iy = ISO_RECT.y * h;
    const iw = ISO_RECT.w * w;
    const ih = ISO_RECT.h * h;
    return px >= ix && px <= ix + iw && py >= iy && py <= iy + ih;
  };

  const hitTestFish = (px: number, py: number, w: number, h: number): { fish: Fish; inIso: boolean } | null => {
    const s = stateRef.current;

    if (isMainTank && isInsideIso(px, py, w, h)) {
      const ix = ISO_RECT.x * w;
      const iy = ISO_RECT.y * h;
      const iw = ISO_RECT.w * w;
      const ih = ISO_RECT.h * h;
      const isoFish = s.fish.filter((f) => f.zone === 'iso');
      for (let i = isoFish.length - 1; i >= 0; i--) {
        const f = isoFish[i];
        const fx = ix + f.x * iw;
        const fy = iy + 18 + f.y * (ih - 22);
        if (Math.hypot(px - fx, py - fy) < 28) {
          return { fish: f, inIso: true };
        }
      }
      return null;
    }

    const tankFish = s.fish.filter((f) => f.zone === viewZone);
    for (let i = tankFish.length - 1; i >= 0; i--) {
      const f = tankFish[i];
      const fx = f.x * w;
      const fy = f.y * h;
      if (Math.hypot(px - fx, py - fy) < 34) {
        return { fish: f, inIso: false };
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y, w, h } = getPointerCoords(e);
    const hit = hitTestFish(x, y, w, h);

    if (hit) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        fishId: hit.fish.id,
        startX: x,
        startY: y,
        currX: x,
        currY: y,
        dragging: false,
        fromIso: hit.inIso,
      };
      onSelectFish(hit.fish.id);
      return;
    }

    // Tap empty water -> drop food!
    if (isMainTank && isInsideIso(x, y, w, h)) {
      const ix = ISO_RECT.x * w;
      const iy = ISO_RECT.y * h;
      const iw = ISO_RECT.w * w;
      const ih = ISO_RECT.h * h;
      onDropFood('iso', (x - ix) / iw, Math.max(0.1, (y - iy - 18) / (ih - 18)));
    } else {
      onDropFood(viewZone, x / w, Math.min(0.45, Math.max(0.1, y / h)));
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const { x, y } = getPointerCoords(e);
    dragRef.current.currX = x;
    dragRef.current.currY = y;
    if (!dragRef.current.dragging && Math.hypot(x - dragRef.current.startX, y - dragRef.current.startY) > 12) {
      dragRef.current.dragging = true;
      setDraggingId(dragRef.current.fishId);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDraggingId(null);
    if (!drag) return;

    const { x, y, w, h } = getPointerCoords(e);
    if (drag.dragging && isMainTank) {
      const droppedInIso = isInsideIso(x, y, w, h);
      if (droppedInIso && !drag.fromIso) {
        onMoveFishZone(drag.fishId, 'iso');
      } else if (!droppedInIso && drag.fromIso) {
        onMoveFishZone(drag.fishId, viewZone);
      }
    }
  };

  const s = stateRef.current;
  const tankCount = s.fish.filter((f) => f.zone === viewZone).length;
  const tankCap = getZoneCapacity(viewZone);
  const waterQ = Math.round(s.waterQuality[viewZone]);
  const sickFish = s.fish.filter(
    (f) => !f.dead && f.disease !== 'none' && (f.zone === viewZone || (isMainTank && f.zone === 'iso')),
  );
  const deadFish = s.fish.filter(
    (f) => f.dead && (f.zone === viewZone || (isMainTank && f.zone === 'iso')),
  );

  return (
    <div className="tank-stage" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className={`tank-canvas ${draggingId ? 'dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      {/* Floating Toasts */}
      <div className="toast-layer" aria-hidden="true">
        {toasts
          .filter((toast) => toast.zone === viewZone || toast.zone === 'global' || (isMainTank && toast.zone === 'iso'))
          .map((toast) => (
            <div
              key={toast.id}
              className="floating-toast"
              style={{
                left: `${Math.max(12, Math.min(88, toast.x * 100))}%`,
                top: `${Math.max(14, Math.min(78, toast.y * 100))}%`,
                color: toast.color,
              }}
            >
              {toast.eventType === 'magic' && <Sparkles size={13} />}
              {toast.eventType === 'breed' && <Heart size={12} fill="currentColor" />}
              {toast.eventType === 'hatch' && <Baby size={13} />}
              {toast.eventType === 'sale' && <Coins size={13} />}
              {toast.eventType === 'disease' && <AlertTriangle size={13} />}
              {toast.eventType === 'info' && toast.text.includes('egg') && <Egg size={13} />}
              {toast.eventType === 'info' && toast.text.includes('Water') && <Droplets size={13} />}
              <span>{toast.text}</span>
            </div>
          ))}
      </div>

      {/* Left corner tank stats + quick feed/clean controls */}
      <div className="tank-overlay-left">
        <div className="tank-pill">
          <span>
            {viewZone === 'tank1' ? 'Tank 1' : viewZone === 'tank2' ? 'Tank 2' : 'Sell Shop'}
          </span>
          <strong>
            {tankCount}/{tankCap}
          </strong>
        </div>

        <button
          type="button"
          className={`tank-pill clickable ${waterQ < 60 ? 'warn' : ''}`}
          onClick={() => onCleanWater(viewZone)}
          title="Refresh tank water to 100%"
        >
          <Droplets size={13} />
          <span>Water {waterQ}%</span>
          {waterQ < 90 && <span className="pill-action">Clean</span>}
        </button>

        {sickFish.length > 0 && (
          <button
            type="button"
            className="tank-pill clickable danger"
            onClick={() => {
              if (s.supplies.bioCure > 0) onUseMedicine('bioCure', viewZone);
              else if (sickFish.some((f) => f.disease === 'fungal') && s.supplies.fungalMed > 0)
                onUseMedicine('fungalMed', viewZone);
              else if (s.supplies.ichMed > 0) onUseMedicine('ichMed', viewZone);
              else onUseMedicine('ichMed', viewZone);
            }}
          >
            <Pill size={13} />
            <span>{sickFish.length} Sick · Cure</span>
          </button>
        )}

        {deadFish.length > 0 && (
          <button
            type="button"
            className="tank-pill clickable danger"
            onClick={() => onScoopDead(deadFish[0].id)}
          >
            <span>Scoop {deadFish.length}</span>
          </button>
        )}
      </div>

      {/* Right corner food selector + feed button */}
      <div className="tank-overlay-right">
        <div className="food-bar" role="group" aria-label="Fish Food Selector">
          <button
            type="button"
            className={`food-chip ${s.activeFood === 'basic' ? 'active' : ''}`}
            onClick={() => onSelectFoodType('basic')}
            title="Basic Food (Free / Infinite)"
          >
            Basic ∞
          </button>
          <button
            type="button"
            className={`food-chip ${s.activeFood === 'nutritious' ? 'active' : ''}`}
            onClick={() => onSelectFoodType('nutritious')}
            disabled={s.supplies.nutritiousFood <= 0}
            title="Nutritious Flakes (+4 HP)"
          >
            <Leaf size={11} color="#4ade80" /> {s.supplies.nutritiousFood}
          </button>
          <button
            type="button"
            className={`food-chip ${s.activeFood === 'miracle' ? 'active' : ''}`}
            onClick={() => onSelectFoodType('miracle')}
            disabled={s.supplies.miracleFood <= 0}
            title="Miracle Food (Full + Grow)"
          >
            <Sparkles size={11} color="#fde047" /> {s.supplies.miracleFood}
          </button>
        </div>

        <button
          type="button"
          className="feed-btn"
          onClick={() => onDropFood(viewZone, 0.35 + Math.random() * 0.3, 0.16)}
        >
          <Utensils size={14} />
          <span>Feed</span>
        </button>

        {isMainTank && s.fish.some((f) => f.zone === 'iso') && (
          <button
            type="button"
            className="feed-btn iso"
            onClick={() => onDropFood('iso', 0.5, 0.18)}
          >
            <Heart size={13} />
            <span>Feed Iso</span>
          </button>
        )}
      </div>

      {viewZone === 'sell' && tankCount === 0 && (
        <div className="empty-sell-hint">
          <strong>Your Retail Sell Tank is empty!</strong>
          <span>Tap any adult fish in Tank 1 and click &ldquo;Sell&rdquo; to stock your shop.</span>
        </div>
      )}
    </div>
  );
};
