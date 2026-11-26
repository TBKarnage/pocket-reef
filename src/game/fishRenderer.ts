import { getAgeScale } from './genetics';
import { getFin, getMagicFishForCombo, getSpecies } from './geneticsData';
import type {
  BodyShapeKey,
  Customer,
  DecorationId,
  EggEntity,
  FinStyleKey,
  Fish,
  FoodParticle,
} from './types';

function drawFinLayer(
  ctx: CanvasRenderingContext2D,
  finKey: FinStyleKey,
  finColor: string,
  patternColor: string,
  tailWiggle: number,
  t: number,
): void {
  const isRainbow = finKey === 'rainbow' || finKey === 'imperial';
  const fillStyle = isRainbow
    ? (() => {
        const grad = ctx.createLinearGradient(-44, -22, 16, 22);
        const shift = (t * 40) % 360;
        grad.addColorStop(0, `hsl(${shift}, 90%, 62%)`);
        grad.addColorStop(0.5, `hsl(${(shift + 110) % 360}, 90%, 60%)`);
        grad.addColorStop(1, `hsl(${(shift + 220) % 360}, 90%, 64%)`);
        return grad;
      })()
    : finColor;

  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = 'rgba(7, 36, 56, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  // Tail fin
  ctx.save();
  ctx.translate(-22, 0);
  ctx.rotate(tailWiggle * 0.22);
  ctx.beginPath();
  if (finKey === 'twin' || finKey === 'flag' || finKey === 'ribbon') {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-18, -22, -26, -15);
    ctx.quadraticCurveTo(-12, -3, -10, 0);
    ctx.quadraticCurveTo(-12, 3, -26, 15);
    ctx.quadraticCurveTo(-18, 22, 0, 0);
  } else if (finKey === 'fan' || finKey === 'silky' || finKey === 'plumetail' || finKey === 'imperial') {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-14, -24, -28, -20, -24, 0);
    ctx.bezierCurveTo(-28, 20, -14, 24, 0, 0);
  } else if (finKey === 'razor' || finKey === 'diamond' || finKey === 'crimson') {
    ctx.moveTo(0, 0);
    ctx.lineTo(-24, -18);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-24, 18);
    ctx.closePath();
  } else {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-16, -16, -20, -10);
    ctx.quadraticCurveTo(-15, 0, -20, 10);
    ctx.quadraticCurveTo(-16, 16, 0, 0);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Dorsal (top) fin
  ctx.beginPath();
  if (finKey === 'sailfin' || finKey === 'crown' || finKey === 'imperial') {
    ctx.moveTo(-14, -12);
    ctx.lineTo(-8, -30);
    ctx.lineTo(0, -22);
    ctx.lineTo(8, -29);
    ctx.lineTo(14, -12);
    ctx.closePath();
  } else if (finKey === 'razor' || finKey === 'crimson' || finKey === 'diamond') {
    ctx.moveTo(-14, -11);
    ctx.lineTo(-4, -26);
    ctx.lineTo(12, -12);
    ctx.closePath();
  } else if (finKey === 'ribbon' || finKey === 'silky' || finKey === 'plumetail') {
    ctx.moveTo(-16, -10);
    ctx.bezierCurveTo(-10, -28, 6, -26, 14, -11);
    ctx.closePath();
  } else {
    ctx.moveTo(-12, -12);
    ctx.quadraticCurveTo(0, -24, 12, -12);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // Ventral (bottom) fin
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.quadraticCurveTo(-2, 23, 8, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fin pattern accents (stripes, spots, sparkles)
  ctx.fillStyle = patternColor;
  if (finKey === 'spot' || finKey === 'speckled') {
    ctx.beginPath();
    ctx.arc(-30, -4, 2.2, 0, Math.PI * 2);
    ctx.arc(-34, 4, 2, 0, Math.PI * 2);
    ctx.arc(0, -17, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (finKey === 'diamond' || finKey === 'golden') {
    ctx.beginPath();
    ctx.arc(-28, 0, 2.6, 0, Math.PI * 2);
    ctx.arc(0, -18, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function traceBodyPath(ctx: CanvasRenderingContext2D, shape: BodyShapeKey): void {
  ctx.beginPath();
  switch (shape) {
    case 'round':
    case 'sunfish':
    case 'fathead':
      ctx.ellipse(0, 0, 23, 18, 0, 0, Math.PI * 2);
      break;
    case 'slender':
    case 'stick':
    case 'pike':
      ctx.ellipse(0, 0, 29, 9.5, 0, 0, Math.PI * 2);
      break;
    case 'arrow':
    case 'quicksilver':
    case 'flash':
      ctx.moveTo(28, 0);
      ctx.quadraticCurveTo(8, -13, -24, -6);
      ctx.lineTo(-26, 0);
      ctx.lineTo(-24, 6);
      ctx.quadraticCurveTo(8, 13, 28, 0);
      ctx.closePath();
      break;
    case 'angel':
    case 'leaf':
    case 'manta':
      ctx.moveTo(24, 0);
      ctx.quadraticCurveTo(2, -22, -22, -7);
      ctx.lineTo(-24, 0);
      ctx.lineTo(-22, 7);
      ctx.quadraticCurveTo(2, 22, 24, 0);
      ctx.closePath();
      break;
    case 'shark':
      ctx.moveTo(28, 1);
      ctx.quadraticCurveTo(10, -13, -24, -8);
      ctx.lineTo(-26, 0);
      ctx.lineTo(-24, 8);
      ctx.quadraticCurveTo(10, 12, 28, 1);
      ctx.closePath();
      break;
    case 'comet':
    case 'fabled':
      ctx.moveTo(27, 0);
      ctx.bezierCurveTo(12, -17, -14, -15, -26, 0);
      ctx.bezierCurveTo(-14, 15, 12, 17, 27, 0);
      ctx.closePath();
      break;
    case 'catfish':
    case 'snooper':
      ctx.ellipse(2, 1, 25, 13.5, 0, 0, Math.PI * 2);
      break;
    default:
      ctx.ellipse(0, 0, 25, 14.5, 0, 0, Math.PI * 2);
      break;
  }
}

export function drawFishSprite(
  ctx: CanvasRenderingContext2D,
  fish: Pick<
    Fish,
    'visibleFin' | 'visibleSpecies' | 'age' | 'vx' | 'swimPhase' | 'disease' | 'pregnant' | 'dead'
  >,
  x: number,
  y: number,
  baseScale: number,
  t: number,
  selected = false,
): void {
  const sp = getSpecies(fish.visibleSpecies);
  const fin = getFin(fish.visibleFin);
  const magic = getMagicFishForCombo(fish.visibleFin, fish.visibleSpecies);
  const ageScale = getAgeScale(fish.age);
  const scale = baseScale * ageScale;
  const facingLeft = fish.vx < -0.002;
  const tailWiggle = Math.sin(fish.swimPhase);

  ctx.save();
  ctx.translate(x, y);

  // Magic aura glow
  if (magic && !fish.dead) {
    const pulse = 0.55 + Math.sin(t * 4) * 0.2;
    const aura = ctx.createRadialGradient(0, 0, 4 * scale, 0, 0, 40 * scale);
    aura.addColorStop(0, `${magic.auraColor}88`);
    aura.addColorStop(1, `${magic.auraColor}00`);
    ctx.fillStyle = aura;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(0, 0, 40 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Selection ring
  if (selected) {
    ctx.save();
    ctx.strokeStyle = '#fff176';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 34 * scale, 24 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.scale(facingLeft ? -scale : scale, fish.dead ? -scale : scale);

  // 1. Composite Fin Layer
  drawFinLayer(ctx, fin.key, fin.finColor, fin.patternColor, tailWiggle, t);

  // 2. Composite Body Layer
  const bodyGrad = ctx.createLinearGradient(-22, -14, 22, 16);
  bodyGrad.addColorStop(0, sp.primaryColor);
  bodyGrad.addColorStop(0.65, sp.secondaryColor);
  bodyGrad.addColorStop(1, sp.primaryColor);

  traceBodyPath(ctx, sp.key);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clip inside body for patterns & belly highlight
  ctx.save();
  traceBodyPath(ctx, sp.key);
  ctx.clip();

  // Belly shimmer
  ctx.fillStyle = sp.accentColor;
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  ctx.ellipse(2, 10, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Fin-driven body markings
  if (fin.key === 'striped' || fin.key === 'tiger' || fin.key === 'wasp') {
    ctx.strokeStyle = fin.patternColor;
    ctx.lineWidth = fin.key === 'wasp' ? 3.5 : 2.6;
    ctx.globalAlpha = 0.65;
    for (let sx = -10; sx <= 8; sx += 7) {
      ctx.beginPath();
      ctx.moveTo(sx, -16);
      ctx.quadraticCurveTo(sx - 3, 0, sx, 16);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (fin.key === 'spot' || fin.key === 'speckled' || fin.key === 'diamond') {
    ctx.fillStyle = fin.patternColor;
    ctx.globalAlpha = 0.72;
    const spots = [
      [-10, -4, 2.5],
      [-2, 3, 2.2],
      [6, -5, 2.4],
      [-6, 5, 1.9],
      [3, 4, 2.1],
    ];
    for (const [sx, sy, r] of spots) {
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (fin.key === 'golden' || fin.key === 'rainbow' || fin.key === 'imperial') {
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, -6, 18, 4.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pregnancy rosy glow on belly
  if (fish.pregnant && !fish.dead) {
    ctx.fillStyle = 'rgba(255, 128, 171, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-2, 8, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Body outline
  traceBodyPath(ctx, sp.key);
  ctx.strokeStyle = 'rgba(7, 36, 56, 0.78)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Catfish whiskers
  if (sp.key === 'catfish') {
    ctx.strokeStyle = sp.secondaryColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(22, 3);
    ctx.quadraticCurveTo(30, 8, 34, 12);
    ctx.moveTo(22, 1);
    ctx.quadraticCurveTo(30, 3, 35, 5);
    ctx.stroke();
  }

  // Pectoral side fin
  ctx.save();
  ctx.translate(4, 5);
  ctx.rotate(Math.sin(fish.swimPhase * 1.1) * 0.28);
  ctx.fillStyle = fin.finColor;
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.ellipse(-4, 2, 7, 3.8, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Eye
  const eyeX = sp.key === 'slender' || sp.key === 'stick' ? 18 : 14;
  const eyeY = -3;
  if (fish.dead) {
    ctx.strokeStyle = '#102a3d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(eyeX - 3, eyeY - 3);
    ctx.lineTo(eyeX + 3, eyeY + 3);
    ctx.moveTo(eyeX + 3, eyeY - 3);
    ctx.lineTo(eyeX - 3, eyeY + 3);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#072235';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#072235';
    ctx.beginPath();
    ctx.arc(eyeX + 1.2, eyeY, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + 1.9, eyeY - 1, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Disease visual overlays
  if (!fish.dead && fish.disease === 'ich') {
    ctx.fillStyle = '#ffffff';
    const dots = [
      [-12, -2],
      [-5, -7],
      [2, 3],
      [9, -6],
      [-4, 6],
    ];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(dx, dy, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (!fish.dead && fish.disease === 'fungal') {
    ctx.fillStyle = 'rgba(220, 237, 200, 0.78)';
    ctx.beginPath();
    ctx.arc(-6, -3, 6.2, 0, Math.PI * 2);
    ctx.arc(3, 4, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawAquariumBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  waterQuality: number,
  decorations: DecorationId[],
  aerationLevel: number,
  heaterLevel: number,
  isSellTank: boolean,
  t: number,
): void {
  // Water gradient shifts slightly murkier green if waterQuality < 55
  const murk = Math.max(0, (70 - waterQuality) / 70);
  const topColor = isSellTank ? '#23a6be' : '#1b99be';
  const midColor = murk > 0.2 ? '#1e6e68' : isSellTank ? '#126b8c' : '#0f5d84';
  const botColor = murk > 0.25 ? '#16463f' : '#072b45';

  const waterGrad = ctx.createLinearGradient(0, 0, 0, h);
  waterGrad.addColorStop(0, topColor);
  waterGrad.addColorStop(0.55, midColor);
  waterGrad.addColorStop(1, botColor);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle caustic light shafts from top (stronger with Heater/Light upgrades)
  const rayAlpha = 0.06 + heaterLevel * 0.03;
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const rx = (w * (0.14 + i * 0.2)) + Math.sin(t * 0.6 + i) * 18;
    const rw = w * 0.09;
    const rayGrad = ctx.createLinearGradient(rx, 0, rx + 24, h * 0.85);
    rayGrad.addColorStop(0, `rgba(215, 250, 255, ${rayAlpha * 1.9})`);
    rayGrad.addColorStop(1, 'rgba(215, 250, 255, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(rx - rw * 0.4, 0);
    ctx.lineTo(rx + rw * 0.5, 0);
    ctx.lineTo(rx + rw * 1.25, h * 0.88);
    ctx.lineTo(rx - rw * 0.2, h * 0.88);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Water surface ripples
  ctx.save();
  ctx.strokeStyle = 'rgba(220, 250, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 18) {
    const y = 14 + Math.sin(x * 0.025 + t * 2.1) * 2.4;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // Gravel substrate at bottom
  const bedY = h * 0.86;
  const sandGrad = ctx.createLinearGradient(0, bedY, 0, h);
  sandGrad.addColorStop(0, isSellTank ? '#d2b482' : '#c6a26d');
  sandGrad.addColorStop(1, '#7c5d37');
  ctx.fillStyle = sandGrad;
  ctx.beginPath();
  ctx.moveTo(0, bedY + 6);
  ctx.quadraticCurveTo(w * 0.25, bedY - 7, w * 0.5, bedY + 3);
  ctx.quadraticCurveTo(w * 0.78, bedY + 12, w, bedY - 2);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Pebbles along sand
  ctx.fillStyle = 'rgba(65, 45, 24, 0.28)';
  for (let i = 0; i < 18; i++) {
    const px = ((i * 73) % 100) / 100 * w;
    const py = bedY + 8 + ((i * 29) % 100) / 100 * (h - bedY - 12);
    ctx.beginPath();
    ctx.ellipse(px, py, 5 + (i % 4), 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Decorations rendered inside the tank
  if (decorations.includes('kelp')) {
    drawKelp(ctx, w * 0.1, bedY + 4, h * 0.38, t);
    drawKelp(ctx, w * 0.15, bedY + 6, h * 0.3, t + 1.4);
    drawKelp(ctx, w * 0.88, bedY + 4, h * 0.34, t + 2.2);
  }

  if (decorations.includes('coral')) {
    ctx.save();
    ctx.fillStyle = '#e57373';
    ctx.strokeStyle = '#8e2438';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.32, bedY + 6, Math.min(48, w * 0.08), Math.PI, 0);
    ctx.lineTo(w * 0.32 + Math.min(30, w * 0.05), bedY + 6);
    ctx.arc(w * 0.32, bedY + 6, Math.min(26, w * 0.045), 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (decorations.includes('castle')) {
    const cx = w * 0.56;
    const cw = Math.min(72, w * 0.12);
    const ch = Math.min(82, h * 0.24);
    ctx.save();
    ctx.fillStyle = '#8d99ae';
    ctx.strokeStyle = '#3c4858';
    ctx.lineWidth = 1.8;
    ctx.fillRect(cx - cw * 0.5, bedY - ch + 8, cw, ch);
    ctx.strokeRect(cx - cw * 0.5, bedY - ch + 8, cw, ch);
    // Battlements
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(cx - cw * 0.5 + i * (cw * 0.38), bedY - ch - 4, cw * 0.24, 12);
    }
    // Archway door
    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.arc(cx, bedY + 6, cw * 0.18, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  if (decorations.includes('chest')) {
    const tx = w * 0.74;
    const ty = bedY + 4;
    ctx.save();
    ctx.fillStyle = '#8d5524';
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 2;
    ctx.fillRect(tx - 20, ty - 22, 40, 22);
    ctx.strokeRect(tx - 20, ty - 22, 40, 22);
    // Gold trim
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(tx - 20, ty - 14, 40, 4);
    ctx.fillRect(tx - 4, ty - 16, 8, 8);
    ctx.restore();
  }

  if (decorations.includes('anemone')) {
    const ax = w * 0.22;
    const ay = bedY + 4;
    ctx.save();
    for (let i = -3; i <= 3; i++) {
      const sway = Math.sin(t * 2.5 + i) * 5;
      ctx.strokeStyle = i % 2 === 0 ? '#f48fb1' : '#ce93d8';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax + i * 3, ay);
      ctx.quadraticCurveTo(ax + i * 6 + sway, ay - 18, ax + i * 7 + sway, ay - 30);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ambient rising bubbles (more with Aeration upgrades)
  const bubbleStreams = 1 + aerationLevel * 2;
  ctx.save();
  for (let s = 0; s < bubbleStreams; s++) {
    const baseX = s === 0 ? w * 0.92 : w * (0.1 + ((s * 0.23) % 0.8));
    for (let b = 0; b < 5; b++) {
      const progress = ((t * (0.14 + s * 0.02) + b * 0.21) % 1);
      const by = bedY - progress * (bedY - 18);
      const bx = baseX + Math.sin(t * 3 + b + s) * 6;
      const r = 2 + (b % 3) * 1.4;
      ctx.strokeStyle = 'rgba(225, 252, 255, 0.55)';
      ctx.fillStyle = 'rgba(225, 252, 255, 0.2)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawKelp(ctx: CanvasRenderingContext2D, x: number, baseY: number, height: number, t: number): void {
  ctx.save();
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  const segs = 5;
  for (let i = 1; i <= segs; i++) {
    const frac = i / segs;
    const sway = Math.sin(t * 1.7 + i * 0.9) * (6 * frac);
    ctx.lineTo(x + sway, baseY - height * frac);
  }
  ctx.stroke();

  ctx.fillStyle = '#43a047';
  for (let i = 1; i < segs; i++) {
    const frac = i / segs;
    const sway = Math.sin(t * 1.7 + i * 0.9) * (6 * frac);
    const ly = baseY - height * frac;
    ctx.beginPath();
    ctx.ellipse(x + sway + (i % 2 === 0 ? 8 : -8), ly, 9, 4, i % 2 === 0 ? -0.4 : 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFoodParticles(
  ctx: CanvasRenderingContext2D,
  foods: FoodParticle[],
  zone: FoodParticle['zone'],
  w: number,
  h: number,
  t: number,
): void {
  for (const food of foods) {
    if (food.zone !== zone) continue;
    const fx = food.x * w;
    const fy = food.y * h;
    ctx.save();
    if (food.foodType === 'basic') {
      ctx.fillStyle = '#d7a86e';
      ctx.strokeStyle = '#6d4c41';
    } else if (food.foodType === 'nutritious') {
      ctx.fillStyle = '#81c784';
      ctx.strokeStyle = '#1b5e20';
    } else {
      ctx.fillStyle = '#fff176';
      ctx.strokeStyle = '#ff8f00';
      ctx.shadowColor = '#ffd54f';
      ctx.shadowBlur = 8;
    }
    ctx.lineWidth = 1.2;
    ctx.translate(fx, fy);
    ctx.rotate(Math.sin(t * 4 + food.wobblePhase) * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.8, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawEggs(
  ctx: CanvasRenderingContext2D,
  eggs: EggEntity[],
  zone: EggEntity['zone'],
  w: number,
  h: number,
  t: number,
): void {
  for (const egg of eggs) {
    if (egg.zone !== zone) continue;
    const ex = egg.x * w;
    const ey = egg.y * h;
    const pulse = 1 + Math.sin(t * 5) * 0.08;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(pulse, pulse);
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = 'rgba(255, 241, 168, 0.9)';
      ctx.strokeStyle = '#f9a825';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(i * 6, i === 0 ? -3 : 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawStorefrontCustomers(
  ctx: CanvasRenderingContext2D,
  customers: Customer[],
  w: number,
  h: number,
): void {
  for (const cust of customers) {
    const cx = cust.x * w;
    const cy = h * 0.25;
    ctx.save();
    ctx.globalAlpha = 0.88;

    // Silhouette behind glass
    ctx.fillStyle = cust.shirtColor;
    ctx.beginPath();
    ctx.roundRect(cx - 18, cy + 8, 36, 36, [12, 12, 4, 4]);
    ctx.fill();

    // Head
    ctx.fillStyle = cust.skinColor;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hair cap
    ctx.fillStyle = cust.hairColor;
    ctx.beginPath();
    ctx.arc(cx, cy - 7, 13.2, Math.PI, 0);
    ctx.fill();

    // Friendly eyes looking at tank
    ctx.fillStyle = '#1c2b36';
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 3, 1.7, 0, Math.PI * 2);
    ctx.arc(cx + 4.5, cy - 3, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;

    // Thought / speech bubble
    if (cust.bubbleText) {
      ctx.font = '600 11px system-ui, -apple-system, sans-serif';
      const padX = 8;
      const tw = ctx.measureText(cust.bubbleText).width + padX * 2;
      const bx = Math.max(8, Math.min(w - tw - 8, cx - tw / 2));
      const by = Math.max(8, cy - 44);

      ctx.fillStyle =
        cust.reaction === 'bought'
          ? '#fff9c4'
          : cust.reaction === 'too_expensive'
            ? '#ffebee'
            : '#ffffff';
      ctx.strokeStyle = '#0d4f73';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 22, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0a2538';
      ctx.textBaseline = 'middle';
      ctx.fillText(cust.bubbleText, bx + padX, by + 11.5);
    }

    ctx.restore();
  }
}
