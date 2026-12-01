import * as THREE from 'three';
import type { Artwork } from '../types';

function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function makeWallTexture(): THREE.CanvasTexture {
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#1f1c2a';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = `rgba(${i % 2 ? '20,14,34' : '90,70,130'},${Math.random() * 0.1})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      ctx.strokeStyle = 'rgba(167,139,250,0.10)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 32; y < h; y += 64) {
        ctx.beginPath();
        ctx.arc(32 + (y % 128), y, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    [14, 1],
  );
}

export function makeCarpetTexture(): THREE.CanvasTexture {
  return canvasTexture(
    128,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#2a1a2e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b99a65';
      ctx.lineWidth = 5;
      ctx.strokeRect(6, -4, w - 12, h + 8);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(14, -4, w - 28, h + 8);
      ctx.strokeStyle = 'rgba(185,154,101,0.7)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w / 2, 20);
      ctx.lineTo(w / 2 + 30, h / 2);
      ctx.lineTo(w / 2, h - 20);
      ctx.lineTo(w / 2 - 30, h / 2);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 9, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 1500; i++) {
        ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.15})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
      }
    },
    [1, 60],
  );
}

export function makeFloorTexture(): THREE.CanvasTexture {
  return canvasTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#17121f';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(185,154,101,0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, h);
    },
    [6, 60],
  );
}

/** Draws a small status candle: lit, guttering, snuffed, or a diamond for display-only works. */
function drawCandle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: Artwork['availability'],
): void {
  ctx.save();
  ctx.translate(x, y);
  if (state === 'display') {
    ctx.strokeStyle = '#2a1f10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(14, 0);
    ctx.lineTo(0, 22);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.fillStyle = '#f1ead9';
  ctx.fillRect(-9, 0, 18, 40);
  ctx.strokeStyle = '#2a1f10';
  ctx.lineWidth = 2;
  ctx.strokeRect(-9, 0, 18, 40);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -7);
  ctx.stroke();
  if (state === 'available') {
    ctx.fillStyle = '#e8892b';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.bezierCurveTo(10, -22, 11, -12, 0, -6);
    ctx.bezierCurveTo(-11, -12, -10, -22, 0, -34);
    ctx.fill();
    ctx.fillStyle = '#fff2c4';
    ctx.beginPath();
    ctx.ellipse(0, -14, 3.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (state === 'reserved') {
    ctx.fillStyle = '#b8731c';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(6, -13, 6, -9, 0, -6);
    ctx.bezierCurveTo(-6, -9, -6, -13, 0, -20);
    ctx.fill();
    ctx.strokeStyle = '#4a4338';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.quadraticCurveTo(14, -24, 8, -32);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#4a4338';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(-9, -16, 9, -24, 0, -34);
    ctx.stroke();
  }
  ctx.restore();
}

export function makePlaqueTexture(a: Artwork, wingName: string): THREE.CanvasTexture {
  return canvasTexture(512, 150, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c9ab76');
    g.addColorStop(1, '#8c7245');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2a1f10';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    drawCandle(ctx, 46, 82, a.availability);
    ctx.fillStyle = '#1d1408';
    ctx.textAlign = 'center';
    const cx = w / 2 + 24;
    ctx.font = '500 19px Inter, system-ui, sans-serif';
    ctx.fillText(`${a.accession}  \u00b7  ${wingName.toUpperCase()}`, cx, 42, w - 110);
    ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(a.title, cx, 90, w - 110);
    ctx.font = 'italic 400 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${a.artist}, ${a.year}`, cx, 126, w - 110);
  });
}

export function makeDoorSignTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#101014';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#B99A65';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#E9E3D8';
    ctx.textAlign = 'center';
    ctx.font = '500 48px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("THE ARTISTS' ENTRANCE", w / 2, 78, w - 40);
    ctx.fillStyle = '#B99A65';
    ctx.font = '500 22px Inter, system-ui, sans-serif';
    ctx.fillText('EXHIBIT YOUR WORK', w / 2, 122);
  });
}
