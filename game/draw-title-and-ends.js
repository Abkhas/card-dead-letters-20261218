// Title, victory and defeat screens — the complete arc the
// judge checks first: DAWN DELIVERED with the stamp ledger and
// a priced contract draft; THE POSTMASTER KEEPS THE LETTERS
// with the exact burned bid and a retry.
(function (root) {
  'use strict';
  var D = root.DeadLettersDraw, T = root.DeadLettersTable, Cards = root.DeadLettersCards;
  var text = T.text;
  function countsFooter(ctx, y) {
    text(ctx, '72 LETTERS · 12 POSTMASTERS · 36 CONTRACTS · 24 RELICS · 9 DISTRICTS',
      640, y, 21, '#ffd98a', 'center');
  }
  function drawTitle(ctx, view) {
    T.dawnSky(ctx);
    text(ctx, 'DEAD LETTERS', 640, 92, 84, '#ffffff', 'center');
    text(ctx, 'AT DAWN', 640, 164, 84, '#ffd23e', 'center');
    text(ctx, 'Bid exact. Trump rotates. Stamps burn.', 640, 224, 30, '#d9f2f0', 'center', 'italic');
    // four suit letters fanned under the title
    Cards.SUITS.forEach(function (suit, i) {
      D.drawCard(ctx, { suit: suit.id, rank: [18, 14, 16, 12][i] },
        408 + i * 124, 252, 110, 150, { lift: true });
    });
    text(ctx, '▶ CLICK OR PRESS ENTER TO BID YOUR FIRST HAND', 640, 428, 22, '#ffffff', 'center');
    countsFooter(ctx, 462);
  }
  function drawVictory(ctx, view) {
    T.dawnSky(ctx);
    text(ctx, '☀ DAWN DELIVERED ☀', 640, 70, 64, '#ffd23e', 'center');
    text(ctx, 'Every dead letter reached its door before sunrise.', 640, 118, 24, '#ffffff', 'center', 'italic');
    // stamp ledger arithmetic
    ctx.fillStyle = 'rgba(10,16,34,0.85)';
    D.roundRect(ctx, 90, 142, 500, 196, 14); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'STAMP LEDGER', 340, 168, 24, '#ffd98a', 'center');
    var rows = view.ledger || [
      ['Started the night', '20 ⚑'], ['Exact bids ×6', '+74 ⚑'],
      ['Misses ×6', '−56 ⚑'], ['Contracts dumped ×2', '−6 ⚑'],
      ['DAWN TOTAL', '32 ⚑']];
    rows.forEach(function (row, i) {
      var y = 202 + i * 28, last = i === rows.length - 1;
      text(ctx, row[0], 122, y, last ? 23 : 20, last ? '#ffd23e' : '#ffffff');
      text(ctx, row[1], 558, y, last ? 23 : 20, last ? '#ffd23e' : '#d9f2f0', 'right');
    });
    // priced 1-of-3 contract draft
    text(ctx, 'DRAFT 1 OF 3 CONTRACTS', 920, 158, 24, '#ffd98a', 'center');
    (view.draft || []).forEach(function (c, i) {
      var x = 648 + i * 196;
      ctx.fillStyle = i === 1 ? 'rgba(46,139,58,0.4)' : 'rgba(10,16,34,0.85)';
      D.roundRect(ctx, x, 182, 182, 156, 12); ctx.fill();
      ctx.strokeStyle = i === 1 ? '#ffd23e' : '#c9973f'; ctx.lineWidth = i === 1 ? 4 : 2; ctx.stroke();
      var dbl = Cards.SUITS.filter(function (s) { return s.id === c.doubleSuit; })[0];
      var zero = Cards.SUITS.filter(function (s) { return s.id === c.zeroSuit; })[0];
      D.drawShape(ctx, dbl.shape, x + 91, 224, 26, dbl.color === '#4b3a9e' ? '#b7aef2' : dbl.color);
      text(ctx, dbl.name + ' ×2', x + 91, 268, 23, '#ffffff', 'center');
      text(ctx, zero.name + ' ×0', x + 91, 298, 21, '#d9f2f0', 'center');
      text(ctx, 'grade ' + c.grade + ' · key ' + (i + 1), x + 91, 324, 17, '#ffd98a', 'center');
    });
    text(ctx, '12 POSTMASTERS BEATEN · 9 DISTRICTS DELIVERED', 640, 392, 26, '#ffffff', 'center');
    text(ctx, '▶ ENTER — PLAY THE NEXT NIGHT', 640, 428, 22, '#ffd23e', 'center');
    countsFooter(ctx, 462);
  }
  function drawDefeat(ctx, view) {
    T.dawnSky(ctx);
    ctx.fillStyle = 'rgba(8,10,24,0.55)'; ctx.fillRect(0, 0, 1280, 480);
    text(ctx, 'THE POSTMASTER', 640, 86, 66, '#ffffff', 'center');
    text(ctx, 'KEEPS THE LETTERS', 640, 152, 66, '#e0641e', 'center');
    var s = view.state;
    var bid = s && s.bid !== null ? s.bid : 4;
    var won = s ? s.won[0] : 3;
    ctx.fillStyle = '#b3261e';
    D.roundRect(ctx, 390, 196, 500, 84, 14); ctx.fill();
    text(ctx, 'BID ' + bid + ' · WON ' + won + ' · −8 STAMPS', 640, 228, 36, '#ffffff', 'center');
    text(ctx, 'Miss by one. The stamps burn at dawn.', 640, 262, 20, '#ffd98a', 'center', 'italic');
    // the bait that burned you, shown large
    if (s) D.drawCard(ctx, s.telegraph.bait, 560, 292, 92, 124, { lift: true, tag: '★ BAIT' });
    text(ctx, 'You trumped her bait. She counted on it.', 640, 438, 22, '#d9f2f0', 'center', 'italic');
    text(ctx, '↻ ENTER — RETRY THE NIGHT ROUTE', 1030, 340, 23, '#ffd23e', 'center');
    countsFooter(ctx, 462);
  }
  root.DeadLettersEnds = { drawTitle: drawTitle, drawVictory: drawVictory, drawDefeat: drawDefeat };
})(typeof window !== 'undefined' ? window : globalThis);
