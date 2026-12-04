(() => {
  'use strict';
  const stage = document.querySelector('.stage');
  const buckets = Array.from(document.querySelectorAll('.bucket'));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let uid = 0;
  const TONES = [
    ['#9c4b38', '#7e3527', '#62261b', '#4a1912', '#37110d'],
    ['#8f4433', '#743023', '#592018', '#42140f', '#30100b'],
    ['#a0513c', '#833a2a', '#66281d', '#4c1913', '#37130e'],
  ];

  function mulberry32(a) {
    let s = a >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function capPath(cx, cy, rx, ry) {
    const l = cx - rx;
    const r = cx + rx;
    const top = cy - ry;
    return `M${l} ${cy + ry * 0.46} C${l} ${top + ry * 0.2} ${cx - rx * 0.62} ${top} ${cx - rx * 0.1} ${top + ry * 0.03} C${cx + rx * 0.34} ${top + ry * 0.01} ${r} ${top + ry * 0.26} ${r} ${cy + ry * 0.46} C${r - rx * 0.1} ${cy + ry * 0.84} ${cx + rx * 0.5} ${cy + ry * 0.74} ${cx + rx * 0.24} ${cy + ry * 0.92} C${cx + rx * 0.04} ${cy + ry * 1.02} ${cx - rx * 0.2} ${cy + ry * 0.82} ${cx - rx * 0.4} ${cy + ry * 0.95} C${cx - rx * 0.6} ${cy + ry * 1.04} ${cx - rx * 0.84} ${cy + ry * 0.8} ${l} ${cy + ry * 0.46} Z`;
  }

  function decor(rnd, id, cx, cy, rx, ry, moldy, slimy) {
    let s = '';
    const n = moldy ? 4 + Math.floor(rnd() * 6) : 8 + Math.floor(rnd() * 8);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * 0.78;
      const x = cx + Math.cos(a) * rx * d;
      const y = cy + Math.sin(a) * ry * d * 0.9;
      const wr = 1.4 + rnd() * 5.2;
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${wr.toFixed(1)}" ry="${(wr * (0.5 + rnd() * 0.4)).toFixed(1)}" transform="rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#e3d3b4" opacity="${(0.2 + rnd() * 0.45).toFixed(2)}"/>`;
    }
    const bruises = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < bruises; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * 0.7;
      const x = cx + Math.cos(a) * rx * d;
      const y = cy + Math.sin(a) * ry * d;
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(rx * (0.08 + rnd() * 0.16)).toFixed(1)}" ry="${(ry * (0.06 + rnd() * 0.12)).toFixed(1)}" fill="#2e0d09" opacity="${(0.14 + rnd() * 0.18).toFixed(2)}"/>`;
    }
    if (moldy) {
      for (let i = 0; i < 2; i++) {
        const x = cx + (rnd() - 0.5) * rx * 1.1;
        const y = cy + (rnd() - 0.3) * ry * 0.8;
        s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(rx * (0.12 + rnd() * 0.14)).toFixed(1)}" ry="${(ry * (0.1 + rnd() * 0.12)).toFixed(1)}" fill="#74713f" opacity="${(0.16 + rnd() * 0.14).toFixed(2)}"/>`;
      }
    }
    const nCracks = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < nCracks; i++) {
      const a0 = rnd() * Math.PI * 2;
      let px = cx + Math.cos(a0) * rx * 0.6;
      let py = cy + Math.sin(a0) * ry * 0.6;
      let d = `M${px.toFixed(1)} ${py.toFixed(1)}`;
      let ang = a0;
      const steps = 2 + Math.floor(rnd() * 3);
      for (let k = 0; k < steps; k++) {
        ang += (rnd() - 0.5) * 1.2;
        const len = 3 + rnd() * 5;
        px += Math.cos(ang) * len;
        py += Math.sin(ang) * len;
        d += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      s += `<path d="${d}" fill="none" stroke="#2c0b07" stroke-width="1" opacity="${(0.18 + rnd() * 0.22).toFixed(2)}" stroke-linecap="round"/>`;
    }
    if (slimy) {
      const sx = cx + (rnd() - 0.5) * rx * 1.4;
      const sy = cy + ry * 0.88;
      const len = 10 + rnd() * 16;
      s += `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} C${(sx + 2).toFixed(1)} ${(sy + len * 0.4).toFixed(1)} ${(sx - 1).toFixed(1)} ${(sy + len * 0.7).toFixed(1)} ${sx.toFixed(1)} ${(sy + len).toFixed(1)}" stroke="#584a30" stroke-opacity=".55" stroke-width="${(1.4 + rnd()).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
    }
    return `<g clip-path="url(#cc-${id})">${s}</g>`;
  }

  function tonesDef(id, tone) {
    return `<radialGradient id="cg-${id}" cx="38%" cy="24%" r="82%">
      <stop offset="0" stop-color="${tone[0]}"/>
      <stop offset=".38" stop-color="${tone[1]}"/>
      <stop offset=".7" stop-color="${tone[2]}"/>
      <stop offset=".88" stop-color="${tone[3]}"/>
      <stop offset="1" stop-color="${tone[4]}"/>
    </radialGradient>
    <linearGradient id="sg-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d8cbac"/>
      <stop offset=".55" stop-color="#bda98a"/>
      <stop offset="1" stop-color="#8a775c"/>
    </linearGradient>
    <linearGradient id="gg-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#cdbb9b"/>
      <stop offset="1" stop-color="#9c8564"/>
    </linearGradient>`;
  }

  function pileCap(rnd, cx, cy, rx, ry, size, rot) {
    const id = ++uid;
    const tone = TONES[Math.floor(rnd() * TONES.length)];
    const moldy = rnd() < 0.22;
    const slimy = rnd() < 0.16;
    const d = capPath(cx, cy, rx, ry);
    const vbH = Math.ceil(cy + ry * 1.1 + 4);
    return `<div class="mush" style="left:${cx.toFixed(2)}%;top:${cy.toFixed(1)}px;width:${size.toFixed(1)}px;--rot:${rot.toFixed(1)}deg">
      <div class="mush-inner">
        <svg viewBox="0 0 120 ${vbH}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
          <defs>${tonesDef(id, tone)}<clipPath id="cc-${id}"><path d="${d}"/></clipPath></defs>
          <path d="${d}" fill="url(#cg-${id})"/>
          ${decor(rnd, id, cx, cy, rx, ry, moldy, slimy)}
          <path d="${d}" fill="none" stroke="#2f0b08" stroke-opacity=".5" stroke-width="1.4"/>
        </svg>
      </div>
    </div>`;
  }

  function capSpans(rx, ry) {}

  function gills(cx, cy, rx, ry, id) {
    const d = `M${(cx - rx + 5).toFixed(1)} ${(cy + ry * 0.4).toFixed(1)} C${(cx - rx * 0.55).toFixed(1)} ${(cy + ry * 1.08).toFixed(1)} ${(cx + rx * 0.55).toFixed(1)} ${(cy + ry * 1.08).toFixed(1)} ${(cx + rx - 5).toFixed(1)} ${(cy + ry * 0.4).toFixed(1)} C${(cx + rx * 0.5).toFixed(1)} ${(cy + ry * 0.76).toFixed(1)} ${(cx - rx * 0.5).toFixed(1)} ${(cy + ry * 0.76).toFixed(1)} ${(cx - rx + 5).toFixed(1)} ${(cy + ry * 0.4).toFixed(1)} Z`;
    let lines = '';
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      const x = cx - rx * 0.72 + t * rx * 1.44;
      const y = cy + ry * (0.92 + Math.sin(Math.PI * t) * 0.12);
      lines += `<path d="M${cx.toFixed(1)} ${(cy + ry * 0.55).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#8d7859" stroke-width="1" opacity=".55"/>
`;
    }
    return `<clipPath id="gc-${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#gg-${id})"/><g clip-path="url(#gc-${id})">${lines}</g>`;
  }

  function spillMush(rnd, size, x, y, rot) {
    const id = ++uid;
    const tone = TONES[Math.floor(rnd() * TONES.length)];
    const moldy = rnd() < 0.3;
    const slimy = rnd() < 0.45;
    const cx = 61;
    const cy = 64;
    const rx = 52;
    const ry = 42;
    const d = capPath(cx, cy, rx, ry);
    const stem = `<path d="M57 96 C55 126 51 156 49 180 C49 188 73 188 73 180 C71 154 69 124 68 96 Z" fill="url(#sg-${id})"/><path d="M60 100 C58 128 55 156 53 180" stroke="#7c6a4e" stroke-width="1.6" opacity=".38" fill="none"/><path d="M47 112 C55 126 75 126 81 110 C73 120 55 120 47 112 Z" fill="#e0d2b5" opacity=".9"/><ellipse cx="61" cy="183" rx="14" ry="5" fill="#66563f"/>`;
    return `<div class="mush mush--sway" style="left:${x.toFixed(2)}%;top:${y.toFixed(1)}px;width:${size.toFixed(1)}px;--rot:${rot.toFixed(1)}deg">
      <div class="mush-inner">
        <svg viewBox="0 0 122 196" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
          <defs>${tonesDef(id, tone)}<clipPath id="cc-${id}"><path d="${d}"/></clipPath></defs>
          ${stem}
          ${gills(cx, cy, rx, ry, id)}
          <path d="${d}" fill="url(#cg-${id})"/>
          ${decor(rnd, id, cx, cy, rx, ry, moldy, slimy)}
          <path d="${d}" fill="none" stroke="#2f0b08" stroke-opacity=".55" stroke-width="1.4"/>
        </svg>
      </div>
    </div>`;
  }

  function stinkSvg() {
    return `<svg viewBox="0 0 60 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M16 94 C4 72 28 58 18 38 C10 22 28 12 24 2"/><path d="M36 94 C26 74 48 60 38 40 C30 24 46 14 42 4"/><path d="M54 94 C46 76 60 62 54 44 C48 30 60 20 58 8"/></svg>`;
  }

  function buildBucket(bucket, index) {
    const vessel = bucket.querySelector('.vessel');
    const back = bucket.querySelector('.mush-layer--back');
    const front = bucket.querySelector('.mush-layer--front');
    if (!vessel || !back || !front) return;
    const bw = vessel.clientWidth;
    const bh = vessel.clientHeight;
    if (!bw || !bh) return;
    const rnd = mulberry32(911 + index * 7919);
    const rimCY = bh * 0.125;

    const pile = [];
    for (let i = 0; i < 26; i++) {
      const x = 7 + rnd() * 86;
      const center = 1 - Math.pow(Math.abs(x - 50) / 50, 1.4);
      const size = bw * (0.15 + Math.pow(rnd(), 1.5) * 0.22) * (0.82 + center * 0.4);
      const y = rimCY + (rnd() - 0.6) * bh * 0.05;
      const rot = (rnd() - 0.5) * 24;
      pile.push({ x, y, size, rot });
    }
    pile.sort((a, b) => a.y - b.y);
    back.innerHTML = pile.map((p) => {
      const cx = 60;
      const cy = 48;
      return pileCap(rnd, cx, cy, 52, 40, p.size, p.rot).replace(`left:${cx}%`, `left:${p.x.toFixed(2)}%`).replace(`top:${cy}px`, `top:${p.y.toFixed(1)}px`);
    }).join('');

    const brim = [];
    for (let i = 0; i < 9; i++) {
      const x = 12 + rnd() * 76;
      const y = rimCY + bh * (0.035 + rnd() * 0.03);
      const size = bw * (0.17 + rnd() * 0.1);
      const rot = (rnd() - 0.5) * 26;
      brim.push({ x, y, size, rot });
    }
    brim.sort((a, b) => a.y - b.y);
    front.innerHTML = brim.map((p) => pileCap(rnd, 60, 48, 52, 40, p.size, p.rot).replace(`left:60%`, `left:${p.x.toFixed(2)}%`).replace(`top:48px`, `top:${p.y.toFixed(1)}px`)).join('')
      + spillMush(rnd, bw * (0.26 + rnd() * 0.04), 11, rimCY + bh * 0.004, -(96 + rnd() * 18))
      + spillMush(rnd, bw * (0.24 + rnd() * 0.04), 89, rimCY + bh * 0.008, 96 + rnd() * 20);

    const stink = document.createElement('div');
    stink.className = 'stink';
    stink.setAttribute('aria-hidden', 'true');
    stink.innerHTML = `<span>${stinkSvg()}</span><span>${stinkSvg()}</span><span>${stinkSvg()}</span>`;
    vessel.appendChild(stink);

    const flies = document.createElement('div');
    flies.className = 'flies';
    flies.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 4; i++) {
      const fly = document.createElement('span');
      fly.className = 'fly';
      fly.style.left = `${(18 + rnd() * 64).toFixed(1)}%`;
      fly.style.top = `${(4 + rnd() * 26).toFixed(1)}%`;
      fly.style.setProperty('--t', `${(5 + rnd() * 5).toFixed(1)}s`);
      fly.style.setProperty('--d', `${(-rnd() * 6).toFixed(1)}s`);
      fly.style.setProperty('--fx', `${((rnd() - 0.5) * 26).toFixed(1)}px`);
      fly.style.setProperty('--fy', `${((rnd() - 0.5) * 16).toFixed(1)}px`);
      flies.appendChild(fly);
    }
    vessel.appendChild(flies);

    const pail = bucket.querySelector('.pail');
    if (pail) {
      for (let i = 0; i < 2; i++) {
        const damp = document.createElement('span');
        damp.className = 'damp';
        damp.style.left = `${(12 + rnd() * 62).toFixed(1)}%`;
        damp.style.width = `${(10 + rnd() * 12).toFixed(1)}%`;
        damp.style.height = `${(22 + rnd() * 26).toFixed(1)}%`;
        pail.appendChild(damp);
      }
      for (let i = 0; i < 3; i++) {
        const streak = document.createElement('span');
        streak.className = 'streak';
        streak.style.left = `${(14 + rnd() * 68).toFixed(1)}%`;
        streak.style.height = `${(12 + rnd() * 26).toFixed(1)}%`;
        pail.appendChild(streak);
      }
    }
  }

  function seedSpores() {
    if (reduce || !stage) return;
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
