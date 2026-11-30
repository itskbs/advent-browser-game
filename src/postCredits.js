// Abspann nach dem Finale: schneebedeckter Hintergrund, scrollende Credits, "Stille Nacht" (Franz Xaver Gruber, 1818,
// gemeinfrei) als sanfter Synthesizer-Klang und am Ende "Thanks for playing.". Esc springt zum Schlussbild,
// Enter/Klick beendet. Bei prefers-reduced-motion scrollt nichts automatisch.
const SONG = [ // [Frequenz in Hz, Länge in Achteln], 6/8-Takt
  [392, 3], [440, 1], [392, 2], [329.63, 6], [392, 3], [440, 1], [392, 2], [329.63, 6],
  [587.33, 4], [587.33, 2], [493.88, 6], [523.25, 4], [523.25, 2], [392, 6],
  [440, 4], [440, 2], [523.25, 3], [493.88, 1], [440, 2], [392, 3], [440, 1], [392, 2], [329.63, 6],
  [440, 4], [440, 2], [523.25, 3], [493.88, 1], [440, 2], [392, 3], [440, 1], [392, 2], [329.63, 6],
  [587.33, 4], [587.33, 2], [698.46, 3], [587.33, 1], [493.88, 2], [523.25, 6], [659.25, 6],
  [523.25, 2], [392, 2], [329.63, 2], [392, 3], [349.23, 1], [293.66, 2], [261.63, 6],
];
const EIGHTH = 0.3; // Sekunden
const SONG_SECONDS = SONG.reduce((sum, [, n]) => sum + n, 0) * EIGHTH + 2;
const SPEED = 120; // Scrollgeschwindigkeit in px/s

function createMusic() {
  let ac, master, timer, stopped = false;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.16; master.connect(ac.destination);
  } catch { return { stop() {} }; }

  const note = (freq, start, len) => {
    for (const [mult, type, vol] of [[1, 'triangle', 0.9], [0.5, 'sine', 0.35]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq * mult;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, start + len);
      o.connect(g).connect(master); o.start(start); o.stop(start + len + 0.05);
    }
  };
  const playOnce = () => {
    let t = ac.currentTime + 0.2;
    for (const [freq, eighths] of SONG) { note(freq, t, eighths * EIGHTH * 0.95); t += eighths * EIGHTH; }
  };
  playOnce();
  timer = setInterval(() => { if (!stopped) playOnce(); }, SONG_SECONDS * 1000);

  return {
    stop(fadeSeconds = 3) {
      stopped = true; clearInterval(timer);
      try {
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setValueAtTime(master.gain.value, ac.currentTime);
        master.gain.linearRampToValueAtTime(0.0001, ac.currentTime + fadeSeconds);
        setTimeout(() => ac.close().catch(() => {}), fadeSeconds * 1000 + 300);
      } catch { /* ignorieren */ }
    },
  };
}

export function snow(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, flakes = [], id = 0;
  const fit = () => {
    w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight;
    flakes = Array.from({ length: Math.floor(w * h / 9000) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2, v: 20 + Math.random() * 40, d: Math.random() * 6 }));
  };
  fit(); window.addEventListener('resize', fit);
  let last = performance.now();
  const loop = (now) => {
    const dt = (now - last) / 1000; last = now;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (const f of flakes) {
      f.y += f.v * dt; f.x += Math.sin(f.y / 40 + f.d) * 12 * dt;
      if (f.y > h) { f.y = -4; f.x = Math.random() * w; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.3); ctx.fill();
    }
    id = requestAnimationFrame(loop);
  };
  id = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(id); window.removeEventListener('resize', fit); };
}

export function showPostCredits({ npcNames = [] } = {}) {
  return new Promise((resolve) => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const cast = [...new Set(npcNames)].map((n) => `<div class="pc-line">${n}</div>`).join('');
    const root = document.createElement('div');
    root.id = 'postcredits';
    if (reduce) root.classList.add('calm');
    root.innerHTML =
      '<canvas></canvas>' +
      '<div class="pc-scroll"><div class="pc-content">' +
      '<h1>Wichteldorf von Cäci</h1><div class="pc-sub">Ein Adventskalender in 23 Türchen</div>' +
      '<div class="pc-role">Hauptrolle</div><div class="pc-line">Du</div>' +
      '<div class="pc-role">Mit (in der Reihenfolge der Türchen)</div>' + cast +
      '<div class="pc-role">Musik</div><div class="pc-line">„Stille Nacht, heilige Nacht“</div><div class="pc-small">Franz Xaver Gruber, 1818 · gemeinfrei · live im Browser gespielt</div>' +
      '<div class="pc-small pc-gap">Bei den Dreharbeiten kam kein Umzugskarton zu Schaden.</div>' +
      '</div></div>' +
      '<div class="pc-end" hidden><div class="pc-thanks">Thanks for playing.</div><div class="pc-hint">Enter oder Klick zum Beenden</div></div>';
    document.body.appendChild(root);

    const stopSnow = snow(root.querySelector('canvas'));
    const music = createMusic();
    const scroll = root.querySelector('.pc-scroll'), content = root.querySelector('.pc-content'), end = root.querySelector('.pc-end');
    let atEnd = false;

    function showEnd() {
      if (atEnd) return;
      atEnd = true;
      scroll.hidden = true; end.hidden = false;
      music.stop(4);
    }
    if (reduce) {
      scroll.classList.add('manual');
      content.insertAdjacentHTML('beforeend', '<button type="button" class="pc-skip">Weiter</button>');
      content.querySelector('.pc-skip').addEventListener('click', showEnd);
    } else {
      const distance = content.offsetHeight + window.innerHeight;
      content.style.setProperty('--pc-from', `${window.innerHeight}px`);
      content.style.setProperty('--pc-to', `-${content.offsetHeight}px`);
      content.style.animation = `pc-scroll ${distance / SPEED}s linear forwards`;
      content.addEventListener('animationend', showEnd);
    }

    function close() {
      window.removeEventListener('keydown', onKey, true);
      stopSnow(); music.stop(0.5); root.remove(); resolve();
    }
    function onKey(e) {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); atEnd ? close() : showEnd(); }
      else if (atEnd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); close(); }
    }
    window.addEventListener('keydown', onKey, true);
    root.addEventListener('click', () => { if (atEnd) close(); });
  });
}
