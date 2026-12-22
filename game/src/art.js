// Shared procedural Canvas 2D rendering primitives, textures, lighting,
// mechanical gears, clock dials, and detailed vector item icons for
// The Clockmaker's Last Hour.

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawDamaskWall(ctx, x, y, w, h, baseTop, baseBot, patternColor) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, baseTop);
  grad.addColorStop(1, baseBot);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Subtle vertical Victorian wallpaper stripes
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let sx = x; sx < x + w; sx += 36) {
    ctx.fillRect(sx, y, 16, h);
  }

  // Subtle diamond damask motifs
  ctx.strokeStyle = patternColor;
  ctx.lineWidth = 1;
  const stepX = 72;
  const stepY = 72;
  for (let gy = y - stepY; gy < y + h + stepY; gy += stepY) {
    for (let gx = x - stepX; gx < x + w + stepX; gx += stepX) {
      const offset = Math.floor((gy - y) / stepY) % 2 === 0 ? 0 : stepX / 2;
      const cx = gx + offset;
      const cy = gy;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18);
      ctx.quadraticCurveTo(cx + 12, cy - 6, cx + 14, cy);
      ctx.quadraticCurveTo(cx + 12, cy + 6, cx, cy + 18);
      ctx.quadraticCurveTo(cx - 12, cy + 6, cx - 14, cy);
      ctx.quadraticCurveTo(cx - 12, cy - 6, cx, cy - 18);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawWainscoting(ctx, x, y, w, h, panelCount = 6) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#3e2517');
  grad.addColorStop(0.12, '#2d1a0f');
  grad.addColorStop(1, '#1b0f08');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Top chair rail molding
  const rail = ctx.createLinearGradient(x, y, x, y + 14);
  rail.addColorStop(0, '#6a4429');
  rail.addColorStop(0.5, '#472a18');
  rail.addColorStop(1, '#1c0f08');
  ctx.fillStyle = rail;
  ctx.fillRect(x, y, w, 14);

  // Recessed wood panels
  const padX = 24;
  const gap = 18;
  const panelW = (w - padX * 2 - gap * (panelCount - 1)) / panelCount;
  const panelY = y + 24;
  const panelH = h - 38;
  for (let i = 0; i < panelCount; i++) {
    const px = x + padX + i * (panelW + gap);
    ctx.fillStyle = '#23130b';
    ctx.fillRect(px, panelY, panelW, panelH);
    ctx.strokeStyle = '#53331e';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 2, panelY + 2, panelW - 4, panelH - 4);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 8, panelY + 8, panelW - 16, panelH - 16);
  }
}

export function drawWoodFloor(ctx, x, y, w, h) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#2a180d');
  grad.addColorStop(0.45, '#3b2213');
  grad.addColorStop(1, '#1e1008');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Perspective floorboard seams
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const horizonX = x + w / 2;
  const horizonY = y - 240;
  ctx.strokeStyle = 'rgba(12, 6, 3, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = -10; i <= 10; i++) {
    const bx = horizonX + i * 95;
    ctx.beginPath();
    ctx.moveTo(horizonX + i * 42, y);
    ctx.lineTo(bx, y + h);
    ctx.stroke();
  }

  // Horizontal plank joins & subtle woodgrain highlights
  for (let row = 0; row < 5; row++) {
    const ry = y + 18 + row * (h / 5);
    ctx.strokeStyle = 'rgba(255, 200, 140, 0.05)';
    ctx.beginPath();
    ctx.moveTo(x, ry);
    ctx.lineTo(x + w, ry);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWoodPanel(ctx, x, y, w, h, tone = 'walnut') {
  const palettes = {
    walnut: ['#5a3721', '#422515', '#2a160c'],
    mahogany: ['#5c281c', '#3f1912', '#260d09'],
    oak: ['#6f4b2b', '#52341b', '#362110'],
    rosewood: ['#542124', '#381316', '#210a0c'],
  };
  const pal = palettes[tone] ?? palettes.walnut;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, pal[0]);
  grad.addColorStop(0.55, pal[1]);
  grad.addColorStop(1, pal[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Subtle horizontal woodgrain lines
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 215, 165, 0.06)';
  ctx.lineWidth = 1;
  for (let gy = y + 5; gy < y + h; gy += 7) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.bezierCurveTo(
      x + w * 0.3,
      gy + Math.sin(gy * 0.2) * 2.2,
      x + w * 0.7,
      gy - Math.cos(gy * 0.17) * 2.2,
      x + w,
      gy,
    );
    ctx.stroke();
  }
  ctx.restore();

  // Top edge specular & bottom shadow
  ctx.fillStyle = 'rgba(255, 224, 180, 0.14)';
  ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(x, y + h - 2, w, 2);
}

