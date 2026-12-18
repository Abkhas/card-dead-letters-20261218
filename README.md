# DEAD LETTERS AT DAWN

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-dead-letters-20261218/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-dead-letters-20261218/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

**Bid exact. Trump rotates. Stamps burn.**
A trick-taking card game against twelve named night
postmasters. You are dealt twelve letters and bid exactly how
many of the nine tricks you will win: an exact bid pays +12
stamps, miss by one and 8 of your 20 stamps burn, miss by two
or more and 16 burn and your contract tears. Trump rotates
every trick on the dawn-wheel — Harbour, Garden, Ember, Night —
so a letter's power changes under you, and the postmaster
telegraphs her NEXT LEAD and BAIT card before the hand: duck
the bait and keep your trump, trump it and break your bid, or
dump the torn contract for −3 stamps and save the exact bid.
Her printed habit is real — Mother Fern never trumps a trick
she led; the Dawn Postmaster reads your bid and plays to break
it. Between rivals you draft one of three contracts that
re-price the suits (Harbour ×2, Garden ×0), so the same hand
combines differently every district.

Four suits told by colour and drawn shape — Harbour anchor,
Garden leaf, Ember flame, Night moon — with ranks 1–18.
**72 letter-cards, 12 postmasters, 36 contracts, 24 stamp
relics, 9 districts, 9 tricks a hand, 20 stamps** — every count
measured from the game data by `tools/verify.mjs`, which also
bots an exact-bid player (ducks once its bid is safe) through
all **12 rivals to dawn** and a reckless always-bid-9 player
into stamp-burning defeat.

Play: click or Enter to start, bid 0–9, click a letter or
press 1–9, D dumps the torn contract, 1–3 drafts a contract.
Serve the folder and open `game/index.html` in a desktop
browser; no network, no build. Verify with
`node tools/verify.mjs`; re-render the judge screenshots with
`python3 tools/render-screenshots.py`. Sound (card snap, stamp
thump, dawn flourish) is synthesized, with on-screen labels for
silent play.
