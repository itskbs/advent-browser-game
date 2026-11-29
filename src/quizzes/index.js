import { NOW, CHEAT } from '../config.js';
import { runChoice } from './choice.js';
import { runText } from './text.js';
import { runTextThenChoice } from './textThenChoice.js';
import { runEstimate } from './estimate.js';
import { runSudoku } from './sudoku.js';
import { runChess } from './chess.js';
import { runCode } from './code.js';

// Neuer Quiz-Typ (kreuzwort ...): Modul schreiben und hier eintragen.
// Signatur: async (ui, house, ctx) => boolean  (true = gelöst)
const QUIZ_TYPES = {
  choice: runChoice, text: runText, textThenChoice: runTextThenChoice, estimate: runEstimate,
  sudoku: runSudoku, chess: runChess, code: runCode,
};

const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tomorrow = () => { const d = new Date(NOW); d.setDate(d.getDate() + 1); return isoDate(d); };

export async function runHouse(ui, house, state) {
  const { npc } = house;
  const replay = !!state.solved[house.day];

  // Gesperrt bis morgen nach einer falschen Antwort (nur beim ersten Lösen, nicht im Cheat-Modus)
  const until = state.locks[house.day];
  if (!replay && !CHEAT && until && isoDate(NOW) < until) {
    await ui.say(npc.name, 'Heute habe ich leider keine Zeit mehr für dich. Komm morgen wieder, dann darfst du es noch einmal versuchen.');
    return;
  }

  if (replay) {
    await ui.say(npc.name, 'Ah, du schon wieder! Du hast mein Rätsel ja schon gelöst. Wenn du magst, probier es gern noch mal. Diesmal zählt es aber nicht.');
  }
  for (const line of house.story) await ui.say(npc.name, line);

  const ctx = {
    replay,
    canLock: !replay && !CHEAT,
    locked: false,
    lockTomorrow() { ctx.locked = true; state.lockDay(house.day, tomorrow()); },
  };
  const run = QUIZ_TYPES[house.quiz.type];
  const solved = run ? await run(ui, house, ctx) : false;
  if (!solved) {
    if (!ctx.locked) await ui.say(npc.name, 'Kein Stress! Komm einfach wieder, wenn du bereit bist.');
    return;
  }

  await ui.say(npc.name, house.win);
  // Erst nach Enter öffnen, damit der Browser den neuen Tab als Reaktion auf die Taste zulässt
  if (house.quiz.openUrl) window.open(house.quiz.openUrl, '_blank');

  if (replay) {
    await ui.say(npc.name, 'Das war richtig, aber der Buchstabe steht ja schon in deiner Leiste. Hier noch einmal zur Erinnerung:', { letter: house.letter });
    return;
  }
  state.solve(house.day);
  await ui.say(npc.name, 'Dein Lösungsbuchstabe für das 24. Türchen lautet:', { letter: house.letter });
  await ui.say(npc.name, 'Merk ihn dir gut – er steht auch oben in deiner Buchstabenleiste.');
}
