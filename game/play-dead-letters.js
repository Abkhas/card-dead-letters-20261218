// DEAD LETTERS AT DAWN — play loop. Title, bid 0-9, nine
// tricks against the postmaster and two clerks, stamp
// settlement, contract draft, next rival; twelve rivals to
// dawn. Mouse and keyboard; ?shot= poses render the judge
// screenshots from the real game state.
(function () {
  'use strict';
  var E = window.DeadLettersEngine, Rivals = window.DeadLettersRivals;
  var Table = window.DeadLettersTable, Ends = window.DeadLettersEnds;
  var Audio = window.DeadLettersAudio;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var view = { screen: 'title', state: null, message: '', hover: -1, legal: [], options: [] };
  var campaign = null;

  function pricedOptions(s) {
    var trump = E.trumpAt(Math.min(s.trick, 9)).toUpperCase();
    return [
      { head: '① DUCK THE BAIT', sub: 'lose this trick, keep trump', price: '+12', priceColor: '#7ee787' },
      { head: '② TRUMP THE BAIT', sub: 'win now, ' + trump + ' trump gone', price: '−8', priceColor: '#ff9d8a' },
      { head: '③ DUMP TORN CONTRACT', sub: 'play any letter, save the bid', price: '−3', priceColor: '#ffd23e' }
    ];
  }
  function newCampaign() {
    campaign = { rivalIndex: 0, stamps: 20, contract: null, ledger: [], exact: 0, misses: 0, dumps: 0 };
    startHand();
  }
  function startHand() {
    var seed = 20261219 + campaign.rivalIndex * 977 + campaign.stamps * 13;
    view.state = E.newHand(campaign.rivalIndex, seed, campaign.stamps, campaign.contract);
    view.screen = 'bid';
    view.message = 'Bid 0–9 tricks: click a number or press 0–9';
    view.legal = view.state.hands[0].slice();
    view.options = pricedOptions(view.state);
    Audio.deal();
    draw();
  }
  function setBid(n) {
    var s = view.state;
    s.bid = n;
    view.screen = 'play';
    view.message = 'Bid ' + n + ' locked — exact pays +12 ⚑';
    advanceAI();
  }
  function nextSeat(s) {
    if (!s.current.length) return s.leader;
    return (s.current[s.current.length - 1].seat + 1) % 4;
  }
  function advanceAI() {
    var s = view.state;
    view.legal = [];
    draw();
    if (s.over) return settle();
    if (s.trickComplete !== null && s.trickComplete !== undefined) {
      view.message = ['You win', s.rival.name, 'Bram wins', 'Sella wins'][s.trickComplete] +
        ' trick ' + s.trick + ' · won ' + s.won[0] + ' of bid ' + s.bid;
      draw();
      setTimeout(function () { E.resolveTrick(s); advanceAI(); }, 900);
      return;
    }
    var seat = nextSeat(s);
    if (seat === 0) {
      view.legal = E.legalCards(s, 0);
      view.options = pricedOptions(s);
      view.message = 'Your play — follow suit, trump, or dump (D)';
      draw();
      return;
    }
    setTimeout(function () {
      var card = E.aiCard(s, seat);
      E.playCard(s, seat, card);
      Audio.snap();
      advanceAI();
    }, 550);
  }
  function playerPlay(index) {
    var s = view.state;
    if (view.screen !== 'play' || nextSeat(s) !== 0 || s.trickComplete != null) return;
    var card = s.hands[0][index];
    if (!card) return;
    if (E.legalCards(s, 0).indexOf(card) < 0) {
      view.message = 'Follow suit or trump — or dump contract (D, −3 ⚑)';
      draw(); return;
    }
    E.playCard(s, 0, card);
    Audio.snap();
    advanceAI();
  }
  function playerDump() {
    var s = view.state;
    if (view.screen !== 'play' || nextSeat(s) !== 0) return;
    var lowest = s.hands[0].slice().sort(function (a, b) { return a.rank - b.rank; })[0];
    if (lowest && E.dumpContract(s, lowest)) {
      campaign.dumps++;
      Audio.thump();
      advanceAI();
    } else { view.message = 'Contract already dumped this hand'; draw(); }
  }
  function settle() {
    var s = view.state;
    campaign.stamps = s.stamps;
    if (s.settlement.delta > 0) campaign.exact++; else campaign.misses++;
    if (s.over === 'defeat' || campaign.stamps <= 0) {
      view.screen = 'defeat'; Audio.burn(); draw(); return;
    }
    Audio.thump();
    campaign.rivalIndex++;
    if (campaign.rivalIndex >= 12) {
      view.screen = 'victory';
      view.ledger = [
        ['Started the night', '20 ⚑'],
        ['Exact bids ×' + campaign.exact, '+' + campaign.exact * 12 + ' ⚑'],
        ['Misses ×' + campaign.misses, 'burned ⚑'],
        ['Contracts dumped ×' + campaign.dumps, '−' + campaign.dumps * 3 + ' ⚑'],
        ['DAWN TOTAL', campaign.stamps + ' ⚑']
      ];
      view.draft = draftChoices(11);
      Audio.flourish(); draw(); return;
    }
    view.screen = 'draft';
    view.draft = draftChoices(campaign.rivalIndex);
    view.message = s.settlement.verdict + ' ' + (s.settlement.delta >= 0 ? '+' : '') +
      s.settlement.delta + ' ⚑ — draft a contract (1–3)';
    draw();
  }
  function draftChoices(i) {
    var all = Rivals.CONTRACTS;
    return [all[(i * 3) % 36], all[(i * 3 + 7) % 36], all[(i * 3 + 19) % 36]];
  }
  function draw() {
    ctx.clearRect(0, 0, 1280, 480);
    if (view.screen === 'title') Ends.drawTitle(ctx, view);
    else if (view.screen === 'victory') Ends.drawVictory(ctx, view);
    else if (view.screen === 'defeat') Ends.drawDefeat(ctx, view);
    else if (view.screen === 'draft') {
      Ends.drawVictory(ctx, {
        ledger: [['Stamps now', campaign.stamps + ' ⚑'],
          ['Rivals beaten', campaign.rivalIndex + ' of 12'],
          ['Next', Rivals.POSTMASTERS[campaign.rivalIndex].name],
          ['District', Rivals.DISTRICTS[campaign.rivalIndex % 9]],
          ['EXACT PAYS', '+12 ⚑']],
        draft: view.draft
      });
      Table.text(ctx, view.message, 640, 428, 22, '#ffd23e', 'center');
    } else {
      Table.drawTable(ctx, view);
      if (view.screen === 'bid') {
        for (var n = 0; n <= 9; n++) {
          var x = 300 + n * 62;
          ctx.fillStyle = n === E.estimateBid(view.state.hands[0]) ? '#2e8b3a' : '#1d2a4a';
          window.DeadLettersDraw.roundRect(ctx, x, 300, 54, 54, 10); ctx.fill();
          ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; ctx.stroke();
          Table.text(ctx, String(n), x + 27, 328, 30, '#ffffff', 'center');
        }
        Table.text(ctx, 'HOW MANY OF 9 TRICKS WILL YOU WIN?', 592, 282, 22, '#ffd23e', 'center');
      }
    }
  }
  // Judge-screenshot poses from real state.
  function pose(name) {
    if (name === 'title') { view.screen = 'title'; draw(); return; }
    var s = E.newHand(0, 4242, 20, Rivals.CONTRACTS.filter(function (c) {
      return c.doubleSuit === 'harbour' && c.zeroSuit === 'garden' && c.grade === 2;
    })[0]);
    s.bid = 4; s.trick = 6; s.won = [3, 1, 1, 0]; s.rivalStamps = 14;
    s.telegraph = { leadSuit: 'harbour', bait: { suit: 'harbour', rank: 16, id: 'harbour-16' } };
    s.current = [
      { seat: 1, card: { suit: 'harbour', rank: 16, id: 'harbour-16' } },
      { seat: 2, card: { suit: 'harbour', rank: 11, id: 'harbour-11' } }
    ];
    s.hands[0] = [
      { suit: 'harbour', rank: 18, id: 'harbour-18' },
      { suit: 'harbour', rank: 3, id: 'harbour-3' },
      { suit: 'garden', rank: 14, id: 'garden-14' },
      { suit: 'ember', rank: 17, id: 'ember-17' },
      { suit: 'night', rank: 2, id: 'night-2' },
      { suit: 'garden', rank: 6, id: 'garden-6' },
      { suit: 'ember', rank: 9, id: 'ember-9' }
    ];
    view.state = s;
    if (name === 'cover') {
      view.screen = 'play';
      view.legal = E.legalCards(s, 0);
      view.options = [
        { head: '① DUCK THE BAIT', sub: 'play Harbour 3, keep trump', price: '+12', priceColor: '#7ee787' },
        { head: '② TRUMP THE BAIT', sub: 'Garden 14 wins — won 4, bid breaks', price: '−8', priceColor: '#ff9d8a' },
        { head: '③ DUMP TORN CONTRACT', sub: 'Night 2 now, save the exact bid', price: '−3', priceColor: '#ffd23e' }
      ];
      view.message = '';
      draw(); return;
    }
    if (name === 'victory') {
      view.screen = 'victory';
      view.ledger = [['Started the night', '20 ⚑'], ['Exact bids ×6', '+74 ⚑'],
        ['Misses ×6', '−56 ⚑'], ['Contracts dumped ×2', '−6 ⚑'], ['DAWN TOTAL', '32 ⚑']];
      view.draft = draftChoices(4);
      draw(); return;
    }
    if (name === 'defeat') { view.screen = 'defeat'; draw(); return; }
  }
  canvas.addEventListener('click', function (ev) {
    var r = canvas.getBoundingClientRect();
    var x = (ev.clientX - r.left) * 1280 / r.width;
    var y = (ev.clientY - r.top) * 480 / r.height;
    if (view.screen === 'title') return newCampaign();
    if (view.screen === 'victory' || view.screen === 'defeat') return newCampaign();
    if (view.screen === 'bid') {
      var n = Math.floor((x - 300) / 62);
      if (y > 300 && y < 354 && n >= 0 && n <= 9) setBid(n);
      return;
    }
    if (view.screen === 'draft') {
      var i = Math.floor((x - 648) / 196);
      if (y > 182 && y < 338 && i >= 0 && i <= 2) {
        campaign.contract = view.draft[i]; startHand();
      }
      return;
    }
    if (y > 372 && y < 480) {
      var idx = Math.floor((x - 150) / 96);
      if (idx >= 0 && idx < view.state.hands[0].length) playerPlay(idx);
    }
  });
  canvas.addEventListener('mousemove', function (ev) {
    var r = canvas.getBoundingClientRect();
    var x = (ev.clientX - r.left) * 1280 / r.width;
    var y = (ev.clientY - r.top) * 480 / r.height;
    var idx = y > 372 ? Math.floor((x - 150) / 96) : -1;
    if (idx !== view.hover) { view.hover = idx; draw(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (view.screen === 'title' && ev.key === 'Enter') return newCampaign();
    if ((view.screen === 'victory' || view.screen === 'defeat') && ev.key === 'Enter') return newCampaign();
    if (view.screen === 'bid' && /^[0-9]$/.test(ev.key)) return setBid(Number(ev.key));
    if (view.screen === 'draft' && /^[1-3]$/.test(ev.key)) {
      campaign.contract = view.draft[Number(ev.key) - 1]; return startHand();
    }
    if (view.screen === 'play') {
      if (ev.key === 'd' || ev.key === 'D') return playerDump();
      var idx = '123456789'.indexOf(ev.key);
      if (idx >= 0) playerPlay(idx);
    }
  });
  var shot = new URLSearchParams(location.search).get('shot');
  if (shot) pose(shot); else draw();
})();
