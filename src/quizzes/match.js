// Gemeinsamer Antwortvergleich für Freitext-Rätsel.
// Eine Eingabe gilt als richtig, wenn sie eine der akzeptierten Antworten als ganzes Wort (oder
// ganze Wortfolge) enthält: "Ein Taxi!" ist richtig wegen "taxi", "113" ist keine 13.
// Groß-/Kleinschreibung, Satzzeichen, Bindestriche und Umlaute (ö = oe) spielen keine Rolle.
export const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export function matches(input, accept) {
  const padded = ` ${norm(input)} `;
  return accept.some((a) => {
    const n = norm(a);
    return n !== '' && padded.includes(` ${n} `);
  });
}
