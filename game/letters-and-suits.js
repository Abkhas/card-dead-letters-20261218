// DEAD LETTERS AT DAWN — the 72 letter-cards: four suits told
// apart by colour AND drawn shape, ranks 1-18 in every suit.
(function (root) {
  'use strict';
  var SUITS = [
    { id: 'harbour', name: 'HARBOUR', shape: 'anchor', color: '#0e7c86', pale: '#d9f2f0' },
    { id: 'garden', name: 'GARDEN', shape: 'leaf', color: '#2e8b3a', pale: '#e2f4dc' },
    { id: 'ember', name: 'EMBER', shape: 'flame', color: '#e0641e', pale: '#fde8d7' },
    { id: 'night', name: 'NIGHT', shape: 'moon', color: '#4b3a9e', pale: '#e4e0fb' }
  ];
  var LETTERS = [];
  SUITS.forEach(function (suit) {
    for (var rank = 1; rank <= 18; rank++) {
      LETTERS.push({ suit: suit.id, rank: rank, id: suit.id + '-' + rank });
    }
  });
  function suitOf(card) {
    for (var i = 0; i < SUITS.length; i++) if (SUITS[i].id === card.suit) return SUITS[i];
    return SUITS[0];
  }
  // Deterministic shuffle so a dealt hand can be replayed exactly.
  function shuffledDeck(seed) {
    var deck = LETTERS.slice(), s = seed >>> 0 || 1;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }
  root.DeadLettersCards = { SUITS: SUITS, LETTERS: LETTERS, suitOf: suitOf, shuffledDeck: shuffledDeck };
})(typeof window !== 'undefined' ? window : globalThis);
