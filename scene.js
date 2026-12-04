(() => {
  'use strict';

  const stage = document.querySelector('.stage');
  const buckets = Array.from(document.querySelectorAll('.bucket'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let uid = 0;

  const CAP_TONES = [
    ['#cf6a52', '#ad4030', '#87251c', '#63160f', '#4a100c'],
    ['#b25a45', '#8d3326', '#6a2019', '#4e140f', '#380d09'],
    ['#c47a5a', '#a0503a', '#7b3426', '#531a11', '#3e120c'],
    ['#a84c3a', '#863024', '#661d15', '#470f0b', '#330a08'],
  ];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gillLines(cx, topY) {
    let out = '';
    for (let i = 0; i <= 13; i++) {
      const x = 8 + (i / 13) * 104;
      out += `<path d="M${cx} ${topY} L${x.toFixed(1)} 108" stroke="#a58b68" stroke-width="1" opacity=".5" stroke-linecap="round"/>`;
    }
    return out;
  }

  function decorate(rnd, cx, cy, rx, ry) {
    let out = '';
    for (let i = 0; i < 2; i++) {
      const a = rnd() * Math.PI * 2;
      const rad = rnd() * 0.5;
      const bx = cx + Math.cos(a) * rx * rad;
      const by = cy + Math.sin(a) * ry * rad;
      out += `<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(rx * (0.16 + rnd() * 0.24)).toFixed(1)}" ry="${(ry * (0.14 + rnd() * 0.2)).toFixed(1)}" fill="#4a0f0b" opacity="${(0.09 + rnd() * 0.12).toFixed(2)}"/>`;
    }
    const aged = rnd() < 0.24;
    const count = aged ? 3 + Math.floor(rnd() * 4) : 9 + Math.floor(rnd() * 7);
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const rad = Math.sqrt(rnd()) * 0.84;
      const sx = cx + Math.cos(a) * rx * rad;
      const sy = cy + Math.sin(a) * ry * rad;
      const srx = 1.6 + rnd() * 6.4;
      const sry = srx * (0.5 + rnd() * 0.45);
      const tilt = rnd() * 180;
      const op = 0.13 + rnd() * (aged ? 0.3 : 0.52);
      out += `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${srx.toFixed(1)}" ry="${sry.toFixed(1)}" transform="rotate(${tilt.toFixed(0)} ${sx.toFixed(1)} ${sy.toFixed(1)})" fill="#ecdcc1" opacity="${op.toFixed(2)}"/>`;
    }
    const nCracks = 2 + Math.floor(rnd() * 2);
    for (let i = 0; i < nCracks; i++) {
      const a0 = rnd() * Math.PI * 2;
      let px = cx + Math.cos(a0) * rx * 0.8;
      let py = cy + Math.sin(a0) * ry * 0.8;
      let d = `M${px.toFixed(1)} ${py.toFixed(1)}`;
      let ang = a0 + Math.PI;
      const steps = 3 + Math.floor(rnd() * 3);
      for (let k = 0; k < steps; k++) {
        ang += (rnd() - 0.5) * 0.9;
        const len = 3 + rnd() * 6;
        px += Math.cos(ang) * len;
        py += Math.sin(ang) * len;
        d += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      out += `<path d="${d}" fill="none" stroke="#3d0e0a" stroke-width="1" opacity="${(0.16 + rnd() * 0.24).toFixed(2)}" stroke-linecap="round"/>`;
    }
    return out;
  }

  function capBlock(rnd, id, cx, cy, rx, ry) {
    const clip = `cap-${id}`;
    return {
      defs: `<clipPath id="${clip}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>`,
      body: `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#cg-${id})"/><g clip-path="url(#${clip})">${decorate(rnd, cx, cy, rx, ry)}</g><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#43100c" stroke-opacity=".42" stroke-width="1.4"/>`,
    };
  }

  function makeMushroom(o) {
    const id = ++uid;
    const rnd = o.rnd;
    const variant = o.variant;
    const tone = CAP_TONES[Math.floor(rnd() * CAP_TONES.length)];

    let defs = `
      <radialGradient id="cg-${id}" cx="36%" cy="27%" r="88%">
        <stop offset="0" stop-color="${tone[0]}"/>
        <stop offset=".34" stop-color="${tone[1]}"/>
        <stop offset=".67" stop-color="${tone[2]}"/>
        <stop offset=".88" stop-color="${tone[3]}"/>
        <stop offset="1" stop-color="${tone[4]}"/>
      </radialGradient>
      <linearGradient id="st-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e2d6bc"/>
        <stop offset=".5" stop-color="#c8b99c"/>
        <stop offset="1" stop-color="#8b785e"/>
      </linearGradient>
      <linearGradient id="gi-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ddcdaf"/>
        <stop offset="1" stop-color="#ad9573"/>
      </linearGradient>`;

    let body = '';

    if (variant === 'lean') {
      defs += `<clipPath id="gg-${id}"><path d="M6 48 C16 86 100 86 110 48 C94 62 74 68 58 68 C42 68 22 62 6 48 Z"/></clipPath>`;
      body += `<path d="M56 60 C56 100 60 152 66 193 L98 190 C86 148 80 104 76 60 Z" fill="url(#st-${id})"/>`;
      body += `<path d="M60 74 C70 82 82 82 88 76 C82 92 66 94 60 78 Z" fill="#e8dcc4" opacity=".85"/>`;
      body += `<path d="M60 84 C62 122 66 158 72 190" fill="none" stroke="#7e6a50" stroke-width="1.6" opacity=".38"/>`;
      body += `<path d="M6 48 C16 86 100 86 110 48 C94 62 74 68 58 68 C42 68 22 62 6 48 Z" fill="url(#gi-${id})"/>`;
      body += `<g clip-path="url(#gg-${id})">${gillLines(58, 56)}</g>`;
      const cap = capBlock(rnd, id, 58, 38, 52, 32);
      defs += cap.defs;
      body += cap.body;
    } else if (variant === 'tilt') {
      defs += `<clipPath id="gg-${id}"><path d="M6 54 C18 94 102 94 114 54 C100 70 80 78 60 78 C40 78 20 70 6 54 Z"/></clipPath>`;
      body += `<path d="M54 82 L66 82 L70 116 L50 116 Z" fill="url(#st-${id})"/>`;
      body += `<path d="M6 54 C18 94 102 94 114 54 C100 70 80 78 60 78 C40 78 20 70 6 54 Z" fill="url(#gi-${id})"/>`;
      body += `<g clip-path="url(#gg-${id})">${gillLines(60, 60)}</g>`;
      const cap = capBlock(rnd, id, 60, 42, 52, 36);
      defs += cap.defs;
      body += cap.body;
    } else {
      const cap = capBlock(rnd, id, 60, 48, 52, 44);
      defs += cap.defs;
      body += cap.body;
    }

    const vbH = variant === 'lean' ? 200 : variant === 'tilt' ? 122 : 98;
    const sway = !reduceMotion && !!o.sway;

    const style = [
      `left:${o.x.toFixed(2)}%`,
      `top:${o.y.toFixed(1)}px`,
      `width:${o.size.toFixed(1)}px`,
      `--rot:${o.rot.toFixed(1)}deg`,
      `--bl:${o.bl.toFixed(2)}`,
    ];
    if (sway) {
      style.push(`--sw:${(8 + rnd() * 5).toFixed(1)}s`);
      style.push(`--sd:${(-rnd() * 10).toFixed(1)}s`);
      style.push(`--amp:${(0.8 + rnd() * 0.9).toFixed(2)}deg`);
    }

    return `<div class="mush${sway ? ' mush--sway' : ''}" style="${style.join(';')}">
      <div class="mush-inner">
        <svg viewBox="0 0 120 ${vbH}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
          <defs>${defs}</defs>
          ${body}
        </svg>
      </div>
    </div>`;
  }

  function buildBucket(bucket, index) {
    const vessel = bucket.querySelector('.vessel');
    const back = bucket.querySelector('.mush-layer--back');
    const front = bucket.querySelector('.mush-layer--front');
    if (!vessel || !back || !front) return;

    const bw = vessel.clientWidth;
    const bh = vessel.clientHeight;
    if (!bw || !bh) return;

    const rnd = mulberry32(4211 + index * 7919);
    const rimCY = bh * 0.125;

    const backItems = [];
    for (let i = 0; i < 24; i++) {
      const x = 7 + rnd() * 86;
      const center = 1 - Math.pow(Math.abs(x - 50) / 50, 1.4);
      const size = bw * (0.16 + Math.pow(rnd(), 1.55) * 0.24) * (0.8 + center * 0.42);
      const y = rimCY + (rnd() - 0.64) * bh * 0.06;
      const rot = (rnd() - 0.5) * 18;
      const variant = rnd() < 0.13 ? 'tilt' : 'cap';
      const bl = 0.86 + rnd() * 0.24;
      backItems.push({ x, y, size, rot, variant, bl });
    }
    backItems.sort((a, b) => a.y - b.y);
    back.innerHTML = backItems.map((it) => makeMushroom({ ...it, rnd })).join('');

    const frontItems = [];
    for (let i = 0; i < 10; i++) {
      const x = 11 + rnd() * 78;
      const y = rimCY + bh * (0.035 + rnd() * 0.045);
      const size = bw * (0.1 + rnd() * 0.085);
      const rot = (rnd() - 0.5) * 30;
      const variant = rnd() < 0.42 ? 'tilt' : 'cap';
      const bl = 0.9 + rnd() * 0.2;
      frontItems.push({ x, y, size, rot, variant, bl, sway: rnd() < 0.6 });
    }
    frontItems.push({ x: 12, y: rimCY - bh * 0.005, size: bw * (0.17 + rnd() * 0.04), rot: -(116 + rnd() * 22), variant: 'lean', bl: 0.94, sway: true });
    frontItems.push({ x: 88, y: rimCY - bh * 0.005, size: bw * (0.16 + rnd() * 0.04), rot: 116 + rnd() * 22, variant: 'lean', bl: 0.9, sway: true });
    frontItems.sort((a, b) => a.y - b.y);
    front.innerHTML = frontItems.map((it) => makeMushroom({ ...it, rnd })).join('');
  }

  function seedSpores() {
    if (reduceMotion || !stage) return;
    const field = document.createElement('div');
    field.className = 'spores';
    field.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 26; i++) {
      const spore = document.createElement('span');
      spore.className = 'spore';
      spore.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      spore.style.top = `${(26 + Math.random() * 62).toFixed(2)}%`;
      spore.style.setProperty('--t', `${(11 + Math.random() * 14).toFixed(1)}s`);
      spore.style.setProperty('--d', `${(-Math.random() * 22).toFixed(1)}s`);
      spore.style.setProperty('--dx', `${((Math.random() - 0.5) * 70).toFixed(1)}px`);
      field.appendChild(spore);
    }
    stage.appendChild(field);
  }

  let raf = 0;
  function render() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => buckets.forEach(buildBucket));
  }

  window.addEventListener('resize', render, { passive: true });
  window.addEventListener('load', render, { once: true });
  render();
  seedSpores();
})();
