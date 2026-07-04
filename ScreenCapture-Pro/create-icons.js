// Run with: node create-icons.js
// Generates icon16.png, icon48.png, icon128.png from a canvas drawing

const fs = require('fs');
const { createCanvas } = require('canvas');

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background rounded rect
  const r = size * 0.18;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#4F46E5');
  grad.addColorStop(1, '#7C3AED');
  ctx.fillStyle = grad;
  ctx.fill();

  // Camera body
  const cx = size * 0.5, cy = size * 0.48;
  const bw = size * 0.44, bh = size * 0.32;
  const br = size * 0.04;

  ctx.beginPath();
  ctx.moveTo(cx - bw/2 + br, cy - bh/2);
  ctx.lineTo(cx + bw/2 - br, cy - bh/2);
  ctx.quadraticCurveTo(cx + bw/2, cy - bh/2, cx + bw/2, cy - bh/2 + br);
  ctx.lineTo(cx + bw/2, cy + bh/2 - br);
  ctx.quadraticCurveTo(cx + bw/2, cy + bh/2, cx + bw/2 - br, cy + bh/2);
  ctx.lineTo(cx - bw/2 + br, cy + bh/2);
  ctx.quadraticCurveTo(cx - bw/2, cy + bh/2, cx - bw/2, cy + bh/2 - br);
  ctx.lineTo(cx - bw/2, cy - bh/2 + br);
  ctx.quadraticCurveTo(cx - bw/2, cy - bh/2, cx - bw/2 + br, cy - bh/2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();

  // Lens
  const lr = size * 0.12;
  ctx.beginPath();
  ctx.arc(cx, cy, lr, 0, Math.PI * 2);
  ctx.fillStyle = '#4F46E5';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, lr * 0.65, 0, Math.PI * 2);
  ctx.fillStyle = '#7C3AED';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - lr * 0.2, cy - lr * 0.2, lr * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fill();

  // Flash unit
  const fw = size * 0.16, fh = size * 0.05;
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(cx - fw/2, cy - bh/2 - fh - size * 0.03, fw, fh);

  return canvas;
}

[16, 48, 128].forEach(size => {
  const canvas = drawIcon(size);
  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(`icons/icon${size}.png`, buf);
  console.log(`Created icon${size}.png`);
});
