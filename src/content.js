import { SOLUTION, LETTER_ORDER, DAYS } from './config.js';

// Alle Texte sind vorerst Platzhalter. Ein Haus ersetzt man, indem man seinen Eintrag in REAL überschreibt.
const NPC_NAMES = [
  'Bäcker Brösel', 'Rentier-Rudi', 'Oma Zimtstern', 'Förster Fichtel', 'Elfe Glitzer', 'Nikolaus Nepomuk',
  'Schneefrau Frieda', 'Postbote Pauli', 'Kerzenmacher Kasimir', 'Wichtel Wuschel', 'Lebkuchen-Lotte', 'Eisbär Bruno',
  'Tüftler Theo', 'Sternsinger Sven', 'Glöckner Gustav', 'Pfefferkuchen-Paula', 'Christbaum-Charlie',
  'Märchenerzählerin Mia', 'Schlittenfahrer Sepp', 'Strickliesel Liesl', 'Mondfee Luna', 'Wunschzettel-Walter', 'Engel Emma',
];

const TUNICS = ['#c0392b', '#2e7d32', '#1565c0', '#8e44ad', '#d35400', '#00838f', '#6d4c41', '#ad1457'];

const INTROS = [
  (d) => `Oh, ein Besucher! Willkommen bei mir. Heute ist der ${d}. Dezember, da ist im Dorf einiges los.`,
  (d) => `Hallo, hallo! Ich habe schon auf dich gewartet. Das ${d}. Türchen ist mein Türchen!`,
  (d) => `Psst, komm rein, es zieht! Dezember ${d} – und ich habe das Gefühl, du kannst gut knobeln.`,
  (d) => `Schön, dass du da bist! Fast hätte ich den ${d}. Dezember verschlafen. Wo war ich stehen geblieben?`,
];
const STORIES = [
  'Letzte Nacht hat jemand alle Kekse aus meiner Dose gestohlen. Ich habe einen Verdacht, aber keinen Beweis.',
  'Mein Schlitten steckt seit Tagen im Schnee fest. Zum Glück habe ich ja noch Zeit zum Rätseln.',
  'Der Wind hat mir den Wunschzettel aus der Hand gerissen. Er flog bis zum Kirchturm!',
  'Ich zähle schon die Tage bis zum großen Fest. Und dabei verzähle ich mich ständig.',
];

const WRONG = [
  'Hm, das stimmt leider nicht. Versuch es noch einmal!',
  'Knapp daneben ist auch vorbei. Probier es nochmal!',
  'Nein, nein. Denk noch einmal in Ruhe nach.',
];

const PLACEHOLDER_KINDS = ['Sudoku', 'Kreuzworträtsel', 'Schachpuzzle', 'Logikrätsel', 'Bilderrätsel'];