export function drawBrassFrame(ctx, x, y, w, h, thickness = 6, radius = 6) {
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#f3d485');
  grad.addColorStop(0.28, '#c5933b');
  grad.addColorStop(0.55, '#8b601f');
  grad.addColorStop(0.82, '#e6c26e');
  grad.addColorStop(1, '#704914');

  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.strokeStyle = grad;
  ctx.lineWidth = thickness;
  ctx.stroke();

  roundRectPath(ctx, x + thickness * 0.5, y + thickness * 0.5, w - thickness, h - thickness, Math.max(2, radius - 2));
  ctx.strokeStyle = 'rgba(255, 244, 200, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawBrassRivet(ctx, cx, cy, r = 4) {
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#fff2c2');
  g.addColorStop(0.5, '#c48f36');
  g.addColorStop(1, '#4c300c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBrassScrew(ctx, cx, cy, r = 10, angle = 0.4, removed = false) {
  if (removed) {
    // Empty threaded hole
    ctx.fillStyle = '#140c06';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(218, 173, 88, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.15, 0, 0, r);
  g.addColorStop(0, '#fff0b8');
  g.addColorStop(0.55, '#c89438');
  g.addColorStop(1, '#5d3c11');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3d2409';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Slotted groove
  ctx.rotate(angle);
  ctx.fillStyle = '#2d1906';
  ctx.fillRect(-r * 0.78, -r * 0.16, r * 1.56, r * 0.32);
  ctx.fillStyle = 'rgba(255, 240, 190, 0.35)';
  ctx.fillRect(-r * 0.75, r * 0.16, r * 1.5, 1.2);
  ctx.restore();
}

export function drawGear(ctx, cx, cy, outerR, teeth = 12, rotation = 0, colorMode = 'brass') {
  const innerR = outerR * 0.78;
  const rootR = outerR * 0.66;
  const hubR = outerR * 0.28;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  const grad = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
  if (colorMode === 'brass') {
    grad.addColorStop(0, '#f8dc8c');
    grad.addColorStop(0.45, '#c89236');
    grad.addColorStop(0.75, '#8c5d19');
    grad.addColorStop(1, '#e7c165');
  } else if (colorMode === 'steel') {
    grad.addColorStop(0, '#cfd8e3');
    grad.addColorStop(0.5, '#7c8999');
    grad.addColorStop(1, '#444e59');
  } else {
    grad.addColorStop(0, '#d89b6a');
    grad.addColorStop(0.5, '#9d5b34');
    grad.addColorStop(1, '#5c3018');
  }

  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.67;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    } else {
      ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    }
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 18, 5, 0.65)';
  ctx.lineWidth = Math.max(1, outerR * 0.04);
  ctx.stroke();

  // Inner cutout ring with 4 spokes
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(20, 12, 6, 0.62)';
  const spokes = 4;
  const spokeStep = (Math.PI * 2) / spokes;
  for (let s = 0; s < spokes; s++) {
    const sa = s * spokeStep + 0.2;
    const ea = (s + 1) * spokeStep - 0.2;
    ctx.beginPath();
    ctx.arc(0, 0, rootR, sa, ea);
    ctx.arc(0, 0, hubR * 1.25, ea, sa, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Center boss & spindle hole
  ctx.beginPath();
  ctx.arc(0, 0, hubR, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, hubR * 0.44, 0, Math.PI * 2);
  ctx.fillStyle = '#181008';
  ctx.fill();

  ctx.restore();
}

export function drawClockFace(ctx, cx, cy, r, hourVal = 11.4, minuteVal = 42, showRoman = true) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer brass bezel
  const bezel = ctx.createLinearGradient(-r, -r, r, r);
  bezel.addColorStop(0, '#f9df94');
  bezel.addColorStop(0.5, '#b6812c');
  bezel.addColorStop(1, '#5f3b0f');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = bezel;
  ctx.fill();

  // Aged ivory enamel dial
  const dialR = r * 0.87;
  const dialGrad = ctx.createRadialGradient(-dialR * 0.2, -dialR * 0.2, dialR * 0.1, 0, 0, dialR);
  dialGrad.addColorStop(0, '#fbf3dc');
  dialGrad.addColorStop(0.75, '#e8d7b0');
  dialGrad.addColorStop(1, '#bfa474');
  ctx.beginPath();
  ctx.arc(0, 0, dialR, 0, Math.PI * 2);
  ctx.fillStyle = dialGrad;
  ctx.fill();

  // Inner railroad minute track
  ctx.strokeStyle = '#382515';
  ctx.lineWidth = Math.max(0.8, r * 0.02);
  ctx.beginPath();
  ctx.arc(0, 0, dialR * 0.92, 0, Math.PI * 2);
  ctx.stroke();

  for (let m = 0; m < 60; m++) {
    const ang = (m / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = m % 5 === 0;
    const r0 = dialR * (isHour ? 0.82 : 0.87);
    const r1 = dialR * 0.92;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
    ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
    ctx.lineWidth = isHour ? Math.max(1.4, r * 0.03) : Math.max(0.6, r * 0.012);
    ctx.stroke();
  }

  // Roman numerals
  if (showRoman && r >= 26) {
    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.fillStyle = '#23160c';
    ctx.font = `bold ${Math.max(8, Math.round(r * 0.19))}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const nr = dialR * 0.67;
      ctx.fillText(romans[i], Math.cos(ang) * nr, Math.sin(ang) * nr);
    }
  }

  // Hands
  const hAng = ((hourVal % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const mAng = ((minuteVal % 60) / 60) * Math.PI * 2 - Math.PI / 2;

  ctx.strokeStyle = '#18110c';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, r * 0.06);
  ctx.beginPath();
  ctx.moveTo(-Math.cos(hAng) * dialR * 0.14, -Math.sin(hAng) * dialR * 0.14);
  ctx.lineTo(Math.cos(hAng) * dialR * 0.48, Math.sin(hAng) * dialR * 0.48);
  ctx.stroke();

  ctx.lineWidth = Math.max(1.4, r * 0.038);
  ctx.beginPath();
  ctx.moveTo(-Math.cos(mAng) * dialR * 0.18, -Math.sin(mAng) * dialR * 0.18);
  ctx.lineTo(Math.cos(mAng) * dialR * 0.72, Math.sin(mAng) * dialR * 0.72);
  ctx.stroke();

  // Center brass pin
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.5, r * 0.075), 0, Math.PI * 2);
  ctx.fillStyle = '#c89236';
  ctx.fill();

  // Subtle curved glass sheen
  ctx.beginPath();
  ctx.arc(-dialR * 0.12, -dialR * 0.12, dialR * 0.75, Math.PI * 1.1, Math.PI * 1.65);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.stroke();

  ctx.restore();
}

export function drawCandleFlame(ctx, cx, cy, scale = 1, t = 0) {
  const sway = Math.sin(t * 7.3) * 1.8 + Math.cos(t * 11.7) * 0.9;
  const stretch = 1 + Math.sin(t * 9.2) * 0.07;

  ctx.save();
  // Warm radial aura
  const halo = ctx.createRadialGradient(cx, cy - 8 * scale, 2, cx, cy - 8 * scale, 95 * scale);
  halo.addColorStop(0, 'rgba(255, 210, 115, 0.42)');
  halo.addColorStop(0.45, 'rgba(240, 140, 45, 0.14)');
  halo.addColorStop(1, 'rgba(240, 120, 30, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy - 8 * scale, 95 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Outer amber flame
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    -7 * scale,
    -5 * scale,
    -6 * scale + sway * 0.5,
    -18 * scale * stretch,
    sway,
    -24 * scale * stretch,
  );
  ctx.bezierCurveTo(
    6 * scale + sway * 0.5,
    -18 * scale * stretch,
    7 * scale,
    -5 * scale,
    0,
    0,
  );
  const fGrad = ctx.createLinearGradient(0, 0, 0, -24 * scale);
  fGrad.addColorStop(0, '#ff8c20');
  fGrad.addColorStop(0.55, '#ffd452');
  fGrad.addColorStop(1, '#fff9d6');
  ctx.fillStyle = fGrad;
  ctx.fill();

  // Inner luminous core
  ctx.beginPath();
  ctx.ellipse(sway * 0.25, -7 * scale, 2.8 * scale, 6.2 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 240, 0.9)';
  ctx.fill();
  ctx.restore();
}

export function drawDustMotes(ctx, x, y, w, h, t, count = 28, tint = 'rgba(255, 226, 165,') {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = (i * 1973 + 541) % 997;
    const baseX = (seed / 997) * w;
    const baseY = (((i * 421 + 113) % 773) / 773) * h;
    const px = x + ((baseX + Math.sin(t * 0.35 + i * 1.7) * 26 + t * 5) % w);
    const py = y + ((baseY + Math.cos(t * 0.28 + i * 2.1) * 18 - t * 3 + h * 10) % h);
    const alpha = 0.12 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.2 + i * 2.3));
    const r = 1.0 + (i % 3) * 0.7;
    ctx.fillStyle = `${tint} ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPersianRug(ctx, x, y, w, h) {
  ctx.save();
  // Perspective trapezoid rug
  const inset = 54;
  ctx.beginPath();
  ctx.moveTo(x + inset, y);
  ctx.lineTo(x + w - inset, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#6a1f24');
  grad.addColorStop(0.5, '#53171c');
  grad.addColorStop(1, '#390e12');
  ctx.fillStyle = grad;
  ctx.fill();

  // Outer gold border
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner ornamental border
  ctx.beginPath();
  ctx.moveTo(x + inset + 22, y + 10);
  ctx.lineTo(x + w - inset - 22, y + 10);
  ctx.lineTo(x + w - 26, y + h - 10);
  ctx.lineTo(x + 26, y + h - 10);
  ctx.closePath();
  ctx.strokeStyle = '#d7ad5c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Center diamond medallion
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.beginPath();
  ctx.moveTo(cx, y + 16);
  ctx.lineTo(cx + 88, cy);
  ctx.lineTo(cx, y + h - 16);
  ctx.lineTo(cx - 88, cy);
  ctx.closePath();
  ctx.fillStyle = '#243045';
  ctx.fill();
  ctx.strokeStyle = '#e0ba6c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Subtle fringes on left & right edges
  ctx.strokeStyle = '#cbb994';
  ctx.lineWidth = 1.2;
  for (let f = 0; f <= 8; f++) {
    const frac = f / 8;
    const lx = x + inset * (1 - frac);
    const rx = x + w - inset * (1 - frac);
    const fy = y + h * frac;
    ctx.beginPath();
    ctx.moveTo(lx, fy);
    ctx.lineTo(lx - 10, fy + 1);
    ctx.moveTo(rx, fy);
    ctx.lineTo(rx + 10, fy + 1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRoomVignette(ctx, x, y, w, h, strength = 0.42) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const g = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.28, cx, cy, Math.max(w, h) * 0.68);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(6, 4, 3, ${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// Detailed procedural icons for all 7 collectible inventory items.
export function drawItemIcon(ctx, itemId, cx, cy, size = 44) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 44;
  ctx.scale(s, s);

  switch (itemId) {
    case 'screwdriver': {
      ctx.rotate(-0.68);
      // Steel shaft & flat tip
      const shaft = ctx.createLinearGradient(-2, -22, 3, -22);
      shaft.addColorStop(0, '#eef3f9');
      shaft.addColorStop(0.5, '#99a8b8');
      shaft.addColorStop(1, '#4c5663');
      ctx.fillStyle = shaft;
      ctx.fillRect(-2.2, -21, 4.4, 21);
      ctx.fillStyle = '#cfd8e2';
      ctx.fillRect(-3.4, -24, 6.8, 4);
      // Brass ferrule
      ctx.fillStyle = '#d49d3b';
      ctx.fillRect(-4.5, -1, 9, 5);
      // Turned walnut handle
      const handle = ctx.createLinearGradient(-6, 4, 6, 4);
      handle.addColorStop(0, '#7c4826');
      handle.addColorStop(0.5, '#522c15');
      handle.addColorStop(1, '#2f160a');
      ctx.fillStyle = handle;
      roundRectPath(ctx, -6, 4, 12, 18, 5);
      ctx.fill();
      ctx.strokeStyle = '#251107';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Fluted grip lines
      ctx.strokeStyle = 'rgba(255,210,160,0.28)';
      ctx.beginPath();
      ctx.moveTo(-2, 7);
      ctx.lineTo(-2, 19);
      ctx.moveTo(2, 7);
      ctx.lineTo(2, 19);
      ctx.stroke();
      break;
    }

    case 'brass_gear': {
      drawGear(ctx, 0, 0, 19, 12, 0.25, 'brass');
      break;
    }

    case 'tiny_key': {
      ctx.rotate(-0.55);
      // Silver bow
      ctx.strokeStyle = '#dce6f2';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 11, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#8fa0b5';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 11, 5.2, 0, Math.PI * 2);
      ctx.stroke();
      // Stem
      ctx.fillStyle = '#cdd9e8';
      ctx.fillRect(-2, -16, 4, 20);
      // Ornate bit teeth
      ctx.fillRect(2, -15, 7, 3);
      ctx.fillRect(2, -10, 5, 2.5);
      ctx.fillRect(2, -6, 6.5, 2.5);
      break;
    }

    case 'uv_torch': {
      ctx.rotate(-0.62);
      // Soft violet beam preview
      const beam = ctx.createLinearGradient(0, -14, 0, -28);
      beam.addColorStop(0, 'rgba(155, 110, 255, 0.72)');
      beam.addColorStop(1, 'rgba(130, 80, 255, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-6, -13);
      ctx.lineTo(-14, -27);
      ctx.lineTo(14, -27);
      ctx.lineTo(6, -13);
      ctx.closePath();
      ctx.fill();

      // Brass barrel
      const body = ctx.createLinearGradient(-7, 0, 7, 0);
      body.addColorStop(0, '#f3d27d');
      body.addColorStop(0.5, '#b8822b');
      body.addColorStop(1, '#5e3b0f');
      ctx.fillStyle = body;
      roundRectPath(ctx, -6, -8, 12, 27, 3);
      ctx.fill();
      // Flared lens bezel
      ctx.fillStyle = '#d7a549';
      roundRectPath(ctx, -8.5, -14, 17, 7, 2);
      ctx.fill();
      // Deep violet lens
      ctx.fillStyle = '#925cff';
      ctx.fillRect(-6.5, -15, 13, 3.2);
      // Power switch button
      ctx.fillStyle = '#332218';
      ctx.fillRect(-2.5, 1, 5, 6);
      break;
    }

    case 'old_photo': {
      ctx.rotate(-0.08);
      // Cream photo border
      ctx.fillStyle = '#efe2c6';
      ctx.fillRect(-17, -14, 34, 29);
      ctx.strokeStyle = '#8b6f47';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-17, -14, 34, 29);
      // Sepia picture interior
      ctx.fillStyle = '#5c432b';
      ctx.fillRect(-14, -11, 28, 19);
      // Tiny star chart & silhouette inside
      ctx.fillStyle = '#2d2219';
      ctx.fillRect(-11, -8, 12, 9);
      ctx.fillStyle = '#f2d38b';
      ctx.fillRect(-9, -6, 1.5, 1.5);
      ctx.fillRect(-5, -5, 1.5, 1.5);
      ctx.fillRect(-7, -2, 1.5, 1.5);
      // Arthur silhouette
      ctx.fillStyle = '#271910';
      ctx.beginPath();
      ctx.arc(6, -4, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(2, 0, 8, 8);
      // Handwritten ink line on bottom margin
      ctx.strokeStyle = '#4e331b';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-12, 11);
      ctx.lineTo(11, 11);
      ctx.stroke();
      break;
    }

    case 'door_key': {
      ctx.rotate(-0.55);
      const kg = ctx.createLinearGradient(-10, -18, 10, 18);
      kg.addColorStop(0, '#fae094');
      kg.addColorStop(0.5, '#c88e30');
      kg.addColorStop(1, '#6f4510');
      // Ornate heavy bow
      ctx.strokeStyle = kg;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 11, 9.5, 0, Math.PI * 2);
      ctx.stroke();
      // Cross motif inside bow
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 18);
      ctx.moveTo(-7, 11);
      ctx.lineTo(7, 11);
      ctx.stroke();
      // Heavy shaft
      ctx.fillStyle = kg;
      ctx.fillRect(-2.6, -18, 5.2, 22);
      // Collar rings
      ctx.fillRect(-4.5, -1, 9, 2.5);
      // Heavy double ward teeth
      ctx.fillRect(2.5, -17, 9, 4);
      ctx.fillRect(2.5, -11, 6, 3);
      ctx.fillRect(2.5, -6, 9, 3.5);
      break;
    }

    case 'dial_slip': {
      ctx.rotate(0.08);
      // Aged parchment slip
      const pg = ctx.createLinearGradient(-16, -14, 16, 14);
      pg.addColorStop(0, '#f6e7c4');
      pg.addColorStop(1, '#d8bc86');
      ctx.fillStyle = pg;
      ctx.fillRect(-16, -13, 32, 26);
      ctx.strokeStyle = '#7e5c2e';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-16, -13, 32, 26);
      // Tiny dial ring + numerals
      ctx.strokeStyle = '#4f3317';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-6, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#3f2410';
      ctx.font = 'bold 8px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('III', 4, -6);
      ctx.fillText('IX', 4, 1);
      ctx.fillText('VI', 4, 8);
      break;
    }

    default:
      break;
  }
  ctx.restore();
}
