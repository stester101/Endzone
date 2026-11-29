// Settlement regression checks: spread, moneyline ties, voids, postponed/cancelled games, void-adjusted returns.
const assert=require('node:assert/strict'),M=require('../app/src/main/assets/markets.js');
const G=(as,hs,extra={})=>({id:'G',state:'final',as,hs,a:'AWY',h:'HOM',...extra});
const one=(leg,g)=>M.settle({legs:[leg]},()=>g);
const sp=(side,line)=>({game:'G',side,market:'spread',line});

// Spread: signed handicap on the selected team; adjusted tie is a push (void), never a win.
assert.equal(M.outcome(sp('away',-7),G(27,20)),'void');
assert.equal(one(sp('away',-7),G(27,20)),'won'); // all-void bet: stake returned via effectiveReturn
assert.equal(M.outcome(sp('away',-6.5),G(27,20)),'won');
assert.equal(M.outcome(sp('away',-7.5),G(27,20)),'lost');
assert.equal(M.outcome(sp('home',7),G(27,20)),'void');
assert.equal(M.outcome(sp('home',7.5),G(27,20)),'won');
assert.equal(M.outcome(sp('home',3),G(27,20)),'lost');
// Live adjusted lead is provisional.
assert.equal(M.outcome(sp('away',-3),G(27,20,{state:'live'})),'open');

// Moneyline: win, loss, tie = void.
assert.equal(M.outcome({game:'G',side:'away'},G(24,20)),'won');
assert.equal(M.outcome({game:'G',side:'home'},G(24,20)),'lost');
assert.equal(M.outcome({game:'G',side:'home'},G(20,20)),'void');
assert.equal(M.outcome({game:'G',side:'home'},G(20,20,{state:'live'})),'open');

// Postponed stays open; cancelled is void; missing game never loses.
assert.equal(M.outcome({game:'G',side:'away'},G(0,0,{state:'upcoming',postponed:true})),'open');
assert.equal(M.outcome({game:'G',side:'away',market:'points30'},G(0,0,{cancelled:true})),'void');
assert.equal(M.outcome({game:'G',side:'away'},undefined),'open');
// Missing scoring data on a final game: TD leg stays open, not lost.
assert.equal(M.outcome({game:'G',side:'away',market:'td1'},G(14,7,{scoringAvailable:false})),'open');
// Points thresholds are inclusive.
assert.equal(M.outcome({game:'G',side:'away',market:'points30'},G(30,7)),'won');
assert.equal(M.outcome({game:'G',side:'away',market:'points30'},G(29,7)),'lost');
// Manual results override.
assert.equal(M.outcome({game:'G',side:'away',result:'void'},G(0,30)),'void');

// Bet state and returns.
const games={A:G(27,20,{id:'A'}),B:G(30,10,{id:'B'}),C:G(20,20,{id:'C'}),L:G(27,20,{id:'L',state:'live'})};
const get=id=>games[id];
const acc={stake:10,legs:[{game:'A',side:'away',market:'spread',line:-7,odds:1.9},{game:'B',side:'away',odds:1.5}]};
assert.equal(M.settle(acc,get),'won');
assert.equal(M.effectiveReturn({...acc,returnOverride:28.5},get),15); // 10 × 1.0 × 1.5, not the stored 28.50
const accNoLegOdds={stake:10,odds:2.85,legs:[{game:'A',side:'away',market:'spread',line:-7},{game:'B',side:'away'}]};
const info=M.returnInfo(accNoLegOdds,get);assert.equal(info.adjustable,false);assert.equal(info.value,28.5);
const allVoid={stake:5,odds:2,legs:[{game:'C',side:'home',odds:2}]};
assert.equal(M.settle(allVoid,get),'won');assert.equal(M.effectiveReturn(allVoid,get),5);
const pending={stake:10,odds:3,legs:[{game:'B',side:'away',odds:1.5},{game:'L',side:'away',odds:2}]};
assert.equal(M.settle(pending,get),'open');assert.equal(M.returnInfo(pending,get).settled,false);assert.equal(M.effectiveReturn(pending,get),30);
const lost={stake:10,legs:[{game:'B',side:'home',odds:3},{game:'L',side:'away',odds:2}]};
assert.equal(M.settle(lost,get),'lost');assert.equal(M.returnInfo(lost,get).value,0);

// Seven-selection six-folds: 7 combinations, stake is per combination.
const legs=['A','B','C','D','E','F','H'].map(game=>({game,side:'away',odds:2}));
const folds=M.systemBets(legs,6,1);assert.equal(folds.length,7);assert.equal(folds.reduce((n,f)=>n+f.stake,0),7);assert.ok(folds.every(f=>f.return===64));
console.log('Settlement validated');