// Echte Rätsel für die Häuser. Optionale Felder pro Eintrag: npcName, story, win, skin (Hautton), decor (Raumdeko).
const REAL = {
  1: {
    type: 'choice',
    npcName: 'Bürgermeister',
    story: [
      'Hey, da bist du ja endlich! Willkommen im Weihnachtsdorf von Cäci! Ich bin heute dein erstes Rätsel für das Lösungswort. Auf deiner Reise bis zum 24. Dezember laufen dir verschiedene Rätsel über den Weg.',
      'Wir fangen heute einfach an:\nUnter manchen Bedingungen lernt man Menschen erst so richtig kennen. Manchmal ist das positiv, manchmal negativ, manchmal aber auch ekelhaft.',
    ],
    question: 'Was würdest du sagen ist die perfekte Menge an BurgerPattys auf einen Burger?',
    options: [
      { text: 'A: 2', reply: 'Zwei Pattys: vermutlich die perfekte Balance mit allen Komponenten des Burgers. Aber das ist nicht die Antwort, die ich suche!' },
      { text: 'B: 3', reply: 'Drei Pattys: slightly unbalanced, aber noch okay. Trotzdem nicht meine Antwort!' },
      { text: 'C: 4', reply: 'Vier Pattys? Hmm, okay? Nein, das ist es auch nicht.' },
      { text: 'D: 5' },
    ],
    answer: 3,
    win: 'Fünf?! Welcher Perverse würde sich 5 Pattys bestellen? Das ist fast ein halbes Kilo Hackfleisch. Wenn man 2 runter nimmt, dann sind immer noch 3 drauf?! ... Naja. Richtig ist es trotzdem.',
  },
  2: {
    type: 'textThenChoice',
    npcName: 'Spätibesitzer',
    story: [
      'Ey, weeßte noch, wie du Sinje und Kevin det erste Mal in Berlin jetroffen hast?',
      'Erst lecker Burger (mit max. zwee Pattys, allet andere wär krank!) und denn hast du uns am Späti ein Eis ausjegeben.',
    ],
    question: 'Kannste dich noch dran erinnern, welches?',
    accept: ['nogger choc', 'noggerchoc', 'nogger-choc'],
    maxTries: 3,
    fallbackIntro: 'Na, det wird nüscht. Ick helf dir auf die Sprünge: Es war eins von diesen hier.',
    fallbackOptions: ['Flutschfinger', 'NoggerChoc', 'Magnum', 'Calippo Cola'],
    fallbackAnswer: 1,
  },
  3: {
    type: 'chess',
    npcName: 'Cagnus Marlsen',
    story: [
      'Hei Joshua, schön dich hier zu sehen. Ich habe gehört, dass du ein ambitionierter Schachprofi bist. Kannst du mir bei der Stellung helfen?',
    ],
    question: 'Eine harte Nuss: Finde die drei besten Züge.',
    moves: 3,
    board: [
      [null, null, null, null, null, 'bR', 'wQ', null],
      [null, null, 'bK', null, null, null, null, 'wK'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, 'bN', null],
      [null, null, null, null, null, null, null, null],
      [null, 'wQ', null, null, 'wP', null, null, 'wR'],
      ['wN', null, null, null, null, null, null, null],
    ],
    win: 'Danke für deine Hilfe! Ich wünsch dir noch eine gute Reise! Vielleicht laufen wir uns nochmal über den Weg 🙂',
  },
  4: {
    type: 'choice',
    lockOnWrong: true,
    npcName: 'Albert Zweistein',
    story: [
      'Joshua, wie schön! Ich bin Albert Zweistein, der kleine Bruder von dem mit den wilden Haaren. Von mir stammt das berühmte Wichtel-Rätsel, das angeblich nur zwei von hundert Menschen lösen.',
      'Kevin hat mir erzählt, dass du gern knobelst und ungern aufgibst. Das trifft sich gut, denn heute brauchst du beides. Nimm dir ruhig Zettel und Stift, ich verrate es auch niemandem.',
      'Aber Vorsicht: Hier darfst du nur einmal raten. Wer danebenliegt, muss bis morgen warten. Denk also in Ruhe nach, Eile ist etwas für Leute ohne Zettel.',
    ],
    win: 'Krümel, ganz genau! Damit gehörst du offiziell zu den zwei Prozent. Ich sage Kevin Bescheid, dass er dich ab sofort mit Respekt behandeln muss.',
    question:
      'Ein Logikrätsel für Profis: Fünf Wichtel – Flinke, Bimmel, Krümel, Zipfel und Pünktchen – wohnen nebeneinander in den Häusern 1 bis 5 (von links nach rechts). ' +
      'Jeder trägt eine andere Mützenfarbe (orange, grün, blau, gelb, weiß) und backt eine andere Plätzchensorte (Zimtsterne, Vanillekipferl, Spekulatius, Lebkuchen, Butterplätzchen).\n\n' +
      '1. Flinke wohnt im ersten Haus.\n' +
      '2. Wer die orangefarbene Mütze trägt, wohnt direkt neben Flinke.\n' +
      '3. Die grüne Mütze hängt im Haus direkt rechts neben der blauen.\n' +
      '4. Bimmel backt Vanillekipferl.\n' +
      '5. Krümel trägt die gelbe Mütze.\n' +
      '6. Wer Zimtsterne backt, wohnt direkt rechts neben dem Wichtel mit der grünen Mütze.\n' +
      '7. Der Spekulatius-Bäcker trägt Weiß.\n' +
      '8. Pünktchen wohnt nicht neben Flinke.\n' +
      '9. Der Wichtel im mittleren Haus backt Lebkuchen.\n\n' +
      'Wer backt die Zimtsterne? Achtung: Bei einer falschen Antwort musst du bis morgen warten!',
    options: ['a) Zipfel', 'b) Krümel', 'c) Pünktchen'],
    answer: 1,
  },
  5: {
    type: 'text',
    npcName: 'Kevins Philippinische Tante',
    story: [
      'Hi Joshua, kumusta ka? Kevin hatte mich gefragt, welche Farbe die Mütze von Kevins Opa hat.',
      'Kannst du kurz vorbei schauen und nachgucken? Kevins Opa sitzt gerne auf der Terrasse. Hier ist die Adresse: (6°44\'56.9"N 125°22\'04.3"E)',
    ],
    question: 'Welche Farbe hat die Mütze von Kevins Opa?',
    accept: ['rot', 'red'],
  },
  6: {
    type: 'estimate',
    npcName: 'Herr Fritz Box',
    story: [
      'Andreas war damals sehr bedacht, wer Zugang zum WLAN in Kronshausen bekommt.',
      'Ich weiß nicht genau, wie lange es bei dir war, aber bei Kevin war es etwas länger.',
    ],
    question: 'Was glaubst du, wie lange hat es gedauert, bis Kevin Zugang zum WLAN bekommen hat? (In Monaten)',
    target: 20,
    tolerance: 0.1,
  },
  7: {
    type: 'text',
    npcName: 'Herr Anpacken',
    decor: 'cartons',
    story: [
      'Schön dich zu sehen! In den letzten Jahren hast du mit Kevin schon einige Dinge erlebt.',
      'Nichts übertrifft allerdings die gemeinsame Zeit mit eurem liebsten Hobby.',
    ],
    question: 'Welches Hobby ist gemeint?',
    accept: ['umzug', 'umzüge', 'umzuege'],
    hintAfter: 5,
    hint: 'Hinweis: Es gibt nichts Schöneres als Kartons und Waschmaschinen.',
    win: 'Ich wusste, dass ihr es gerne mögt!\n\nHast du zufällig mal bald Zeit? Und kannst du die Gurte für die Waschmaschine mitbringen?',
  },
  8: {
    type: 'sudoku',
    npcName: 'Kota Morinishi',
    story: [
      'Konnichiwa, Joshua! Kevin hat mir erzählt, dass du Zahlenrätsel magst, solange sie nicht aus durchnummerierten Umzugskartons bestehen.',
      'Sudoku kommt übrigens aus Japan, da fühle ich mich quasi zuständig. Zeig mir, dass du genauso ruhig bleibst wie ein Japaner im Berufsverkehr!',
    ],
    question: 'Ein etwas kniffligeres Sudoku: Jede Zahl von 1 bis 9 darf in jeder Zeile, Spalte und jedem 3x3-Block nur einmal vorkommen.',
    puzzle: [
      [5, 0, 4, 6, 7, 8, 0, 1, 2],
      [6, 7, 2, 0, 9, 5, 3, 4, 8],
      [0, 9, 8, 3, 4, 0, 5, 6, 7],
      [8, 5, 0, 7, 6, 1, 4, 2, 0],
      [4, 2, 6, 8, 0, 3, 7, 9, 1],
      [7, 0, 3, 9, 2, 4, 0, 5, 6],
      [9, 6, 1, 0, 3, 7, 2, 8, 4],
      [0, 8, 7, 4, 1, 9, 6, 0, 5],
      [3, 4, 5, 2, 8, 0, 1, 7, 0],
    ],
    solution: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
  },
  9: {
    type: 'chess',
    npcName: 'Fobby Bisher',
    story: [
      'Joshua! Kevin hat mich gewarnt: Du spielst Schach wie andere Leute Möbel schleppen, nämlich mit Gurten, System und einer gewissen Verachtung für den Aufzug.',
      'Ich habe hier eine Stellung, bei der selbst mein Namensvetter Bobby ins Schwitzen käme. Mal sehen, ob du einen kühlen Kopf behältst.',
    ],
    question: 'Ein richtig kniffliges Schachrätsel: Finde die drei besten Züge!',
    moves: 3,
    board: [
      [null, 'wK', null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['bP', null, null, null, null, null, 'bN', null],
      [null, null, 'wP', null, null, 'wR', 'bN', null],
      [null, null, null, null, null, null, null, null],
      ['wP', null, null, null, null, null, 'wR', null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, 'bK', null, null, null, 'wN'],
    ],
  },
  10: {
    type: 'text',
    npcName: 'Jörg Seiffert',
    story: [
      'Moin Joshua, altes Scheißhaus! Du und ick wir lieben ja Curryworscht, wa?!',
      'Bevor dir ein Currywurstfiasko passiert und dir die Currywurst vom Teller rollt und auf dem Boden platscht (Hab gehört, dass das Kevin schonmal in der Kantine passiert ist), brauchen wir eine Pommes Bremse, aber zügig!',
    ],
    question: 'Wie viele Schnitte braucht die Wurst dafür?',
    accept: ['13', 'dreizehn'],
  },
  11: {
    type: 'text',
    npcName: 'Oppenheimer',
    story: [
      'Hallo mein Freund! Ich habe gehört, dass du auch ein großer Erfinder, Entdecker und Ingenieur bist?',
      'In meinen Kreisen redet man viel über eine von deinen Entdeckungen... Du hast einfach nicht aufgehört, bis die Erfindung quer durch den ganzen Raum ging!',
    ],
    question:
      'Mit welchen Gegenständen hast du die Maschine nochmal gebaut?\n' +
      'Mein hochachtungsvoller Kollege Kevin hat dir dazu am 11.09.2023 ein Bild geschickt.',
    accept: ['strohhalm', 'strohhalme'],
  },
  12: {
    type: 'code',
    npcName: 'Klaus Code',
    story: [
      'Moin Joshua! Kevin hat mir verraten, dass du Geheimbotschaften liebst, solange sie nicht im WLAN-Passwort-Zettel von Kronshausen stehen.',
      'Ich habe dir eine Nachricht hinterlassen, aber ich war vorsichtig und habe sie verschlüsselt. Mit einem Verfahren, das schon Cäsar benutzt haben könnte.',
    ],
    question: 'Der Hinweis wurde mit ROT13 verschlüsselt. Entschlüssle: JRE QNF YVRFG VFG OYBRQ',
    accept: ['wer das liest ist bloed', 'wer das liest ist blöd', 'wer das liest ist blod'],
  },
  13: {
    type: 'sudoku',
    npcName: '(Quer-)Denker Daniel',
    story: [
      'Na, wenn das nicht Joshua ist! Ich habe dich schon erwartet. Bei dir weiß man ja nie, ob du quer denkst oder einfach nur quer parkst.',
      'Man erzählt sich, dass du und Kevin schon so manches Mal um die Ecke gedacht habt, vor allem beim Kistenschleppen. Dann schaffst du das hier bestimmt auch.',
    ],
    question: 'Noch ein Sudoku, diesmal etwas schwerer: Jede Zahl von 1 bis 9 darf in jeder Zeile, Spalte und jedem 3x3-Block nur einmal vorkommen.',
    puzzle: [
      [7, 0, 6, 8, 9, 1, 0, 3, 4],
      [0, 0, 0, 0, 2, 0, 5, 0, 1],
      [3, 0, 1, 5, 6, 4, 7, 8, 9],
      [1, 0, 0, 9, 0, 3, 6, 0, 5],
      [6, 4, 0, 0, 7, 5, 0, 2, 0],
      [9, 3, 0, 2, 0, 6, 1, 0, 0],
      [0, 8, 0, 7, 0, 9, 4, 0, 0],
      [0, 1, 9, 0, 0, 2, 8, 0, 0],
      [0, 0, 7, 0, 0, 8, 3, 0, 2],
    ],
    solution: [
      [7, 5, 6, 8, 9, 1, 2, 3, 4],
      [8, 9, 4, 3, 2, 7, 5, 6, 1],
      [3, 2, 1, 5, 6, 4, 7, 8, 9],
      [1, 7, 2, 9, 8, 3, 6, 4, 5],
      [6, 4, 8, 1, 7, 5, 9, 2, 3],
      [9, 3, 5, 2, 4, 6, 1, 7, 8],
      [2, 8, 3, 7, 5, 9, 4, 1, 6],
      [4, 1, 9, 6, 3, 2, 8, 5, 7],
      [5, 6, 7, 4, 1, 8, 3, 9, 2],
    ],
  },
  14: {
    type: 'text',
    npcName: 'Kunde im Frisörstuhl',
    story: [
      'Du betrittst den Frisörsalon. Auf dem Stuhl sitzt ein Kunde und starrt unschlüssig in den Spiegel.',
      'Du sprichst ihn an und fragst, ob du helfen kannst. Er erzählt, dass er sich einfach nicht entscheiden kann, welche Frisur er haben möchte. ' +
        'Er sagt: „Ich möchte eine Hipster-Frisur aus der Mitte/Ende der 2010er-Jahre. Man soll sehen, dass ich ein junger, urbaner Mann in einem kreativen Beruf bin.“',
      'Vielleicht hast du ja eine Idee …',
    ],
    question: 'Welche Frisur schlägst du ihm vor?',
    accept: ['man bun', 'manbun'],
  },
  15: {
    type: 'chess',
    npcName: 'Karry Gasparov',
    story: [
      'Joshua! Schachmatt, du bist pünktlich. Ich habe gehört, du schiebst Bauern schneller als Kevin Umzugskartons.',
      'Heute wird es ernst: Ich habe eine Stellung, bei der selbst Kevin Schnappatmung bekommt. Mal sehen, ob du kühlen Kopf behältst.',
    ],
    question: 'Das schwerste Schachrätsel: viele Figuren, nur ein Weg. Finde die drei besten Züge!',
    moves: 3,
    board: [
      [null, null, null, null, null, null, null, 'wQ'],
      ['bR', null, null, null, null, null, null, null],
      [null, null, null, null, null, 'bR', null, null],
      ['wP', null, 'wK', null, null, 'bB', 'wR', null],
      [null, null, 'wR', null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, 'bK', null, null, null, null, null, null],
      [null, null, null, null, null, null, null, 'wN'],
    ],
  },
  16: {
    type: 'text',
    npcName: 'Thore Fröllje',
    story: [
      'Moin, willkommen bei Fröllje! Ach mensch, Joshua! Schön dich zu sehen, grüß Kevin von mir. Er hat früher so fleißig hier in Grabstede gearbeitet.',
      'Komischerweise wurde er damals immer mit einem DSDS-Star verwechselt...',
    ],
    question: 'Weißt du noch, wer gemeint war? Es stand zumindest auch mal vor 9 Jahren in unseren Rezensionen.',
    accept: ['menderez', 'menderes'],
  },
  17: {
    type: 'text',
    npcName: 'Michael Watkins',
    story: [
      'Das Jahr 2026 ist bald vorbei. Viel ist in dem Jahr passiert und dann startet das Jahr 2027.',
      'Auch nächstes Jahr steht wieder viel an. Sowohl in den ersten 24,66% des Jahres als auch in den restlichen 75,34% des Jahres.',
    ],
    question: 'Das Lösungswort findest du auf S. 167 (3. Wort).',
    accept: ['traps'],
  },
  18: {
    type: 'text',
    npcName: 'Karin Ritter',
    story: [
      'Ach, wie gut, dass du da bist! Ich hätte jetzt so Lust auf eine Zigarette …',
      'Aber ich habe absolut keinen Tabak mehr. Kannst du mir einen Gefallen tun?',
      'Lauf doch schnell zum Kiosk um die Ecke und hol mir etwas.',
    ],
    question: "Du rennst schnell zum Kiosk um die Ecke — welchen Tabak holst du, den du früher immer als 'den besten' bezeichnet hast?",
    accept: ['pepe'],
  },
  19: {
    type: 'choice',
    lockOnWrong: true,
    npcName: 'Richter Alexander Hold',
    story: ['Ein Verurteilter muss sich eines von drei Toren für seine Hinrichtung aussuchen.'],
    question: 'Hinter welchem Tor hat er die besten Überlebenschancen?\nAchtung: Bei einer falschen Antwort musst du bis morgen warten!',
    options: [
      'Tor 1: Hinter diesem Tor lodert ein riesiges, tödliches Feuer.',
      'Tor 2: Hinter diesem Tor warten schwer bewaffnete Mörder auf ihr nächstes Opfer.',
      'Tor 3: Hinter diesem Tor befindet sich ein gefährlicher Löwe, der seit mehreren Jahren nichts mehr zu fressen bekommen hat.',
    ],
    answer: 2,
  },
  20: {
    type: 'text',
    npcName: 'Jörg Seiffert',
    story: ['Moin Joshua, altes Scheißhaus! Fleisch ist ja mein Gemüse.'],
    question: 'Was empfehle ich Vegetariern, wenn sie zu mir in den Imbiss kommen?',
    accept: ['taxi'],
  },
  21: {
    type: 'text',
    npcName: 'Helmut',
    skin: '#7a4a28',
    story: [
      'Hola! Du bist doch einer von den Trotteln, den ich damals am Ballermann abgezogen habe und unnötige Dinge verkauft habe.',
      'Man, ihr wart so betrunken und habt wirklich jeden Mist gekauft.',
    ],
    question: 'Weißt du noch, was das alles war? (Tipp: Es gibt zwei richtige Antworten, eine reicht.)',
    accept: ['buckethat', 'buckethats', 'bucket hat', 'bucket hats', 'eimerhut', 'sonnenbrille', 'sonnenbrillen'],
  },
  22: {
    type: 'sudoku',
    npcName: 'Sebastian Jacoby',
    story: [
      'Joshua! Pünktlich auf die Minute, so wie ich dich kenne. Na gut, fast.',
      'Heute gibt es keine Quatschfragen mehr, nur Zahlen, Logik und ein bisschen Nervenkitzel. Genau dein Ding, oder?',
    ],
    question: 'Das letzte Sudoku, und das ist wirklich schwer: Jede Zahl von 1 bis 9 darf in jeder Zeile, Spalte und jedem 3x3-Block nur einmal vorkommen.',
    puzzle: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [2, 0, 7, 6, 5, 0, 0, 0, 4],
      [6, 5, 4, 0, 0, 7, 1, 0, 0],
      [4, 1, 5, 3, 0, 0, 0, 0, 0],
      [9, 0, 0, 4, 1, 0, 0, 5, 6],
      [0, 0, 0, 0, 0, 9, 0, 1, 2],
      [0, 2, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 9, 0, 0, 0, 8, 0],
      [0, 0, 1, 0, 0, 2, 6, 3, 5],
    ],
    solution: [
      [1, 8, 9, 2, 3, 4, 5, 6, 7],
      [2, 3, 7, 6, 5, 1, 8, 9, 4],
      [6, 5, 4, 8, 9, 7, 1, 2, 3],
      [4, 1, 5, 3, 2, 6, 9, 7, 8],
      [9, 7, 2, 4, 1, 8, 3, 5, 6],
      [3, 6, 8, 5, 7, 9, 4, 1, 2],
      [5, 2, 6, 1, 8, 3, 7, 4, 9],
      [7, 4, 3, 9, 6, 5, 2, 8, 1],
      [8, 9, 1, 7, 4, 2, 6, 3, 5],
    ],
  },
  23: {
    type: 'text',
    npcName: 'José',
    story: [
      'Oh, hallo! Ich suche etwas ganz Bestimmtes... Und bin schon die ganze ZEIT am Überlegen. Vielleicht kannst du mir helfen?',
      "Eines eurer am meisten besuchten Orte für einen Kurzurlaub... Dort gibt's doch ein schönes Schloss bzw. Hotel in der Nähe? " +
        'Und soweit ich weiß, trifft sich dort auch jährlich eine Elite zu einem Event aus aller Welt. Ich glaube, man kann dort auch ' +
        'echt viel Geld verdienen. Vielleicht sind wir auch irgendwann mal dabei? Vermutlich nicht... Ich glaube, dafür ist die ZEIT schon vorbei :(',
      'Ich frage mich bei sowas immer, woher bzw. von wem das ganze Geld kommt? Hm, naja. Kannst du mir helfen? Wir haben kaum noch ZEIT bis Heiligabend.',
    ],
    question: 'Gesucht ist ein Sponsor eines Events. Aber welches Event und welcher Sponsor?',
    accept: ['chrono24', 'chrono 24'],
    hints: [{ after: 5, text: 'Falls du es noch nicht wusstest: Es geht um die Ostsee!' }],
    win: 'Richtig! Du hast fast alle Rätsel gelöst. Jetzt fehlt nur noch das letzte Türchen. Trotzdem ein guter Zeitpunkt sich selbst mal etwas zeitloses zu gönnen!',
    openUrl: 'https://chrono24.com',
  },
};

