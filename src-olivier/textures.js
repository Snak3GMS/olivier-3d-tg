// src-olivier/textures.js — High-DPI procedural CanvasTextures (zero external image downloads).

import * as THREE from 'three';

function makeTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createOakBoardTexture() {
  return makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#C9935B';
    ctx.fillRect(0, 0, w, h);

    // Butcher-block oak strips
    const strips = 6;
    const sh = h / strips;
    const tones = ['#C68E53', '#D29B62', '#BA8249', '#CEA06B', '#C28A50', '#D5A269'];
    for (let s = 0; s < strips; s++) {
      ctx.fillStyle = tones[s % tones.length];
      ctx.fillRect(0, s * sh, w, sh);

      // Wood grain fibers
      for (let i = 0; i < 42; i++) {
        const y = s * sh + Math.random() * sh;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(115,68,28,0.14)' : 'rgba(255,232,198,0.12)';
        ctx.lineWidth = 1 + Math.random() * 1.8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + (Math.random() - 0.5) * 8, w * 0.66, y + (Math.random() - 0.5) * 8, w, y);
        ctx.stroke();
      }

      // Join seam
      ctx.fillStyle = 'rgba(92,52,20,0.28)';
      ctx.fillRect(0, s * sh, w, 2);
    }

    // Subtle knife chop marks in center
    ctx.strokeStyle = 'rgba(90,50,18,0.18)';
    for (let i = 0; i < 24; i++) {
      const x = w * 0.25 + Math.random() * w * 0.5;
      const y = h * 0.25 + Math.random() * h * 0.5;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x + (Math.random() - 0.5) * 5, y + 14);
      ctx.stroke();
    }
  });
}

export function createDarkTableTexture() {
  return makeTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1E2738');
    g.addColorStop(0.5, '#2B211E');
    g.addColorStop(1, '#1A1413');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 90; i++) {
      const y = Math.random() * h;
      ctx.strokeStyle = 'rgba(255,220,180,0.035)';
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (Math.random() - 0.5) * 6);
      ctx.stroke();
    }

    // Festive woven New Year runner stripe across upper table
    ctx.fillStyle = '#8F1D2C';
    ctx.fillRect(0, 38, w, 96);
    ctx.fillStyle = '#F6C453';
    ctx.fillRect(0, 44, w, 4);
    ctx.fillRect(0, 124, w, 4);

    // Geometric snowflake diamonds on runner
    ctx.fillStyle = 'rgba(255,249,236,0.22)';
    for (let x = 16; x < w; x += 48) {
      ctx.save();
      ctx.translate(x, 86);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-10, -10, 20, 20);
      ctx.restore();
    }
  });
}

