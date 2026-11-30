import { matches } from './match.js';

// Freitext-Antwort (Rätsel, Zahl, Wort). Esc = später wiederkommen.
// Richtig ist jede Eingabe, die eine akzeptierte Antwort als ganzes Wort enthält (siehe match.js).
// Optional (Fehlversuche werden pro Gerät in localStorage gezählt):
//   quiz.hints = [{ after: 5, text }]  zeigt den Hinweis sofort nach dem N-ten Fehlversuch und bei jedem späteren Besuch.
//   quiz.hint + quiz.hintAfter         zeigt den Hinweis erst beim nächsten Besuch (der N-te Fehlversuch beendet die Runde).
const read = (key) => { try { return Number(localStorage.getItem(key) || 0); } catch { return 0; } };
const write = (key, n) => { try { localStorage.setItem(key, n); } catch { /* ignorieren */ } };

export async function runText(ui, house, ctx) {
  const { quiz, npc } = house;
  const hints = quiz.hints ?? [];
  const key = `attempts-${house.day}`;
  let attempts = quiz.hintAfter || hints.length ? read(key) : 0;

  if (quiz.hint && attempts >= quiz.hintAfter) await ui.say(npc.name, quiz.hint);
  for (const h of hints) if (attempts >= h.after) await ui.say(npc.name, `Hinweis: ${h.text}`);

  for (;;) {
    const answer = await ui.ask(npc.name, `${quiz.question}\n(Antwort eintippen, Esc = später wiederkommen)`);
    if (answer === null) return false;
    if (matches(answer, quiz.accept)) return true;

    if (quiz.hintAfter || hints.length) {
      attempts++;
      write(key, attempts);
      if (quiz.hintAfter && attempts === quiz.hintAfter) {
        await ui.say(npc.name, 'Puh, keine Sorge – komm doch ein andermal nochmal vorbei, dann helfe ich dir mit einem Hinweis.');
        return false;
      }
    }
    await ui.say(npc.name, house.wrong[Math.floor(Math.random() * house.wrong.length)]);
    for (const h of hints) if (attempts === h.after) await ui.say(npc.name, `Hinweis: ${h.text}`);
  }
}