function placeholderQuiz(day) {
  const kind = PLACEHOLDER_KINDS[((day - 6) % PLACEHOLDER_KINDS.length + PLACEHOLDER_KINDS.length) % PLACEHOLDER_KINDS.length];
  const options = ['Falsch', 'Vielleicht', 'Richtig'];
  // richtige Antwort wandert je nach Tag durch die Positionen
  const answer = day % 3;
  [options[answer], options[2]] = [options[2], options[answer]];
  return {
    type: 'choice',
    placeholder: kind,
    question: `[Platzhalter] Hier steckt später ein ${kind}. Wähle für den Moment einfach die Antwort „Richtig“.`,
    options,
    answer,
  };
}

export const HOUSES = Array.from({ length: DAYS }, (_, i) => {
  const day = i + 1;
  const name = NPC_NAMES[i];
  const tunic = TUNICS[i % TUNICS.length];
  const r = REAL[day];
  return {
    day,
    letter: SOLUTION[LETTER_ORDER[i]],
    npc: { name: r?.npcName ?? name, pal: { tunic, hat: tunic, skin: r?.skin ?? '#f0c090', beard: i % 3 === 0 } },
    decor: r?.decor ?? null,
    story: r?.story ?? [INTROS[i % INTROS.length](day), STORIES[i % STORIES.length], 'Aber genug geplaudert. Ich habe eine Frage an dich!'],
    quiz: r ?? placeholderQuiz(day),
    wrong: WRONG,
    win: r?.win ?? 'Richtig! Das hast du fein gemacht. Du verdienst eine Belohnung.',
  };
});

