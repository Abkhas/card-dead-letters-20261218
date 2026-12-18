// Drawing letter-cards: cream stock, huge rank numeral, suit
// told by colour and a drawn shape (anchor, leaf, flame, moon).
(function (root) {
  'use strict';
  var Cards = root.DeadLettersCards;
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function drawShape(ctx, shape, cx, cy, s, color) {
    ctx.save();
    ctx.fillStyle = color; ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.16); ctx.lineCap = 'round';
    if (shape === 'anchor') {
      ctx.beginPath(); ctx.arc(cx, cy - s * 0.62, s * 0.24, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.38); ctx.lineTo(cx, cy + s * 0.72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy - s * 0.05); ctx.lineTo(cx + s * 0.5, cy - s * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy + s * 0.18, s * 0.58, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - s * 0.58, cy + s * 0.32); ctx.lineTo(cx - s * 0.78, cy + s * 0.05);
      ctx.lineTo(cx - s * 0.3, cy + s * 0.08); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + s * 0.58, cy + s * 0.32); ctx.lineTo(cx + s * 0.78, cy + s * 0.05);
      ctx.lineTo(cx + s * 0.3, cy + s * 0.08); ctx.closePath(); ctx.fill();
    } else if (shape === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.8);
      ctx.quadraticCurveTo(cx - s * 0.85, cy + s * 0.1, cx - s * 0.55, cy - s * 0.75);
      ctx.quadraticCurveTo(cx + s * 0.55, cy - s * 0.95, cx + s * 0.7, cy - s * 0.2);
      ctx.quadraticCurveTo(cx + s * 0.75, cy + s * 0.55, cx, cy + s * 0.8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.75);
      ctx.quadraticCurveTo(cx + s * 0.1, cy, cx + s * 0.45, cy - s * 0.6); ctx.stroke();
    } else if (shape === 'flame') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.95);
      ctx.quadraticCurveTo(cx + s * 0.75, cy - s * 0.1, cx + s * 0.55, cy + s * 0.45);
      ctx.quadraticCurveTo(cx + s * 0.35, cy + s * 0.9, cx, cy + s * 0.9);
      ctx.quadraticCurveTo(cx - s * 0.55, cy + s * 0.9, cx - s * 0.6, cy + s * 0.35);
      ctx.quadraticCurveTo(cx - s * 0.62, cy - s * 0.25, cx - s * 0.15, cy - s * 0.45);
      ctx.quadraticCurveTo(cx - s * 0.05, cy - s * 0.75, cx, cy - s * 0.95);
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.25);
      ctx.quadraticCurveTo(cx + s * 0.38, cy + s * 0.25, cx + s * 0.25, cy + s * 0.6);
      ctx.quadraticCurveTo(cx, cy + s * 0.88, cx - s * 0.28, cy + s * 0.6);
      ctx.quadraticCurveTo(cx - s * 0.35, cy + s * 0.2, cx, cy - s * 0.25);
      ctx.fill();
    } else { // moon
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.82, Math.PI * 0.42, Math.PI * 1.58);
      ctx.arc(cx + s * 0.38, cy, s * 0.66, Math.PI * 1.5, Math.PI * 0.5, true);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // A letter-card. big=true for trick cards (rank >= 44px).
  function drawCard(ctx, card, x, y, w, h, opts) {
    opts = opts || {};
    var suit = Cards.suitOf(card);
    ctx.save();
    if (opts.lift) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; }
    roundRect(ctx, x, y, w, h, Math.min(14, w * 0.1));
    ctx.fillStyle = opts.faceDown ? '#1d2a4a' : '#fdf6e3';
    ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = opts.highlight ? 5 : 3;
    ctx.strokeStyle = opts.highlight ? '#ffd23e' : suit.color;
    ctx.stroke();
    if (opts.faceDown) {
      ctx.strokeStyle = '#e8b84b'; ctx.lineWidth = 3;
      roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 10); ctx.stroke();
      drawShape(ctx, 'moon', x + w / 2, y + h / 2 - 8, w * 0.26, '#e8b84b');
      ctx.fillStyle = '#fdf6e3';
      ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('DEAD LETTER', x + w / 2, y + h - 18);
      ctx.restore(); return;
    }
    // suit band across the top, shape + name
    ctx.fillStyle = suit.color;
    roundRect(ctx, x, y, w, Math.max(26, h * 0.17), Math.min(14, w * 0.1)); ctx.fill();
    ctx.fillRect(x, y + Math.max(26, h * 0.17) - 8, w, 8);
    if (w >= 110) {
      drawShape(ctx, suit.shape, x + w * 0.16, y + h * 0.085, Math.min(15, w * 0.11), '#ffffff');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold ' + Math.min(21, w * 0.15) + 'px Georgia, serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(suit.name, x + w * 0.3, y + h * 0.09);
    } else {
      drawShape(ctx, suit.shape, x + w / 2, y + h * 0.085, Math.min(13, w * 0.13), '#ffffff');
    }
    // huge rank + big shape
    ctx.fillStyle = suit.color;
    ctx.font = 'bold ' + Math.round(h * 0.42) + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(card.rank), x + w / 2, y + h * 0.47);
    drawShape(ctx, suit.shape, x + w / 2, y + h * 0.8, Math.min(30, w * 0.24), suit.color);
    if (opts.tag) {
      ctx.fillStyle = '#b3261e';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(opts.tag, x + w / 2, y + h - 4);
    }
    ctx.restore();
  }
  root.DeadLettersDraw = { roundRect: roundRect, drawShape: drawShape, drawCard: drawCard };
})(typeof window !== 'undefined' ? window : globalThis);
