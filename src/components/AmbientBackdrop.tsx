import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
  vRot: number;
  kind: 'heart' | 'petal' | 'star' | 'sparkle';
  color: string;
  life?: number;
  maxLife?: number;
}

interface AmbientBackdropProps {
  burstKey: number;
  intensivePetals?: boolean;
}

const COLORS = {
  hearts: ['#f48fb1', '#f8bbd0', '#e0a899', '#ff9ebb'],
  petals: ['#f48fb1', '#ec7099', '#fbcfe8', '#d4819a'],
  stars: ['#fff8f2', '#e6ddf5', '#f5d0c5'],
};

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.55;
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.15, s * 0.75, 0, s * 1.35);
  ctx.bezierCurveTo(s * 1.15, s * 0.75, s, -s * 0.4, 0, s * 0.35);
  ctx.fill();
  ctx.restore();
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.65, size * 0.38, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = alpha * 0.45;
  ctx.fillRect(-size * 0.7, -0.5, size * 1.4, 1);
  ctx.fillRect(-0.5, -size * 0.7, 1, size * 1.4);
  ctx.restore();
}

export function AmbientBackdrop({ burstKey, intensivePetals = false }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstParticlesRef = useRef<Particle[]>([]);
  const intensiveRef = useRef(intensivePetals);

  useEffect(() => {
    intensiveRef.current = intensivePetals;
  }, [intensivePetals]);

  useEffect(() => {
    if (burstKey === 0) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.52;

    for (let i = 0; i < 48; i++) {
      const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.25;
      const speed = 2.2 + Math.random() * 5.2;
      const isHeart = i % 3 !== 0;
      burstParticlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.6,
        size: 7 + Math.random() * 10,
        alpha: 0.95,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08,
        kind: isHeart ? 'heart' : 'petal',
        color: isHeart
          ? COLORS.hearts[i % COLORS.hearts.length]
          : COLORS.petals[i % COLORS.petals.length],
        life: 0,
        maxLife: 110 + Math.random() * 50,
      });
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(48, Math.max(24, Math.floor(width / 34)));
    const ambient: Particle[] = Array.from({ length: count }, (_, idx) => {
      const mod = idx % 4;
      const kind: Particle['kind'] =
        mod === 0 ? 'heart' : mod === 1 ? 'petal' : mod === 2 ? 'star' : 'sparkle';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: kind === 'petal' ? 0.45 + Math.random() * 0.55 : -(0.22 + Math.random() * 0.45),
        size: kind === 'star' || kind === 'sparkle' ? 3 + Math.random() * 4 : 6 + Math.random() * 7,
        alpha: 0.22 + Math.random() * 0.45,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.015,
        kind,
        color:
          kind === 'heart'
            ? COLORS.hearts[idx % COLORS.hearts.length]
            : kind === 'petal'
              ? COLORS.petals[idx % COLORS.petals.length]
              : COLORS.stars[idx % COLORS.stars.length],
      };
    });

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (const p of ambient) {
        p.x += p.vx + Math.sin(tick * 0.012 + p.y * 0.01) * 0.25;
        p.y += p.vy * (intensiveRef.current && p.kind === 'petal' ? 1.55 : 1);
        p.rotation += p.vRot;

        if (p.vy < 0 && p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        } else if (p.vy > 0 && p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const twinkle =
          p.kind === 'star' || p.kind === 'sparkle'
            ? p.alpha * (0.55 + 0.45 * Math.sin(tick * 0.04 + p.x))
            : p.alpha;

        if (p.kind === 'heart') {
          drawHeart(ctx, p.x, p.y, p.size, p.rotation, p.color, twinkle);
        } else if (p.kind === 'petal') {
          drawPetal(ctx, p.x, p.y, p.size, p.rotation, p.color, twinkle);
        } else {
          drawStar(ctx, p.x, p.y, p.size, p.color, twinkle);
        }
      }

      // Render burst particles
      const remaining: Particle[] = [];
      for (const bp of burstParticlesRef.current) {
        bp.life = (bp.life ?? 0) + 1;
        const max = bp.maxLife ?? 120;
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.vy += 0.045;
        bp.vx *= 0.985;
        bp.rotation += bp.vRot;
        const progress = bp.life / max;
        const alpha = Math.max(0, 1 - progress);

        if (bp.kind === 'heart') {
          drawHeart(ctx, bp.x, bp.y, bp.size, bp.rotation, bp.color, alpha);
        } else {
          drawPetal(ctx, bp.x, bp.y, bp.size, bp.rotation, bp.color, alpha);
        }

        if (bp.life < max) {
          remaining.push(bp);
        }
      }
      burstParticlesRef.current = remaining;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
