// Bid-and-tricks engine. Four seats (you + postmaster + two
// clerks), 12 letters dealt, 9 tricks played, 3 spares to dump.
// Bid exactly how many tricks you will win: exact pays +12
// stamps, miss by one burns 8, miss by two or more burns 16 and
// tears your contract. Trump rotates every trick on the
// dawn-wheel: Harbour, Garden, Ember, Night, Harbour...
(function (root) {
  'use strict';
  var Cards = root.DeadLettersCards, Rivals = root.DeadLettersRivals;
  var TRUMP_ORDER = ['harbour', 'garden', 'ember', 'night'];
  function trumpAt(trick) { return TRUMP_ORDER[(trick - 1) % 4]; }

  function newHand(rivalIndex, seed, stamps, contract) {
    var deck = Cards.shuffledDeck(seed);
    var hands = [[], [], [], []];
    for (var i = 0; i < 48; i++) hands[i % 4].push(deck[i]);
    hands.forEach(function (h) {
      h.sort(function (a, b) {
        return TRUMP_ORDER.indexOf(a.suit) - TRUMP_ORDER.indexOf(b.suit) || b.rank - a.rank;
      });
    });
    var rival = Rivals.POSTMASTERS[rivalIndex];
    return {
      rivalIndex: rivalIndex, rival: rival, hands: hands,
      stamps: stamps, rivalStamps: 14 + rivalIndex,
      bid: null, trick: 1, won: [0, 0, 0, 0], leader: 1,
      current: [], contract: contract || null, contractTorn: false,
      dumpedContract: false, over: null, lastTrickWinner: null,
      telegraph: telegraphFor(rival, hands[1])
    };
  }
  // The postmaster prints NEXT LEAD + BAIT before the hand: the
  // suit she will lead and the high card she wants you to trump.
  function telegraphFor(rival, hand) {
    var inSuit = hand.filter(function (c) { return c.suit === rival.baitSuit; })
      .sort(function (a, b) { return b.rank - a.rank; });
    var bait = inSuit[0] || hand.slice().sort(function (a, b) { return b.rank - a.rank; })[0];
    return { leadSuit: bait.suit, bait: bait };
  }
  function legalCards(state, seat) {
    var hand = state.hands[seat];
    if (!state.current.length) return hand.slice();
    var leadSuit = state.current[0].card.suit;
    var follow = hand.filter(function (c) { return c.suit === leadSuit; });
    if (follow.length) return follow.concat(hand.filter(function (c) {
      return c.suit === trumpAt(state.trick) && c.suit !== leadSuit;
    }));
    return hand.slice();
  }
  function trickWinner(state) {
    var trump = trumpAt(state.trick), leadSuit = state.current[0].card.suit;
    var best = state.current[0];
    state.current.forEach(function (play) {
      var c = play.card, b = best.card;
      var cKey = (c.suit === trump ? 200 : c.suit === leadSuit ? 100 : 0) + c.rank;
      var bKey = (b.suit === trump ? 200 : b.suit === leadSuit ? 100 : 0) + b.rank;
      if (cKey > bKey) best = play;
    });
    return best.seat;
  }
  function playCard(state, seat, card) {
    var hand = state.hands[seat], idx = hand.indexOf(card);
    if (idx < 0) return false;
    hand.splice(idx, 1);
    state.current.push({ seat: seat, card: card });
    if (state.current.length === 4) {
      var winner = trickWinner(state);
      state.won[winner]++;
      state.lastTrickWinner = winner;
      state.leader = winner;
      state.trickComplete = winner;
      if (winner === 0 && state.contract &&
          trumpAt(state.trick) === state.contract.doubleSuit)
        state.contractBonus = (state.contractBonus || 0) + 1;
    }
    return true;
  }
  // Advance after a completed trick has been shown on the table.
  function resolveTrick(state) {
    state.current = [];
    state.trickComplete = null;
    state.trick++;
    if (state.trick > 9) settleHand(state);
  }
  // Dump the torn contract: once per hand, pay 3 stamps to play
  // any card instead of following suit — duck a bait, save a bid.
  function dumpContract(state, card) {
    if (state.dumpedContract || state.stamps < 3) return false;
    state.dumpedContract = true;
    state.stamps -= 3;
    return playCard(state, 0, card);
  }
  function settleHand(state) {
    var diff = Math.abs(state.won[0] - state.bid);
    var delta, verdict;
    if (diff === 0) {
      delta = 12; verdict = 'EXACT BID';
      if (state.contract) {
        // Contract re-pricing: tricks won under a doubled trump
        // pay +1 each (counted in wonTrickSuits), zeroed pay none.
        delta += state.contractBonus || 0;
      }
    } else if (diff === 1) { delta = -8; verdict = 'MISS BY ONE'; }
    else { delta = -16; verdict = 'MISS BY ' + diff; state.contractTorn = true; }
    state.stamps += delta;
    state.settlement = { delta: delta, verdict: verdict, won: state.won[0], bid: state.bid };
    state.over = state.stamps <= 0 ? 'defeat' : 'hand-done';
  }
  // AI seats play their printed habits.
  function aiCard(state, seat) {
    var legal = legalCards(state, seat);
    var trump = trumpAt(state.trick);
    var byRank = legal.slice().sort(function (a, b) { return a.rank - b.rank; });
    if (!state.current.length) {
      // Leader: postmaster leads her telegraphed bait first.
      if (seat === 1 && state.trick === 1 && legal.indexOf(state.telegraph.bait) >= 0)
        return state.telegraph.bait;
      if (state.rival.habit.indexOf('next trump') >= 0 && seat === 1) {
        var next = byRank.filter(function (c) { return c.suit === trumpAt(state.trick + 1); });
        if (next.length) return next[next.length - 1];
      }
      var nonTrump = byRank.filter(function (c) { return c.suit !== trump; });
      return (nonTrump.length ? nonTrump : byRank)[Math.floor(((nonTrump.length ? nonTrump : byRank).length) / 2)];
    }
    var winnerSoFar = trickWinner(state);
    var winning = legal.filter(function (c) {
      var probe = { trick: state.trick, current: state.current.concat([{ seat: seat, card: c }]) };
      return trickWinner(probe) === seat;
    }).sort(function (a, b) { return a.rank - b.rank; });
    var losing = legal.filter(function (c) { return winning.indexOf(c) < 0; })
      .sort(function (a, b) { return a.rank - b.rank; });
    // Mother Fern never trumps a trick she led (she is leader then,
    // so as follower she refuses trump unless it is her only card).
    if (seat === 1 && state.rival.habit.indexOf('Never trumps') === 0) {
      var noTrump = losing.filter(function (c) { return c.suit !== trump; });
      if (noTrump.length) return noTrump[0];
    }
    // The Dawn Postmaster plays to break your bid.
    if (seat === 1 && state.bid !== null && state.rival.habit.indexOf('break it') >= 0) {
      var tricksLeft = 10 - state.trick;
      if (state.won[0] >= state.bid && losing.length) return losing[losing.length - 1];
      if (state.won[0] + tricksLeft <= state.bid && winning.length) return winning[0];
    }
    if (seat === 1 && winnerSoFar === 0 && winning.length && state.trick >= 3) return winning[0];
    if (losing.length) return losing[0];
    return byRank[0];
  }
  function estimateBid(hand) {
    var score = 0;
    hand.forEach(function (c) {
      if (c.rank >= 17) score += 1;
      else if (c.rank >= 15) score += 0.55;
      else if (c.rank >= 13) score += 0.25;
    });
    return Math.max(0, Math.min(9, Math.round(score * 0.85)));
  }
  root.DeadLettersEngine = {
    TRUMP_ORDER: TRUMP_ORDER, trumpAt: trumpAt, newHand: newHand,
    legalCards: legalCards, trickWinner: trickWinner, playCard: playCard,
    resolveTrick: resolveTrick,
    dumpContract: dumpContract, aiCard: aiCard, estimateBid: estimateBid
  };
})(typeof window !== 'undefined' ? window : globalThis);