export const GIFT = {
  npc: { name: 'Das große Türchen' },
  locked: 'Das große Türchen öffnet sich erst am 24. Dezember.',
  ask: 'Du hast alle Buchstaben gesammelt – aber ganz durcheinander! Ordne sie neu, um das Lösungswort zu bilden.',
  win: [
    'Klick! Das Schloss springt auf, die Türflügel schwingen auseinander und warmes Licht strömt heraus.',
    'FROHE WEIHNACHTEN! Du darfst deine Weihnachtstüte nun öffnen! Du hast es dir verdient!',
  ],
  replay: 'Das große Türchen steht weit offen. Frohe Weihnachten!',
};

// Alle Eastereggs sind definiert, aber nur die Ids in ENABLED_EGGS sind im Spiel sichtbar und zählen in der HUD-Anzeige.
// Ein neues Easteregg freischalten: seine Id hier eintragen (z. B. 'grave') und deployen.
export const ENABLED_EGGS = ['kunde', 'karl', 'keeper', 'rainer', 'chili', 'shelter', 'guitar'];

const JOSHUA = 'Joshua';
const EGG_DEFS = [
  // Eastereggs mit `day` stehen als zweite Person im Innenraum dieses Hauses (Feld tx/ty im Raum) statt auf der Dorfkarte.
  // lines: [Sprecher, Text]; in Texten werden Links (https://…) im Dialog anklickbar.
  {
    id: 'kunde', kind: 'npc', day: 2, tx: 8, ty: 2,
    npc: { name: 'Spätikunde um 03 Uhr morgens', pal: { tunic: '#37474f', hat: '#212121', skin: '#e0b088', beard: false } },
    lines: [
      ['npc', 'Oh hallo, was für ein leckeres Eis!'],
      [JOSHUA, 'Und was kaufst du schönes? Ah, Fluppen und eine Jacky Coke?'],
      ['npc', 'Ja, das trinke ich abends immer gerne.'],
      [JOSHUA, 'Bist du denn überhaupt schon volljährig?'],
      ['npc', 'Öh, jaaa. Ich merk mir mein Alter immer so: https://www.youtube.com/shorts/Mvppyf2iZrY'],
    ],
  },
  // Person auf der Dorfkarte (ohne `day`), mit Dialog wie der Spätikunde
  {
    id: 'karl', kind: 'person', tx: 31, ty: 19,
    npc: { name: 'Karl Ess', pal: { tunic: '#6a1b9a', hat: '#e0b088', skin: '#e0b088', bald: true } },
    lines: [
      ['npc', 'Hey! Welche Superkraft hättest du gerne?'],
      [JOSHUA, 'Hmm, weiß nicht. Vielleicht Teleportieren oder die Zukunft sehen können? Was ist es bei dir?'],
      ['npc', 'https://www.youtube.com/shorts/hwqZVZK_LLo'],
      [JOSHUA, 'Ah, okay.'],
      ['npc', 'Aber deine Antwort ist auch nicht schlecht. Naja bis bald!'],
    ],
  },
  // Zweite Person in Haus 13 (Sudoku-Haus), wie der Spätikunde in Haus 2
  {
    id: 'rainer', kind: 'npc', day: 13, tx: 2, ty: 5,
    npc: { name: 'Rainer Winkler', pal: { tunic: '#455a64', hat: '#37474f', skin: '#f0c090', beard: false } },
    lines: [
      ['npc', 'Hallo! Hast du das Rätsel schon gelöst? Ich bin noch dran...'],
      [JOSHUA, 'Kann ich dir vielleicht helfen?'],
      ['npc', 'Ich komme immer bei mehrstelligen Zahlen durcheinander... (https://www.youtube.com/watch?v=rrAlfXtBCQc)'],
    ],
  },
  // Person mit Chiliöl in der Hand auf der Dorfkarte
  {
    id: 'chili', kind: 'chili', tx: 44, ty: 18,
    npc: { name: 'Verrückter Chinese', pal: { tunic: '#b71c1c', hat: '#212121', skin: '#f0c090', beard: false } },
    lines: [
      ['npc', 'Hey du da! Kennst du das schon?! Das Zeug macht echt süchig! https://www.instagram.com/reel/DbSdq5-MtQU/?evlk=aDNhaWY0dGhwMmF5'],
    ],
  },
  // Tierpfleger links, rechts daneben ein Busch mit Schlange davor (`also` = weitere Felder, die zum Objekt gehören)
  {
    id: 'keeper', kind: 'keeper', tx: 12, ty: 20, also: [[13, 20]],
    npc: { name: 'Tierpfleger', pal: { tunic: '#558b2f', hat: '#bfa66a', skin: '#f0c090', beard: false } },
    lines: [
      [JOSHUA, 'Woow, eine Schlange!?'],
      ['npc', 'Nicht zu nah kommen. Die Schlange kann mit einem Biss einen ganzen Elefanten töten!'],
      [JOSHUA, 'Wieso braucht die Schlange so viel Gift?'],
      ['npc', 'https://www.instagram.com/reel/DeQ3BnvAOdg/?cnvx=M2pqd2FoaWswemRu'],
    ],
  },
  // Zwei Betrunkene vor einem kleinen Blech-Unterstand (Unterstand liegt auf den zwei Feldern darüber, `also`).
  // `openUrl` = kein Dialog, sondern der Link wird direkt in einem neuen Tab geöffnet.
  {
    id: 'shelter', kind: 'shelter', tx: 54, ty: 20, also: [[55, 20], [54, 19], [55, 19]],
    openUrl: 'https://www.youtube.com/shorts/lpWsHcoyyCw',
  },
  // Mädchen mit Gitarre auf der Dorfkarte; beim Ansprechen öffnet sich direkt das Video (wie `shelter`)
  {
    id: 'guitar', kind: 'guitar', tx: 13, ty: 14,
    openUrl: 'https://www.youtube.com/shorts/3c_a9oC9Rs8',
  },
  { id: 'grave', kind: 'grave', tx: 3, ty: 20, text: ['Hier ruht der letzte Keks.', 'Er wurde um 3:00 Uhr nachts gegessen. Du weißt schon, von wem.'] },
  { id: 'snowman', kind: 'snowman', tx: 40, ty: 14, text: ['Der Schneemann flüstert:', '„Ich bin nicht dick. Ich habe nur Winterspeck!“'] },
  { id: 'bush', kind: 'bush', tx: 2, ty: 30, text: ['Der Busch raschelt verdächtig …', 'Ein Wichtel springt heraus, ruft „Buh!“ und rennt davon.'] },
  { id: 'angler', kind: 'angler', tx: 26, ty: 1, text: ['Pssst! Ich angle seit 1987 vom Bohlenweg aus nach dem großen Geschenk.', 'Bisher: ein Stiefel, drei Socken und ein Lebkuchenherz.'] },
  { id: 'koyer', kind: 'koyer', tx: 17, ty: 4, text: ['Ein bronzener Deicharbeiter steht hier, Spaten in der Hand.', 'Eine Tafel verrät: „Dem Koyer, der mit kalten Händen warme Wohnungen baute.“'] },
  { id: 'manhole', kind: 'manhole', tx: 53, ty: 29, text: ['Jemand kniet über dem Gullydeckel und lauscht hinein.', '„Ich höre Glöckchen … und jemanden, der ,ho ho ho` nuschelt!“'] },
];

export const EGGS = EGG_DEFS.filter((e) => ENABLED_EGGS.includes(e.id));
export const roomEggs = (day) => EGGS.filter((e) => e.day === day);
