const normalize = (s) => s.toLowerCase().trim().replace(/[.!?\s]+$/g, '').replace(/\s+/g, ' ');
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Freitext mit begrenzten Versuchen (quiz.maxTries). Danach gibt es eine Auswahl (quiz.fallbackOptions,
// richtige Antwort = fallbackAnswer). Der Versuchszähler gilt nur für diesen Besuch.
export async function runTextThenChoice(ui, house) {
  const { quiz, npc } = house;
  const accept = quiz.accept.map(normalize);

  for (let tries = 0; tries < quiz.maxTries; tries++) {
    const left = quiz.maxTries - tries;
    const answer = await ui.ask(npc.name, `${quiz.question}\n(Noch ${left} ${left === 1 ? 'Versuch' : 'Versuche'}, Esc = später wiederkommen)`);
    if (answer === null) return false;
    if (accept.includes(normalize(answer))) return true;
    if (tries < quiz.maxTries - 1) await ui.say(npc.name, pick(house.wrong));
  }

  await ui.say(npc.name, quiz.fallbackIntro);
  const options = [...quiz.fallbackOptions, 'Ich komme später wieder'];
  for (;;) {
    const i = await ui.choose(npc.name, quiz.question, options);
    if (i === options.length - 1) return false;
    if (i === quiz.fallbackAnswer) return true;
    await ui.say(npc.name, pick(house.wrong));
  }
}