export function createPeaCanLabelTexture() {
  return makeTexture(512, 256, (ctx, w, h) => {
    // Classic green & cream ГОСТ label
    ctx.fillStyle = '#1B5E3A';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#F6C453';
    ctx.fillRect(0, 12, w, 8);
    ctx.fillRect(0, h - 20, w, 8);

    // Cream central badge
    ctx.fillStyle = '#FFF9EC';
    ctx.beginPath();
    ctx.roundRect(36, 34, w - 72, h - 68, 22);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#C9962B';
    ctx.stroke();

    ctx.fillStyle = '#1B5E3A';
    ctx.font = '900 32px Rubik, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ЗЕЛЁНЫЙ ГОРОШЕК', w / 2, 92);

    ctx.fillStyle = '#B83227';
    ctx.font = '800 24px Rubik, system-ui, sans-serif';
    ctx.fillText('МОЗГОВОЙ • ГОСТ', w / 2, 128);

    // Little green peas illustration
    const peaColors = ['#4CAF50', '#6BCB77', '#3B9445'];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = peaColors[i % 3];
      ctx.beginPath();
      ctx.arc(136 + i * 30, 172 + (i % 2) * 8, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(132 + i * 30, 168 + (i % 2) * 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createMayoPackTexture() {
  return makeTexture(512, 512, (ctx, w, h) => {
    // Classic golden-cream Provansal pack with blue diagonal & red badge
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#FFF6D6');
    g.addColorStop(0.55, '#FCE28B');
    g.addColorStop(1, '#F3C64F');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Royal blue sash
    ctx.fillStyle = '#1D4E89';
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(w, 110);
    ctx.lineTo(w, 250);
    ctx.lineTo(0, 290);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFF9EC';
    ctx.font = '900 48px Rubik, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(w / 2, 210);
    ctx.rotate(-0.08);
    ctx.fillText('ПРОВАНСАЛЬ', 0, 0);
    ctx.restore();

    // Red 67% stamp
    ctx.fillStyle = '#E84855';
    ctx.beginPath();
    ctx.arc(w / 2, 355, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF9EC';
    ctx.font = '900 44px Rubik, system-ui, sans-serif';
    ctx.fillText('67%', w / 2, 370);
  });
}

export function createSausageCutTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#E98D96';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,235,238,0.35)' : 'rgba(198,102,114,0.22)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#C96873';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  });
}

export function createSoftGlowTexture() {
  return makeTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,248,225,0.65)');
    g.addColorStop(1, 'rgba(255,248,225,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createPotatoSkinTexture() {
  return makeTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#CFA046');
    g.addColorStop(0.5, '#DCAC52');
    g.addColorStop(1, '#BA8834');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Warm earthy blotches
    for (let i = 0; i < 42; i++) {
      const rx = 18 + Math.random() * 44;
      const ry = 12 + Math.random() * 32;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 82, 22, 0.22)' : 'rgba(255, 228, 152, 0.18)';
      ctx.beginPath();
      ctx.ellipse(Math.random() * w, Math.random() * h, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distinct potato speckles & eyes
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 54, 16, 0.36)' : 'rgba(255, 238, 180, 0.25)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.2 + Math.random() * 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 16; i++) {
      const x = 24 + Math.random() * (w - 48);
      const y = 24 + Math.random() * (h - 48);
      ctx.fillStyle = 'rgba(72, 42, 12, 0.72)';
      ctx.beginPath();
      ctx.ellipse(x, y, 8, 3.8, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(245, 210, 120, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x, y + 3, 6, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createPotatoCutTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#FFF6C8');
    g.addColorStop(0.75, '#F4D478');
    g.addColorStop(0.95, '#E4BE62');
    g.addColorStop(1, '#CFA046');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(190, 138, 42, 0.42)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.37, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = 'rgba(255, 250, 224, 0.3)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.2 + Math.random() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createCarrotCutTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, w / 2);
    g.addColorStop(0, '#FFD480');
    g.addColorStop(0.28, '#FFA73B');
    g.addColorStop(0.68, '#F26B1D');
    g.addColorStop(0.93, '#D64D10');
    g.addColorStop(1, '#B83F0C');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Crisp radial cambium ring
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.24, 0, Math.PI * 2);
    ctx.stroke();
    // Subtle rays
    ctx.strokeStyle = 'rgba(255, 200, 120, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16);
      ctx.lineTo(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96);
      ctx.stroke();
    }
  });
}

export function createPickleCutTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, w / 2);
    g.addColorStop(0, '#C5E68E');
    g.addColorStop(0.55, '#8FBE52');
    g.addColorStop(0.84, '#4C8430');
    g.addColorStop(1, '#2D591B');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Three translucent seed chambers with tiny seeds
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(220, 245, 175, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F3F8D7';
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        ctx.ellipse(s * 12, (s % 2) * 3, 6.5, 3.2, 0.25 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  });
}

