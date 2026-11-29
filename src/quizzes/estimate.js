// Schätzfrage: Zahl eintippen, richtig ist alles innerhalb von target ± tolerance (z. B. 20 ± 10 % = 18 bis 22).
// Zu niedrig / zu hoch wird dem Spieler gesagt. "1,5 Jahre" wird als 18 (Monate) gelesen.
function parse(input) {
  const m = input.replace(',', '.').match(/-?\d+(\.\d+)?/);
  if (!m) return null;
  const value = parseFloat(m[0]);
  return /jahr/i.test(input) ? value * 12 : value;
}

export async function runEstimate(ui, house) {
  const { quiz, npc } = house;
  const lo = quiz.target * (1 - quiz.tolerance) - 1e-9;
  const hi = quiz.target * (1 + quiz.tolerance) + 1e-9;
  for (;;) {
    const answer = await ui.ask(npc.name, `${quiz.question}\n(Zahl eintippen, Esc = später wiederkommen)`);
    if (answer === null) return false;
    const value = parse(answer);
    if (value === null) { await ui.say(npc.name, 'Das ist keine Zahl. Gib eine Schätzung als Zahl ein!'); continue; }
    if (value < lo) await ui.say(npc.name, 'Zu niedrig! Schätz noch einmal.');
    else if (value > hi) await ui.say(npc.name, 'Zu hoch! Schätz noch einmal.');
    else return true;
  }
}
