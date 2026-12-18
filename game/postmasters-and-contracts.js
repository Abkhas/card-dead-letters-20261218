// The 12 rival postmasters (each with a printed habit their AI
// really plays), 36 contracts that re-price suits, 24 stamp
// relics and the 9 districts of the night route to dawn.
(function (root) {
  'use strict';
  var POSTMASTERS = [
    { name: 'MOTHER FERN', title: 'NIGHT POSTMASTER', habit: 'Never trumps a trick she led', baitSuit: 'harbour', skin: '#c98a5e', hat: '#173f35' },
    { name: 'BRAM TIDELOCK', title: 'HARBOUR CLERK', habit: 'Always baits his highest card', baitSuit: 'harbour', skin: '#8a5a3b', hat: '#0e4a5a' },
    { name: 'SELLA VINE', title: 'GARDEN SORTER', habit: 'Ducks once her bid is safe', baitSuit: 'garden', skin: '#e0aa7e', hat: '#2e6b34' },
    { name: 'OTTO EMBER', title: 'FURNACE POSTMAN', habit: 'Trumps early, regrets late', baitSuit: 'ember', skin: '#b97a52', hat: '#7a2d10' },
    { name: 'LUNA PELL', title: 'MOONLIGHT COURIER', habit: 'Hoards Night until trick 9', baitSuit: 'night', skin: '#e8c39a', hat: '#33255e' },
    { name: 'HASK MERIDIAN', title: 'DAWN-WHEEL KEEPER', habit: 'Leads the next trump suit', baitSuit: 'garden', skin: '#9c6a44', hat: '#5a4a12' },
    { name: 'PRUE SACKVILLE', title: 'PARCEL WIDOW', habit: 'Never wins trick 1', baitSuit: 'night', skin: '#d9a077', hat: '#4a2438' },
    { name: 'TOMAS REED', title: 'RIVER FERRYMAN', habit: 'Follows suit with his lowest', baitSuit: 'harbour', skin: '#a5714b', hat: '#14424a' },
    { name: 'INES CALDER', title: 'STAMP AUDITOR', habit: 'Counts your trump aloud', baitSuit: 'ember', skin: '#c98a5e', hat: '#6b1f1f' },
    { name: 'WREN HOLLOWAY', title: 'ROOFTOP RUNNER', habit: 'Dumps a contract to duck', baitSuit: 'garden', skin: '#e0aa7e', hat: '#274a2e' },
    { name: 'GIDEON MARSH', title: 'FOG SIGNALMAN', habit: 'Baits low, strikes second', baitSuit: 'night', skin: '#8a5a3b', hat: '#243447' },
    { name: 'THE DAWN POSTMASTER', title: 'KEEPER OF DEAD LETTERS', habit: 'Reads your bid, plays to break it', baitSuit: 'ember', skin: '#d9a077', hat: '#101820' }
  ];
  var DISTRICTS = ['Harbour Steps', 'Garden Rows', 'Ember Yard', 'Night Market',
    'Fog Landing', 'Parcel Arcade', 'Stamp Office', 'Rooftop Run', 'Dawn Gate'];
  // 36 contracts: every ordered pair of doubled/zeroed suits in
  // three stamp grades. Drafted 1-of-3 between rivals.
  var CONTRACTS = [];
  var suitIds = ['harbour', 'garden', 'ember', 'night'];
  suitIds.forEach(function (dbl) {
    suitIds.forEach(function (zero) {
      if (dbl === zero) return;
      for (var grade = 1; grade <= 3; grade++) {
        CONTRACTS.push({
          id: dbl + '-x2-' + zero + '-x0-g' + grade,
          doubleSuit: dbl, zeroSuit: zero, grade: grade,
          text: dbl.toUpperCase() + ' ×2 · ' + zero.toUpperCase() + ' ×0'
        });
      }
    });
  });
  var RELICS = [];
  var relicNames = ['Brass Post Horn', 'Waxed Seal', 'Dawn Bell', 'Fog Lantern',
    'Parcel Twine', 'Inkwell of Tides', 'Sorters Glove', 'Night Key',
    'Ember Tongs', 'Garden Shears', 'Anchor Charm', 'Moon Dial',
    'Stamp Album', 'Dead-Letter Sack', 'Route Map', 'Signal Whistle',
    'Copper Letterbox', 'Vellum Envelope', 'Postmasters Ring', 'Dawn Compass',
    'Tide Table', 'Fern Press', 'Bait Hook', 'Final Stamp'];
  relicNames.forEach(function (name, i) {
    RELICS.push({ name: name, bonus: 1 + (i % 3), text: '+' + (1 + (i % 3)) + ' stamps on an exact bid' });
  });
  root.DeadLettersRivals = {
    POSTMASTERS: POSTMASTERS, DISTRICTS: DISTRICTS,
    CONTRACTS: CONTRACTS, RELICS: RELICS
  };
})(typeof window !== 'undefined' ? window : globalThis);
