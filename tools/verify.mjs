// DEAD LETTERS AT DAWN — measure every count from the data
// itself and bot-verify both arcs: an exact-bid bot that ducks
// once its bid is safe must reach dawn through all 12 rivals,
// and a reckless bot that always bids 9 must burn its stamps
// into defeat.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { console };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const file of [
  'game/letters-and-suits.js',
  'game/postmasters-and-contracts.js',
  'game/bid-and-tricks.js',
]) {
  vm.runInContext(readFileSync(join(root, file), 'utf8'), sandbox, { filename: file });
}
const Cards = sandbox.DeadLettersCards;
const Rivals = sandbox.DeadLettersRivals;
const E = sandbox.DeadLettersEngine;

function assert(cond, msg) {
  if (!cond) { console.error('FAIL:', msg); process.exit(1); }
}
assert(Cards.LETTERS.length === 72, '72 letters, got ' + Cards.LETTERS.length);
assert(Cards.SUITS.length === 4, '4 suits');
assert(new Set(Cards.LETTERS.map(c => c.id)).size === 72, '72 distinct letters');
assert(Rivals.POSTMASTERS.length === 12, '12 postmasters');
assert(Rivals.CONTRACTS.length === 36, '36 contracts');
assert(Rivals.RELICS.length === 24, '24 relics');
assert(Rivals.DISTRICTS.length === 9, '9 districts');
assert(E.trumpAt(1) === 'harbour' && E.trumpAt(2) === 'garden' &&
  E.trumpAt(5) === 'harbour', 'trump rotates on the dawn-wheel');

// Exact-bid bot: win cheapest while under bid, duck once safe.
function botCard(state) {
  const legal = E.legalCards(state, 0);
  const tricksLeft = 10 - state.trick;
  const need = state.bid - state.won[0];
  const probe = c => E.trickWinner({
    trick: state.trick,
    current: state.current.concat([{ seat: 0, card: c }]),
  }) === 0;
  const winning = legal.filter(probe).sort((a, b) => a.rank - b.rank);
  const losing = legal.filter(c => !probe(c)).sort((a, b) => a.rank - b.rank);
  if (!state.current.length) {
    // Leading: lead high while we still need tricks, low when safe.
    const sorted = legal.slice().sort((a, b) => b.rank - a.rank);
    return need > 0 ? sorted[0] : sorted[sorted.length - 1];
  }
  if (need <= 0) return losing[0] || winning[winning.length - 1];
  if (need >= tricksLeft) return winning[0] || losing[losing.length - 1];
  // Win cheaply while under bid; save the monsters for later.
  if (winning.length && (winning[0].rank <= 14 || need >= tricksLeft - 1)) return winning[0];
  return losing[0] || winning[0];
}
function playHand(rivalIndex, seed, stamps, contract, reckless) {
  const state = E.newHand(rivalIndex, seed, stamps, contract);
  state.bid = reckless ? 9 : E.estimateBid(state.hands[0]);
  let guard = 0;
  while (!state.over && guard++ < 200) {
    if (state.trickComplete != null) { E.resolveTrick(state); continue; }
    const seat = state.current.length
      ? (state.current[state.current.length - 1].seat + 1) % 4
      : state.leader;
    const card = seat === 0
      ? (reckless
        ? E.legalCards(state, 0).sort((a, b) => a.rank - b.rank)[0]
        : botCard(state))
      : E.aiCard(state, seat);
    assert(E.playCard(state, seat, card), 'play accepted');
  }
  assert(state.over, 'hand settled');
  return state;
}
// Campaign: exact-bid bot, drafting the first contract each time.
let stamps = 20, contract = null;
const results = [];
for (let r = 0; r < 12; r++) {
  const state = playHand(r, 20261219 + r * 977 + stamps * 13, stamps, contract, false);
  results.push({
    rival: state.rival.name, bid: state.bid, won: state.won[0],
    delta: state.settlement.delta, stamps: state.stamps,
  });
  stamps = state.stamps;
  contract = Rivals.CONTRACTS[(r * 3 + 7) % 36];
  if (state.over === 'defeat') break;
}
for (const r of results) console.log(r);
assert(results.length === 12 && stamps > 0,
  'bot reaches dawn 12/12, got ' + results.length + ' rivals, ' + stamps + ' stamps');
// Loss arc: always bid 9, play lowest — stamps must burn out.
let lossStamps = 20, lossHands = 0;
while (lossStamps > 0 && lossHands < 12) {
  const state = playHand(lossHands % 12, 777 + lossHands * 31, lossStamps, null, true);
  lossStamps = state.stamps;
  lossHands++;
  if (state.over === 'defeat') break;
}
assert(lossStamps <= 0, 'reckless bot burns out, stamps ' + lossStamps);
console.log(JSON.stringify({
  letters: Cards.LETTERS.length, suits: Cards.SUITS.length,
  postmasters: Rivals.POSTMASTERS.length, contracts: Rivals.CONTRACTS.length,
  relics: Rivals.RELICS.length, districts: Rivals.DISTRICTS.length,
  tricksPerHand: 9, startingStamps: 20,
  botCampaign: results.length + '/12', botFinalStamps: stamps,
  lossArcHands: lossHands, lossArcStamps: lossStamps,
}, null, 2));
console.log('VERIFY OK');
