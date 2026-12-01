# Vieni avanti, cretino! — i giochi

Avventura punta-e-clicca in pixel art (320×240), ispirata al film *Vieni avanti cretino* (1982) di Luciano Salce, con Lino Banfi e Franco Bracardi.
Pasquale Baudaffi esce di galera e il cugino Gaetano gli trova cinque lavori. **Ogni capitolo è un gioco separato**, con la sua pagina e le sue regole.

| Capitolo | Cartella | Azioni (per giocatore e agenti) |
|---|---|---|
| Prologo: il carcere | `prologo/` | solo storia: telefonata, amnistia, il buco in cella |
| 1. Lo studio dentistico (la Villa Rosa) — inseguimento | `games/01-studio-dentistico/` | `{type:'vai', x, y}`, `{type:'muovi', dx, dy}`, `{type:'fermo'}` |
| 2. Il guardacaccia | `games/02-guardacaccia/` | `{type:'arresta', cespuglio}`, `{type:'tocca_animale', id}` |
| 3. Il cameriere al bar | `games/03-cameriere-bar/` | `{type:'prendi', cosa}`, `{type:'servi', tavolo}` |
| 4. Il garagista | `games/04-garagista/` | `{type:'inizia_pieno', pompa}`, `{type:'stacca'}` |
| 5. La ditta elettronica | `games/05-ditta-elettronica/` | `{type:'premi', tasto}` |
| Finale | `finale/` | solo storia, con il totale dei punti |

`index.html` è il menu dei capitoli.

## Struttura

- `shared/kit.js` — strumenti comuni: disegno in pixel, testo, audio, dialoghi a scelta multipla e l'ospite che mostra un capitolo (intro → gioco → finale del lavoro). Non contiene regole di gioco.
- `shared/sprites.js` — gli sprite: Pasquale (giacca grigia e dolcevita cammello, dalla foto di riferimento; smoking in carcere), Gaetano, la guardia, il vecchio con la barba, il signore con la sciarpa, comparse in piedi o sedute.
- `games/NN-nome/game.js` — un oggetto `DEF` con scena, stato e regole del lavoro.

Ogni `game.js` cambia il proprio stato **solo** attraverso `act(L, azione)`. Il mouse passa da `pick()` (clic → azione) e poi da `act`, esattamente come farà un agente.

## Interfaccia per gli agenti

In ogni pagina di gioco c'è `window.VAC_GAME`:

```js
VAC_GAME.observe()            // { capitolo, modo, tempo, pazienza, punti, serie, stato: {...}, azioni: [...] }
VAC_GAME.act({ type: 'vai', x: 120, y: 140 })   // -> { ok, esito } oppure { ok:false, reason }
VAC_GAME.on('mistake', fn)    // eventi: start, action, hit, mistake, done, fail
VAC_GAME.start()              // salta i dialoghi e comincia a giocare
```

Nella seconda fase ogni gioco potrà avere il suo motore e i personaggi potranno essere guidati da agenti che leggono `observe()` e chiamano `act()`.

## Come giocare

Apri `index.html` in un browser (funziona anche da file locale). Mouse o touch; nei dialoghi anche tastiera (spazio, invio, numeri per le scelte).

## GitHub Pages

Il workflow `.github/workflows/pages.yml` pubblica il sito a ogni push su `main`.
Una tantum: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Indirizzo: https://marcomaggiotti.github.io/vieni_avanti_cretino_game/
