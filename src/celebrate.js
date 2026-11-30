// Großes Finale nach dem Öffnen des letzten Türchens: Vollbild-Feuerwerk, Konfetti, Emoji-Regen,
// Bildschirmwackeln, tanzende Buchstaben und eine kleine Fanfare. Löst auf, wenn der Spieler weiterklickt.
const COLORS = ['#ffd85a', '#ff6b6b', '#6bd5ff', '#8cff6b', '#d68cff', '#ffffff', '#ff9f43'];
const EMOJI = ['🎁', '⭐', '🎄', '🔔', '❄️', '🍪', '🦌', '🎅'];
const TITLE = 'FROHE WEIHNACHTEN!';
const MIN_MS = 3000; // so lange kann man das Finale nicht wegklicken
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function startAudio() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ac.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const t = t0 + i * 0.14, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.45);
    });
    return ac;
  } catch { return null; }
}

function pop(ac) {
  if (!ac) return;
  try {
    const len = Math.floor(ac.sampleRate * 0.18), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buf; g.gain.value = 0.12; src.connect(g).connect(ac.destination); src.start();
  } catch { /* Ton ist optional */ }
}

export function celebrate() {
  return new Promise((resolve) => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const app = document.getElementById('app');
    const root = document.createElement('div');
    root.id = 'finale';
    if (reduce) root.classList.add('calm');
    root.innerHTML =
      '<canvas></canvas><div class="finale-text"><div class="finale-gift">🎁</div>' +
      `<h1>${[...TITLE].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</h1>` +
      '<p>Du hast alle Rätsel gelöst, das große Türchen ist offen!</p>' +
      '<button type="button" disabled>Weiter ▶</button></div>';
    document.body.appendChild(root);
    if (!reduce) { app?.classList.add('finale-shake'); setTimeout(() => app?.classList.remove('finale-shake'), 1600); }

    const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
    const btn = root.querySelector('button');
    let w = 0, h = 0, dpr = 1;
    const fit = () => {
      dpr = window.devicePixelRatio || 1; w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit(); window.addEventListener('resize', fit);

    const ac = startAudio();
    const rockets = [], sparks = [], confetti = [], emoji = [];
    const scale = reduce ? 0.3 : 1;

    const explode = (x, y) => {
      pop(ac);
      const color = pick(COLORS), n = Math.floor(70 * scale) + 10;
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), v = rand(1, 7) * (Math.random() < 0.3 ? 1.6 : 1);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(50, 95), age: 0, color: Math.random() < 0.7 ? color : pick(COLORS) });
      }
    };
    const launch = () => rockets.push({ x: rand(w * 0.1, w * 0.9), y: h, vy: -rand(9, 15), targetY: rand(h * 0.12, h * 0.5) });

    let last = performance.now(), start = last, nextRocket = 0, running = true, frameId = 0;
    function loop(now) {
      if (!running) return;
      const dt = Math.min(2, (now - last) / 16.7); last = now;
      const t = now - start;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(8, 10, 34, 0.22)';
      ctx.fillRect(0, 0, w, h);

      if (t > nextRocket) { launch(); if (Math.random() < 0.5) launch(); nextRocket = t + rand(150, 420) / (reduce ? 0.4 : 1); }
      for (let i = 0; i < Math.ceil(5 * scale); i++) {
        confetti.push({ x: rand(0, w), y: -10, vx: rand(-1, 1), vy: rand(2, 5), rot: rand(0, 6.3), vr: rand(-0.3, 0.3), size: rand(6, 12), color: pick(COLORS) });
      }
      if (Math.random() < 0.18 * scale) emoji.push({ x: rand(0, w), y: -40, vy: rand(2, 5), size: rand(24, 56), ch: pick(EMOJI), rot: rand(-0.6, 0.6), vr: rand(-0.04, 0.04) });

      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.y += r.vy * dt; r.vy += 0.12 * dt;
        ctx.fillStyle = '#ffe9a0'; ctx.fillRect(r.x - 1.5, r.y, 3, 10);
        if (r.y <= r.targetY || r.vy > -1) { explode(r.x, r.y); rockets.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.09 * dt; s.vx *= 0.985;
        if (s.age > s.life) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = 1 - s.age / s.life; ctx.fillStyle = s.color; ctx.fillRect(s.x, s.y, 3, 3);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i]; c.x += (c.vx + Math.sin(c.y / 30)) * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
        if (c.y > h + 20) { confetti.splice(i, 1); continue; }
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color; ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2); ctx.restore();
      }
      for (let i = emoji.length - 1; i >= 0; i--) {
        const e = emoji[i]; e.y += e.vy * dt; e.rot += e.vr * dt;
        if (e.y > h + 60) { emoji.splice(i, 1); continue; }
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.font = `${e.size}px serif`; ctx.textAlign = 'center'; ctx.fillText(e.ch, 0, 0); ctx.restore();
      }
      if (t > MIN_MS && btn.disabled) btn.disabled = false;
      frameId = requestAnimationFrame(loop);
    }
    ctx.fillStyle = '#080a22'; ctx.fillRect(0, 0, w, h);
    frameId = requestAnimationFrame(loop);

    function done() {
      if (btn.disabled) return;
      running = false; cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', fit);
      root.remove(); app?.classList.remove('finale-shake');
      try { ac?.close(); } catch { /* ignorieren */ }
      resolve();
    }
    // Capture + stopImmediatePropagation: die Taste soll nicht auch das Spiel steuern
    function onKey(e) {
      e.stopImmediatePropagation(); e.preventDefault();
      if (['Enter', ' ', 'Escape', 'e', 'E'].includes(e.key)) done();
    }
    window.addEventListener('keydown', onKey, true);
    btn.addEventListener('click', done);
  });
}