export function createSnowflakeTexture() {
  return makeTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.35, 'rgba(240, 248, 255, 0.85)');
    g.addColorStop(0.7, 'rgba(210, 232, 255, 0.25)');
    g.addColorStop(1, 'rgba(210, 232, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createSteamTexture() {
  return makeTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255, 250, 238, 0.45)');
    g.addColorStop(0.45, 'rgba(245, 238, 224, 0.18)');
    g.addColorStop(1, 'rgba(245, 238, 224, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createCarrotSkinTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#D95012');
    g.addColorStop(0.5, '#F26B1D');
    g.addColorStop(1, '#CC480E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Natural horizontal carrot ridges
    for (let i = 0; i < 48; i++) {
      const y = Math.random() * h;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(130, 38, 6, 0.34)' : 'rgba(255, 190, 110, 0.24)';
      ctx.lineWidth = 1.5 + Math.random() * 2.5;
      ctx.beginPath();
      ctx.moveTo(Math.random() * 40, y);
      ctx.lineTo(w - Math.random() * 40, y + (Math.random() - 0.5) * 4);
      ctx.stroke();
    }
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = 'rgba(110, 36, 10, 0.2)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 10, 1.4);
    }
  });
}

export function createPickleSkinTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#2A581B');
    g.addColorStop(0.5, '#3E7529');
    g.addColorStop(1, '#254D18');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Lighter longitudinal pickle stripes
    for (let i = 0; i < 14; i++) {
      const x = (i / 14) * w;
      ctx.fillStyle = 'rgba(132, 188, 72, 0.2)';
      ctx.fillRect(x, 0, 5 + Math.random() * 6, h);
    }
    // Mottled brine warts & dark speckles
    for (let i = 0; i < 95; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(168, 212, 95, 0.35)' : 'rgba(20, 44, 12, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, 2.5 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createSausageSkinTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#D4727E');
    g.addColorStop(0.5, '#E88B95');
    g.addColorStop(1, '#CD6D79');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Subtle cured casing mottling
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 228, 0.16)' : 'rgba(175, 76, 88, 0.18)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createEggShellTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 210, 194, 0.25)' : 'rgba(255, 255, 255, 0.38)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createHerringSkinTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5E7287');
    g.addColorStop(0.35, '#9CB0C4');
    g.addColorStop(0.7, '#D8BEC2');
    g.addColorStop(1, '#E2A9B2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Delicate silver-blue scales sheen
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h * 0.65;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(225, 240, 255, 0.25)' : 'rgba(48, 64, 84, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, 3 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createHerringCutTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#E9B7BC');
    g.addColorStop(0.68, '#CF8F97');
    g.addColorStop(1, '#8D9BAA');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Fine oblique fish muscle marbling
    ctx.strokeStyle = 'rgba(255, 232, 235, 0.36)';
    ctx.lineWidth = 2.5;
    for (let y = 20; y < h - 20; y += 22) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y + 18);
      ctx.stroke();
    }
  });
}

export function createBeetSkinTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#4F1028');
    g.addColorStop(0.5, '#6C1638');
    g.addColorStop(1, '#3E0B20');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(160, 42, 82, 0.25)' : 'rgba(42, 8, 22, 0.35)';
      ctx.beginPath();
      ctx.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 2 + Math.random() * 4, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createBeetCutTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#82143E';
    ctx.fillRect(0, 0, w, h);
    // Iconic concentric beet rings
    const rings = [
      { r: 96, c: '#A82256' },
      { r: 74, c: '#6E0E32' },
      { r: 54, c: '#BC2A64' },
      { r: 34, c: '#751036' },
      { r: 16, c: '#D43F7A' },
    ];
    rings.forEach((rg) => {
      ctx.fillStyle = rg.c;
      ctx.beginPath();
      ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

export function createGraterTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#DCE3EA');
    g.addColorStop(0.5, '#BCC6D0');
    g.addColorStop(1, '#9BA6B2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Rows of iconic stainless-steel teardrop grating holes
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 7; col++) {
        const x = 22 + col * 34 + (row % 2) * 14;
        const y = 22 + row * 26;
        ctx.fillStyle = '#333C46';
        ctx.beginPath();
        ctx.ellipse(x, y, 7, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y + 6, 7, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    }
  });
}

