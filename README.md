# Kroppen och sinnena med Kotten

A Skolappar app for förskolan (children aged 3–5): the body, health and the five senses, with Kotten
as the guide. Plain HTML, CSS and JavaScript, no build step, no packages, no server. Built from
Skolappar's "grund" starter (`app.js` is its engine, extended for three games).

## The games (five tasks each, then Kotten cheers and asks "en gång till?")

1. **Var är …?** – a friendly child figure (drawn in `figure.js`, five looks with different skin tones
   and hair, t-shirt and shorts). Kotten asks for a body part (huvudet, magen, handen, tårna, knät;
   at level 2 also axlarna, armbågen, näsan); the child taps it. A right tap is followed by a small
   movement to do with one's own body ("Klappa på dina knän").
2. **Sinnena** – a picture (a rainbow, a butterfly, a ringing clock, a singing bird, a flower, buns,
   ice cream, strawberries, a teddy bear, snow) and two or three sense organs (eye, ear, nose, mouth
   with tongue, hand). Tap the organ, or drag it onto the picture.
3. **Vad behöver kroppen?** – a child who is tired, hungry, has muddy hands, is thirsty or has sat still
   too long; choose what the body needs (sleep, food, washing hands, water, running and playing).

Nothing needs to be read: every question and every answer is a recorded line (`ljud/`, Shipholm's
`speak`, voice omni; texts in `ljud/lines.json`, 45 lines), repeated by tapping Kotten. A wrong try
gets a gentle spoken hint ("Nästan! Titta en gång till."), the target wiggles and is marked with ✗;
after two tries Kotten shows the answer (a pulsing ring) and the child taps it. No timer, no score
to lose. Level 2 comes after a round with at most one miss, level 1 again after a hard round.

## Lpfö 18 (förskolan has no centralt innehåll; `curriculum.json` is `[]`)

- motorik, koordinationsförmåga och kroppsuppfattning, och förståelse för hur viktigt det är att värna
  om sin hälsa och sitt välbefinnande – body parts, movements, what the body needs;
- förmåga att urskilja, utforska och samtala om naturvetenskap – the five senses;
- ett nyanserat talspråk, ordförråd och begrepp – the words for body parts and senses.

## Play data

Through Skolappar's snippet (`window.skolappar?.event`): `round_start`, `level` (Var är: 1–2,
Sinnena: 3–4, Vad behöver kroppen: 5–6), `hint` per wrong try, `round_done` with the share right on
the first try, `sound_off`. Progress (level and rounds per game, sound on/off) is kept in
`localStorage` only.

## Pictures

Kotten: the official pictures from skolappar.org/kotten (`bilder/kotten/`). The child figure is drawn
in `figure.js`. The other pictures in `bilder/` are from Shipholm's `draw`.
