// Bildschirm-Steuerung für Touch-Geräte: Steuerkreuz (links) und A-Taste (rechts) erzeugen dieselben
// Tastenereignisse wie die Tastatur, damit Spiel und Dialoge unverändert funktionieren.
// Aktiv auf Geräten mit Touch als Hauptzeiger oder mit ?touch in der URL (zum Testen am Desktop).
export const isTouch = (() => {
  try { return matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch'); } catch { return false; }
})();

// Schon beim Laden setzen, damit auch Login und Intro die Touch-Texte zeigen
if (isTouch) document.documentElement.classList.add('touch');

const DIRS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

export function initTouchControls() {
  if (!isTouch) return { setActive() {} };

  const root = document.createElement('div');
  root.id = 'touch';
  root.className = 'off';
  root.innerHTML =
    '<div class="dpad" aria-label="Steuerkreuz"><i class="up">▲</i><i class="left">◀</i><i class="right">▶</i><i class="down">▼</i></div>' +
    '<button type="button" class="abtn" aria-label="Sprechen">A</button>';
  document.body.appendChild(root);
  root.addEventListener('contextmenu', (e) => e.preventDefault());

  const pressed = new Set();
  const fire = (type, key) => window.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
  const press = (key) => { if (!pressed.has(key)) { pressed.add(key); fire('keydown', key); } };
  const release = (key) => { if (pressed.delete(key)) fire('keyup', key); };
  const releaseAll = () => [...pressed].forEach(release);

  // Steuerkreuz: Richtung aus der Fingerposition, der Finger darf wandern (auch diagonal)
  const dpad = root.querySelector('.dpad');
  let dpadPointer = null;
  const DEAD = 0.28;
  function updateDpad(e) {
    const r = dpad.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const ax = Math.abs(x), ay = Math.abs(y);
    const want = {
      ArrowLeft: x < -DEAD && ax > 0.45 * ay,
      ArrowRight: x > DEAD && ax > 0.45 * ay,
      ArrowUp: y < -DEAD && ay > 0.45 * ax,
      ArrowDown: y > DEAD && ay > 0.45 * ax,
    };
    for (const k of DIRS) (want[k] ? press : release)(k);
  }
  const endDpad = (e) => {
    if (e.pointerId !== dpadPointer) return;
    dpadPointer = null;
    for (const k of DIRS) release(k);
  };
  dpad.addEventListener('pointerdown', (e) => { e.preventDefault(); try { dpad.setPointerCapture(e.pointerId); } catch { /* nicht kritisch */ } dpadPointer = e.pointerId; updateDpad(e); });
  dpad.addEventListener('pointermove', (e) => { if (e.pointerId === dpadPointer) updateDpad(e); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) dpad.addEventListener(type, endDpad);

  const abtn = root.querySelector('.abtn');
  abtn.addEventListener('pointerdown', (e) => { e.preventDefault(); abtn.classList.add('down'); press('Enter'); });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) abtn.addEventListener(type, () => { abtn.classList.remove('down'); release('Enter'); });

  let active = false;
  return {
    // Ausgeblendet, solange ein Dialog offen ist oder das Spiel gesperrt ist
    setActive(on) {
      if (on === active) return;
      active = on;
      root.classList.toggle('off', !on);
      if (!on) releaseAll();
    },
  };
}