// Lightweight equirectangular studio reflection map (zero RoomEnvironment shader lag!)
export function createStudioEnvTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Warm cozy ceiling fading to cool night horizon to dark oak bounce
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, '#FFF1D0');
  g.addColorStop(0.28, '#3B4F78');
  g.addColorStop(0.52, '#1A2642');
  g.addColorStop(0.68, '#3E2B20');
  g.addColorStop(1.0, '#16110E');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  // Warm softbox light (key highlight on crystal bowl & knife)
  const k = ctx.createRadialGradient(186, 30, 2, 186, 30, 42);
  k.addColorStop(0, 'rgba(255, 245, 214, 1)');
  k.addColorStop(0.45, 'rgba(255, 216, 148, 0.5)');
  k.addColorStop(1, 'rgba(255, 216, 148, 0)');
  ctx.fillStyle = k;
  ctx.fillRect(140, 0, 96, 80);

  // Cool moonlight rim strip
  const m = ctx.createRadialGradient(64, 40, 4, 64, 40, 38);
  m.addColorStop(0, 'rgba(180, 218, 255, 0.92)');
  m.addColorStop(0.5, 'rgba(110, 165, 255, 0.32)');
  m.addColorStop(1, 'rgba(110, 165, 255, 0)');
  ctx.fillStyle = m;
  ctx.fillRect(20, 0, 90, 86);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

// Soft radial contact shadow (fake AO) to ground props onto the wooden table
export function createContactShadowTexture() {
  return makeTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(12, 8, 6, 0.62)');
    g.addColorStop(0.5, 'rgba(12, 8, 6, 0.28)');
    g.addColorStop(1, 'rgba(12, 8, 6, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

// Cozy frosted/fogged winter window glass pane (clearer center, milky condensation edges!)
export function createFrostedGlassTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 26, w / 2, h / 2, w * 0.68);
    g.addColorStop(0.0, 'rgba(220, 238, 255, 0.08)');
    g.addColorStop(0.55, 'rgba(218, 235, 255, 0.24)');
    g.addColorStop(0.84, 'rgba(232, 244, 255, 0.48)');
    g.addColorStop(1.0, 'rgba(240, 248, 255, 0.66)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft diagonal window sheen
    const sheen = ctx.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.14)');
    sheen.addColorStop(0.52, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Soft condensation droplets / frost speckles near the edges
    for (let i = 0; i < 160; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const dist = Math.hypot(x - w / 2, y - h / 2) / (w * 0.5);
      if (dist < 0.48) continue;
      ctx.fillStyle = `rgba(245, 250, 255, ${0.14 + Math.min(0.28, (dist - 0.48) * 0.4)})`;
      ctx.beginPath();
      ctx.arc(x, y, 2 + Math.random() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// Soft layered teardrop campfire flame sprite (white-hot core -> gold -> orange -> transparent)
export function createFlameTexture() {
  return makeTexture(128, 192, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.72, 6, w * 0.5, h * 0.52, h * 0.52);
    g.addColorStop(0.0, 'rgba(255, 252, 220, 1.0)');
    g.addColorStop(0.24, 'rgba(255, 214, 72, 0.95)');
    g.addColorStop(0.55, 'rgba(255, 110, 24, 0.78)');
    g.addColorStop(0.82, 'rgba(210, 42, 10, 0.25)');
    g.addColorStop(1.0, 'rgba(180, 20, 0, 0.0)');

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.06);
    ctx.bezierCurveTo(w * 0.78, h * 0.38, w * 0.94, h * 0.72, w * 0.5, h * 0.96);
    ctx.bezierCurveTo(w * 0.06, h * 0.72, w * 0.22, h * 0.38, w * 0.5, h * 0.06);
    ctx.fill();
  });
}
