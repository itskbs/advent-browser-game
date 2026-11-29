// Frage mit Antwortmöglichkeiten. Liefert true, wenn gelöst, false wenn der Spieler später wiederkommt.
// Optionen sind Strings oder { text, reply } (reply = Kommentar des NPCs, wenn diese falsche Option gewählt wird).
// Mit quiz.lockOnWrong ist das Haus nach einer falschen Antwort bis morgen gesperrt (nicht beim erneuten Spielen).
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export async function runChoice(ui, house, ctx) {
  const { quiz, npc } = house;
  const options = [...quiz.options.map((o) => o.text ?? o), 'Ich komme später wieder'];
  const later = options.length - 1;
  for (;;) {
    const i = await ui.choose(npc.name, quiz.question, options);
    if (i === later) return false;
    if (i === quiz.answer) return true;

    const reply = quiz.options[i].reply;
    if (quiz.lockOnWrong && ctx.canLock) {
      if (reply) await ui.say(npc.name, reply);
      await ui.say(npc.name, 'Leider falsch! Das Rätsel ist für heute gesperrt. Komm morgen wieder und versuch es noch einmal.');
      ctx.lockTomorrow();
      return false;
    }
    await ui.say(npc.name, reply ?? pick(house.wrong));
  }
}
