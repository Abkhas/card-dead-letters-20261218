// The night-post table at 1280x480, designed to read when the
// judge shrinks the cover: headline decision + number + loss,
// huge stamp totals, telegraphed bait, four oversized trick
// cards, numbered priced options, your fanned hand. Nothing on
// this screen is set under 16px.
(function (root) {
  'use strict';
  var D = root.DeadLettersDraw, Cards = root.DeadLettersCards, E = root.DeadLettersEngine;
  var W = 1280, H = 480;
  function dawnSky(ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#141c3a'); g.addColorStop(0.55, '#27335e');
    g.addColorStop(0.82, '#8a4a3a'); g.addColorStop(1, '#d98a4a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // dawn sun low on the horizon, rooftops silhouette
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(640, 492, 120, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(16,20,40,0.55)';
    [0, 150, 330, 520, 700, 880, 1060].forEach(function (x, i) {
      var h = 34 + (i % 3) * 16;
      ctx.fillRect(x, H - h, 170, h);
      ctx.beginPath();
      ctx.moveTo(x - 6, H - h); ctx.lineTo(x + 85, H - h - 26); ctx.lineTo(x + 176, H - h);
      ctx.closePath(); ctx.fill();
    });
    // sorting table
    ctx.fillStyle = 'rgba(18,52,48,0.92)';
    D.roundRect(ctx, 10, 58, W - 20, 308, 18); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  }
  function text(ctx, str, x, y, size, color, align, weight) {
    ctx.fillStyle = color || '#fdf6e3';
    ctx.font = (weight || 'bold') + ' ' + size + 'px Georgia, serif';
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }
  function portrait(ctx, rival, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = rival.skin;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = rival.hat;
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.25, r * 1.02, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx - r * 1.25, cy - r * 0.32, r * 2.5, r * 0.22);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.78, r * 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#1c1c28';
    ctx.beginPath(); ctx.arc(cx - r * 0.34, cy + r * 0.08, r * 0.09, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.34, cy + r * 0.08, r * 0.09, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.38, r * 0.34, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  }
  function drawTable(ctx, view) {
    var s = view.state, rival = s.rival;
    dawnSky(ctx);
    // top bar: title, headline decision, stamp totals
    text(ctx, 'DEAD LETTERS AT DAWN', 20, 28, 20, '#ffd98a');
    var headline = s.bid === null
      ? 'BID YOUR TRICKS — MISS AND STAMPS BURN'
      : 'BID ' + s.bid + ' OF 9 — MISS BY ONE AND 8 STAMPS BURN';
    text(ctx, headline, 648, 28, 26, '#ffffff', 'center');
    text(ctx, 'YOU ' + s.stamps + ' ⚑ : ' + s.rivalStamps + ' RIVAL', 1262, 28, 24, '#ffd23e', 'right');
    // left panel: rival + habit + telegraph
    ctx.fillStyle = 'rgba(10,16,34,0.82)';
    D.roundRect(ctx, 22, 70, 252, 284, 14); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.stroke();
    portrait(ctx, rival, 148, 128, 42);
    text(ctx, rival.name, 148, 192, 25, '#ffffff', 'center');
    text(ctx, rival.title, 148, 218, 17, '#ffd98a', 'center');
    text(ctx, '“' + rival.habit + '”', 148, 244, 17, '#d9f2f0', 'center', 'italic');
    ctx.fillStyle = '#b3261e';
    D.roundRect(ctx, 36, 262, 224, 80, 10); ctx.fill();
    var baitSuit = Cards.suitOf(s.telegraph.bait);
    text(ctx, 'NEXT LEAD: ' + baitSuit.name, 148, 284, 21, '#ffffff', 'center');
    text(ctx, 'BAIT: ' + baitSuit.name + ' ' + s.telegraph.bait.rank, 148, 312, 21, '#ffd23e', 'center');
    text(ctx, 'she wants your trump', 148, 332, 16, '#ffffff', 'center', 'italic');
    // centre: dawn-wheel trump strip + trick counter
    var trump = Cards.SUITS[E.TRUMP_ORDER.indexOf(E.trumpAt(Math.min(s.trick, 9)))];
    var next = Cards.SUITS[E.TRUMP_ORDER.indexOf(E.trumpAt(Math.min(s.trick, 9) + 1))];
    text(ctx, 'TRUMP NOW: ' + trump.name, 592, 82, 22, '#ffd23e', 'center');
    D.drawShape(ctx, trump.shape, 440, 82, 17, trump.color === '#4b3a9e' ? '#b7aef2' : trump.color);
    text(ctx, '→ NEXT ' + next.name, 742, 82, 19, '#d9f2f0', 'left');
    text(ctx, 'TRICK ' + Math.min(s.trick, 9) + '/9 · WON ' + s.won[0] +
      (s.bid === null ? '' : ' · BID ' + s.bid), 592, 108, 21, '#ffffff', 'center');
    // four trick slots: Fern, Bram, YOU, Sella
    var seatNames = ['YOU', rival.name.split(' ')[0] + ' ' + (rival.name.split(' ')[1] || ''), 'BRAM', 'SELLA'];
    var order = [1, 2, 0, 3];
    order.forEach(function (seat, i) {
      var x = 300 + i * 152, y = 132;
      text(ctx, seat === 0 ? 'YOU' : seatNames[seat], x + 69, y - 2, 17,
        seat === 0 ? '#ffd23e' : '#d9f2f0', 'center');
      var play = null;
      s.current.forEach(function (p) { if (p.seat === seat) play = p; });
      if (play) {
        var lift = view.animSeat === seat ? view.animLift || 0 : 0;
        D.drawCard(ctx, play.card, x, y + 12 - lift, 138, 196, {
          lift: true, highlight: seat === 1 && play.card === s.telegraph.bait,
          tag: seat === 1 && play.card === s.telegraph.bait ? '★ BAIT' : null
        });
      } else {
        D.drawCard(ctx, { suit: 'night', rank: 1 }, x, y + 12, 138, 196, { faceDown: true });
        if (seat === 0) text(ctx, 'YOUR PLAY', x + 69, y + 226, 18, '#ffd23e', 'center');
      }
    });
    // right panel: numbered priced options + contract
    ctx.fillStyle = 'rgba(10,16,34,0.82)';
    D.roundRect(ctx, 912, 70, 346, 284, 14); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'PRICED PLAYS', 1085, 92, 21, '#ffd98a', 'center');
    var options = view.options || [];
    options.forEach(function (opt, i) {
      var y = 110 + i * 66;
      ctx.fillStyle = i === 0 ? 'rgba(46,139,58,0.35)' : i === 1 ? 'rgba(179,38,30,0.35)' : 'rgba(201,151,63,0.35)';
      D.roundRect(ctx, 926, y, 318, 58, 10); ctx.fill();
      text(ctx, opt.head, 940, y + 18, 20, '#ffffff');
      text(ctx, opt.sub, 940, y + 42, 17, '#d9f2f0', 'left', 'normal');
      text(ctx, opt.price, 1232, y + 29, 24, opt.priceColor || '#ffd23e', 'right');
    });
    var contractText = s.contract ? 'CONTRACT ' + s.contract.text : 'CONTRACT HARBOUR ×2 · GARDEN ×0';
    text(ctx, contractText, 1085, 332, 17, '#ffd23e', 'center');
    // bottom: your hand fanned + counts footer
    text(ctx, 'YOUR HAND', 24, 404, 20, '#ffd98a');
    text(ctx, s.hands[0].length + ' letters', 24, 432, 17, '#ffffff', 'left', 'normal');
    var hand = s.hands[0], legal = view.legal || [];
    hand.forEach(function (card, i) {
      var x = 150 + i * 96, y = 380;
      var isLegal = legal.indexOf(card) >= 0;
      D.drawCard(ctx, card, x, y - (isLegal && view.hover === i ? 10 : 0), 88, 92, {
        lift: isLegal, highlight: isLegal && view.hover === i
      });
      if (!isLegal && s.bid !== null) {
        ctx.fillStyle = 'rgba(10,16,34,0.45)';
        D.roundRect(ctx, x, y, 88, 92, 12); ctx.fill();
      }
    });
    text(ctx, '72 LETTERS · 12 POSTMASTERS', 1256, 404, 18, '#ffffff', 'right');
    text(ctx, '36 CONTRACTS · 24 RELICS · 9 DISTRICTS', 1256, 432, 18, '#ffffff', 'right');
    if (view.message) {
      ctx.fillStyle = 'rgba(10,16,34,0.88)';
      D.roundRect(ctx, 340, 338, 504, 34, 10); ctx.fill();
      text(ctx, view.message, 592, 355, 19, '#ffd23e', 'center');
    }
  }
  root.DeadLettersTable = { drawTable: drawTable, dawnSky: dawnSky, text: text, portrait: portrait, W: W, H: H };
})(typeof window !== 'undefined' ? window : globalThis);
