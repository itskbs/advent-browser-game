// Scherz-Popup nach dem Finale: schreiend bunte Fake-Werbung für "Version 2 für 2027". Es wird nichts gekauft,
// der Kaufen-Button zeigt nur eine Pointe. Blinken ist auf ~2 Hz begrenzt und entfällt bei prefers-reduced-motion.
const SLOGANS = ['🔥 HEISSES ANGEBOT 🔥', '⚡ NUR HEUTE ⚡', '🎁 SENSATIONELL 🎁', '💥 KRASS GÜNSTIG 💥', '⭐ LETZTE CHANCE ⭐'];

function startNoise() {
  let ac;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return () => {}; }
  const beep = (f, dur, type = 'square', vol = 0.05) => {
    try {
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch { /* Ton ist optional */ }
  };
  const notes = [880, 1174.7, 659.3, 1318.5, 987.8];
  let i = 0;
  const id = setInterval(() => { beep(notes[i++ % notes.length], 0.12); if (i % 4 === 0) beep(220, 0.2, 'sawtooth', 0.04); }, 260);
  return (kaching) => {
    clearInterval(id);
    if (kaching) { beep(1568, 0.15, 'triangle', 0.1); setTimeout(() => beep(2093, 0.5, 'triangle', 0.1), 130); }
    setTimeout(() => { try { ac.close(); } catch { /* ignorieren */ } }, 800);
  };
}

export function showAdPopup() {
  return new Promise((resolve) => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const root = document.createElement('div');
    root.id = 'ad-popup';
    if (reduce) root.classList.add('calm');
    root.innerHTML =
      '<div class="ad-window" role="dialog" aria-label="Werbung">' +
      '<div class="ad-bar"><span>🎄 WichtelShop.exe</span><button class="ad-x" type="button" aria-label="Schließen">✕</button></div>' +
      '<div class="ad-body">' +
      '<div class="ad-slogan"></div>' +
      '<h2>Version 2 für 2027</h2>' +
      '<div class="ad-price"><s>199$</s> <b>NUR 99$!</b></div>' +
      '<div class="ad-timer">Angebot endet in <b>00:59</b></div>' +
      '<button class="ad-buy" type="button">JETZT KAUFEN!!!</button>' +
      '<button class="ad-no" type="button">Nein danke, ich bin schon beschenkt</button>' +
      '<div class="ad-small">* Dies ist ein Scherz. Es wird nichts abgebucht.</div>' +
      '</div></div>';
    document.body.appendChild(root);

    const win = root.querySelector('.ad-window'), slogan = root.querySelector('.ad-slogan'), timer = root.querySelector('.ad-timer b');
    const x = root.querySelector('.ad-x');
    const stopNoise = startNoise();
    let s = 0, secs = 59, dodges = 0;
    slogan.textContent = SLOGANS[0];
    const tick = setInterval(() => { slogan.textContent = SLOGANS[++s % SLOGANS.length]; }, 500);
    const clock = setInterval(() => { secs = secs > 0 ? secs - 1 : 59; timer.textContent = `00:${String(secs).padStart(2, '0')}`; }, 1000);

    // Das X flieht ein paar Mal vor der Maus, bevor es sich erwischen lässt
    x.addEventListener('mouseenter', () => {
      if (reduce || dodges >= 4) return;
      dodges++;
      x.style.transform = `translate(${(Math.random() - 0.5) * 160}px, ${40 + Math.random() * 80}px)`;
    });

    function close(kaching, msg) {
      clearInterval(tick); clearInterval(clock); stopNoise(kaching);
      window.removeEventListener('keydown', onKey, true);
      if (msg) {
        win.querySelector('.ad-body').innerHTML = `<h2>${msg}</h2>`;
        setTimeout(() => { root.remove(); resolve(); }, 2200);
      } else { root.remove(); resolve(); }
    }
    function onKey(e) {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
    }
    window.addEventListener('keydown', onKey, true);
    x.addEventListener('click', () => close(false));
    root.querySelector('.ad-no').addEventListener('click', () => close(false));
    root.querySelector('.ad-buy').addEventListener('click', () => close(true, 'Spaß! 😄<br>Nichts wurde abgebucht.<br>Frohe Weihnachten!'));
  });
}
