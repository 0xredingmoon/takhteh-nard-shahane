import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLACK_BAR,
  BLACK_OFF,
  WHITE_BAR,
  WHITE_OFF,
  allCheckersInHome,
  applyMove,
  applyOpeningRoll,
  applyRollDice,
  canConfirmTurn,
  confirmTurn,
  createInitialMatch,
  evaluateWinType,
  getMaxLegalMoves,
  getPipCount,
  offerDouble,
  respondToDouble,
  swapDiceOrder,
  undoLastMove,
} from './backgammon';
import { chooseBotTurn } from './bot';

test('initial board has 15 checkers each and 167 pips each', () => {
  const match = createInitialMatch(3);
  let whiteCount = 0;
  let blackCount = 0;
  for (let p = 1; p <= 24; p++) {
    if (match.points[p] > 0) whiteCount += match.points[p];
    if (match.points[p] < 0) blackCount += -match.points[p];
  }
  assert.equal(whiteCount, 15);
  assert.equal(blackCount, 15);
  assert.equal(getPipCount(match, 'white'), 167);
  assert.equal(getPipCount(match, 'black'), 167);
});

test('opening roll handles tie and higher-die starter', () => {
  const match = createInitialMatch(3);
  const tied = applyOpeningRoll(match, 4, 4);
  assert.equal(tied.phase, 'opening');
  assert.equal(tied.openingRoll?.tied, true);

  const started = applyOpeningRoll(tied, 5, 2);
  assert.equal(started.phase, 'moving');
  assert.equal(started.turn, 'white');
  assert.deepEqual(started.remainingDice, [5, 2]);
});

test('doubles grant 4 moves and undo restores state accurately', () => {
  let match = createInitialMatch(3);
  match = { ...match, phase: 'rolling', turn: 'white' };
  match = applyRollDice(match, 6, 6);
  assert.deepEqual(match.remainingDice, [6, 6, 6, 6]);

  const legal = getMaxLegalMoves(match, 'white');
  const firstMove = legal.find((m) => m.from === 24 && m.to === 18);
  assert.ok(firstMove, 'White should be able to move 24 -> 18 with a 6');

  const afterOne = applyMove(match, firstMove);
  assert.equal(afterOne.points[24], 1);
  assert.equal(afterOne.points[18], 1);
  assert.equal(afterOne.remainingDice.length, 3);

  const undone = undoLastMove(afterOne);
  assert.equal(undone.points[24], 2);
  assert.equal(undone.points[18], 0);
  assert.equal(undone.remainingDice.length, 4);
});

test('bar re-entry is mandatory before any board checker can move', () => {
  const match = createInitialMatch(3);
  match.phase = 'moving';
  match.turn = 'white';
  match.bar.white = 1;
  match.points[24] = 1;
  match.remainingDice = [3, 5];

  const legal = getMaxLegalMoves(match, 'white');
  assert.ok(legal.length > 0);
  assert.ok(
    legal.every((m) => m.from === WHITE_BAR),
    'All legal moves must enter from WHITE_BAR'
  );
  // White enters on 25 - die => 22 and 20
  assert.ok(legal.some((m) => m.to === 22 && m.die === 3));
  assert.ok(legal.some((m) => m.to === 20 && m.die === 5));
});

test('hitting a blot sends opponent checker to the bar', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.points[10] = 1; // White
  match.points[7] = -1; // Black blot
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [3];

  const legal = getMaxLegalMoves(match, 'white');
  assert.equal(legal.length, 1);
  assert.equal(legal[0].isHit, true);

  const next = applyMove(match, legal[0]);
  assert.equal(next.points[7], 1);
  assert.equal(next.bar.black, 1);
});

test('official rule: must play both dice if possible (cannot pick move that strands second die)', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  // Single white checker on 10. Dice are 3 and 4.
  // Point 7 is blocked by Black (-2). Point 6 is open. Point 3 is open.
  // So 10 -> 7 (die 3) is blocked, 10 -> 6 (die 4) -> 3 (die 3) plays BOTH dice!
  // Add a second white checker on 4 where 4->1 (die 3) is open, while 4->0 is NOT allowed (not all in home).
  // If white played 4->1 with die 3 first, then die 4 from 10->6 is STILL playable, so both work.
  // Better test: Single white checker on 20, Black blocks 14 (-2) and 17 (-2) is open, 12 (-2) blocked.
  // White on 10, White on 4. Dice: [5, 2].
  // Point 8 is open, point 3 is BLOCKED (-2). Point 5 is open, point 2 is BLOCKED (-2).
  // Move A: 10->5 (die 5), then 5->3 blocked, 4->2 blocked => ONLY 1 die played!
  // Move B: 10->8 (die 2), then 8->3 blocked... wait let's make 10->8 (2) -> 3 (5) OPEN!
  match.points[10] = 1;
  match.points[5] = -2; // blocks 10->5 directly
  match.points[8] = 0; // open!
  match.points[3] = 0; // open!
  // Put another white checker on 7 so die 5 can be played 7->2 if 2 is open, but then die 2 has no target if 5 & 8 are blocked:
  match.points.fill(0);
  match.points[10] = 1; // Can play 10->8 (die 2) then 8->3 (die 5) = 2 dice!
  match.points[15] = 1; // Can play 15->10 (die 5), Wait no: 15->10 lets 10->8!
  // Simplest forced-both-dice scenario:
  // Single white checker on 10, dice [3, 4], point 7 is open, point 6 is open, point 3 is open,
  // Now block point 3 only via one path? No, 10-3-4 = 3 and 10-4-3 = 3.
  // Two checkers: White on 10 and White on 8. Dice [5, 2].
  // Block 5 (-2), block 6 (-2), block 1 (-2). Leave 3 open and 8 open.
  // From 10: 10->8 (die 2) -> 3 (die 5) plays BOTH dice!
  // From 8: 8->3 (die 5) leaves checker on 10 which can STILL play 10->8 (die 2).
  // What if we block 8 (-2) and leave 5 open, and put second white checker on 7 with 2 blocked (-2) and 5 open?
  // White on 7 (can play 7->5 with 2, then 5->0 illegal since not all in home).
  // White on 10 (can play 10->5 with 5, or 10->8 blocked).
  // Let's block point 6 (-2) and point 2 (-2), put white on 8 and 9, dice [2, 3]:
  // Wait: put ONE white checker on 9, and ONE white checker on 4. Dice [5, 3].
  // Block 1 (-2) and block 6 (-2).
  // If you play 9->4 (die 5), then neither checker on 4 can play die 3 (4->1 is blocked!). Total = 1 die.
  // If you play 9->6 (blocked). Wait, if 9->6 is open, 9->6 (die 3) -> 1 blocked.
  // Let's make 10->7 (die 3) OPEN, 7->2 (die 5) OPEN, 10->5 (die 5) OPEN, 5->2 (die 3) OPEN -> both work.
  // To force a specific first die so both dice play:
  // Single white checker on 10. Dice [2, 5].
  // Point 8 is OPEN. Point 5 is BLOCKED (-2). Point 3 is OPEN.
  // Only 10->8 (die 2) followed by 8->3 (die 5) works, whereas 10->5 is blocked.
  // Now add a second white checker on 20, with 18 BLOCKED (-2) and 15 OPEN, and 13 BLOCKED (-2).
  // If you play 20->15 (die 5), then 15->13 blocked, AND 10->8 (die 2) is open -> still 2 dice!
  // Block 8 (-2) instead? No, put ONLY ONE checker on 20, and make 18 OPEN, 15 OPEN, 13 OPEN, 15->13 is die 2!
  // Aha: Put white on 7 (not home) and white on 5. Dice [4, 2].
  // Block 3 (-2), block 1 (-2). Leave 5 open, leave 3 blocked... wait:
  // White on 6 (14 checkers already borne off? No, 13 borne off, 1 on 7, 1 on 5).
  // Dice [2, 5].
  // If you play 7->5 (die 2), NOW all checkers are in home (both on 5), so you CAN bear off 5->0 with die 5! (2 dice played!)
  // If you play 7->2 (die 5), checker on 7 is now on 2, and if 3 is blocked (-2) and 5->3 blocked, 2->0 is NOT allowed if 7 wasn't home—wait 2 IS home! Then 2->0 with 2 works!
  // Block 2 (-2) and 3 (-2) and 1 (-2). Leave 5 open!
  // White has 1 checker on 7, 1 checker on 5, 13 borne off. Dice [2, 5].
  // Play 7->5 (die 2) => all in home => bear off 5->0 (die 5)! Total = 2 dice!
  // Play 5->0 (die 5) is ILLEGAL first because 7 is outside home!
  // Play 7->2 (die 5) is blocked!
  // Better: White on 8 (1), White on 6 (1), 13 borne off. Dice [2, 6].
  // Points 1, 2, 3, 4 all blocked by Black (-2).
  // If you move 8->6 (die 2): all checkers are now on 6 (home!), so 6->0 (die 6) bears off! Total = 2 moves!
  // If you move 8->2 (die 6): blocked. What if 2 is OPEN, and 4 is BLOCKED (-2)?
  // Move 8->2 (die 6): now white is on 6 and 2 (both home!), can move 6->4? Blocked! Can bear off 2->0 with die 2!
  // Block 4 (-2) AND put checker on 5 instead of 6, dice [3, 5]:
  // White on 8 (1), White on 5 (1), 13 borne off. Points 3, 2, 1 blocked (-2), point 5 open.
  // Move A: 8->5 (die 3) -> now all in home (two on 5) -> 5->0 (die 5) bears off! Total = 2 dice!
  // Move B: 8->3 (die 5) is blocked. What if 8->3 is OPEN, 3 is open, and 5->2 blocked, 3->0 is die 3 -> still 2!
  // What if white has 1 on 9, 1 on 5, 13 borne off? Dice [4, 5].
  // Move A: 9->5 (die 4) -> all in home -> 5->0 (die 5) -> 2 dice!
  // Move B: 9->4 (die 5) -> all in home, now dice left is [4]: 5->1 (blocked -2), 4->0 (bears off with 4) -> still 2!
  // Here is the classic textbook forced-both-dice position:
  // White has 1 checker on 24, 14 borne off (so cannot bear off).
  // Dice: [6, 1].
  // Black blocks 18 (-2) and 17 (-2). Wait no:
  // Black blocks 23 (-2)? No, leave 23 open, leave 17 open, block 18 (-2), and also put a white checker on 10 with 9 blocked (-2) and 4 OPEN, and 3 BLOCKED (-2).
  // Check:
  // Option 1: Move 10->4 (die 6). Remaining die [1]: 24->23 is OPEN! (2 dice)
  // Wait we want Option 1 to allow 1 die and Option 2 to allow 2 dice!
  // Easy! White has 1 checker on 10, 14 borne off (wait, only 1 checker on board: 10).
  // Wait with 1 checker, 10 - d1 - d2 = 10 - d2 - d1.
  // With 2 checkers: White on 10 and White on 6. Dice [4, 2].
  // Black blocks 8 (-2), 4 (-2), 2 (-2). Leave 6 open!
  // Wait: 10->6 (die 4) leaves 6->4 blocked!
  // Instead: White on 10 and White on 6. Black has 1 checker on 6? No, white is on 6.
  // Wait: Put White on 7 (1) and White on 10 (1), 13 borne off.
  // Dice [4, 5].
  // Block 2 (-2), 3 (-2), 5 (-2), 6 (-2). Wait:
  // If White moves 10->6 (die 4) -> NO, make 6 OPEN, 1 OPEN, 5 OPEN, 2 BLOCKED (-2), 3 BLOCKED (-2).
  // Put ONLY White on 10 (1), 14 checkers on 1 (home).
  // Wait if 14 checkers on 1, can move 1? No, 10 is outside home.
  // Put White on 10 (1) and White on 2 (14). Dice [6, 3].
  // Point 7 is OPEN, point 1 is OPEN, point 4 is BLOCKED (-2).
  // Can 10 play die 6? 10->4 is BLOCKED. Can 10 play die 3? 10->7 is OPEN, then 7->1 (die 6) is OPEN! (2 dice!)
  // Now also put 1 white checker on 12 with 9 BLOCKED (-2) and 6 OPEN and 3 BLOCKED (-2):
  // If you play 12->6 (die 6), remaining die is [3]: 10->7 is STILL open!
  // To make playing 6 strand die 3: put the ONLY checker that can play 3 on the point that ALSO plays 6!
  // White has 1 checker on 12, 14 checkers on 1 (cannot move).
  // Wait: 12->6 (6) -> 3 (3) vs 12->9 (3) -> 3 (6). If 9 is blocked and 6 is open, ONLY 12->6 works.
  // If 12 has 1 checker, 14 on 1, AND 10 has 1 checker? Wait:
  // White on 12 (1), White on 1 (14). Dice [6, 3].
  // Point 6 is OPEN, point 3 is BLOCKED (-2), point 9 is OPEN, point 3 is BLOCKED... no that's same sum.
  // Ah! Use BEARING OFF to break commutativity!
  // White has 1 checker on 7, 14 checkers on 1. Dice [1, 6].
  // Block 1? White owns 1!
  // Option A: Move 7->6 (die 1). Now ALL 15 checkers are in home! Move 6->0 (die 6) bears off! Total = 2 dice!
  // Option B: Move 7->1 (die 6). Now ALL 15 checkers are on point 1! Move 1->0 (die 1) bears off! Still 2 dice.
  // Now change dice to [2, 6] and put 14 checkers on 2, 1 checker on 7!
  // Block 1 (-2).
  // Option A: Move 7->5 (die 2) -> all in home! Highest occupied is 5, so die 6 bears off 5->0! Total = 2 dice!
  // Option B: Move 7->1 (die 6) -> BLOCKED!
  // Now instead put 14 checkers on 3, 1 checker on 7, dice [1, 4], block 2 (-2) and block 1 (-2)!
  // Option A: Move 7->6 (die 1) -> all in home! Can die 4 move 6->2? BLOCKED! Can die 4 bear off 3? NO because 6 is higher! Total = 1 die!
  // Option B: Move 7->3 (die 4) -> all in home (all on 3)! Can die 1 move 3->2? BLOCKED! Total = 1 die!
  // Now make point 2 OPEN and point 1 BLOCKED (-2), and white has 1 on 7, 14 on 2, dice [1, 3]!
  // Option A: 7->6 (die 1) -> all in home -> 6->3 (die 3) is OPEN -> 2 dice!
  // Option B: 7->4 (die 3) -> all in home -> 4->3 (die 1) is OPEN -> 2 dice!
  // Now block point 3 (-2) and leave point 5 OPEN, point 1 OPEN:
  // White on 7 (1), White on 4 (14). Dice [2, 3].
  // Block 3 (-2), block 1 (-2).
  // Option A: 7->5 (die 2) -> all in home (5 and 4) -> 5->2 (die 3) OPEN -> 2 dice!
  // Option B: 7->4 (die 3) -> all in home (all on 4!) -> 4->2 (die 2) OPEN -> 2 dice!
  // Now block 2 (-2), block 1 (-2), leave 3 OPEN!
  // White on 7 (1), White on 6 (1), 13 borne off. Dice [2, 5].
  // Option A: 7->5 (die 2) -> all in home (6 and 5) -> 5->0 (die 5) bears off! Total = 2 dice!
  // Option B: 7->2 (die 5) -> blocked!
  // What about 6->4 (die 2)? Wait: 6->4 (die 2) leaves 7 outside home, and 7->2 (die 5) is blocked, 4->0 illegal because 7 is outside home! So 6->4 ONLY plays 1 die!
  // YES!! That's a crystal-clear, 100% genuine forced-both-dice test!
  match.points.fill(0);
  match.borneOff.white = 13;
  match.points[7] = 1;
  match.points[6] = 1;
  match.points[2] = -2; // blocks 7->2
  match.points[1] = -2; // blocks 6->1
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [2, 5];

  const legal = getMaxLegalMoves(match, 'white');
  // 6->4 (die 2) would strand die 5 because 7->2 is blocked and 7 is still outside home!
  // Only 7->5 (die 2) allows 5->0 (die 5) to be played next!
  assert.equal(legal.length, 1);
  assert.equal(legal[0].from, 7);
  assert.equal(legal[0].to, 5);
  assert.equal(legal[0].die, 2);
});

test('official rule: if only one die can be played, must play the higher die', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.points[10] = 1;
  match.borneOff.white = 14;
  // Dice [2, 5]. 10->8 (die 2) is open, 10->5 (die 5) is open, but 3 is blocked (-2) so both cannot be played!
  match.points[3] = -2;
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [2, 5];

  const legal = getMaxLegalMoves(match, 'white');
  assert.equal(legal.length, 1);
  assert.equal(legal[0].die, 5);
  assert.equal(legal[0].to, 5);
});

test('bearing off allows exact die and overshoot from highest occupied home point', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.borneOff.white = 13;
  match.points[4] = 1;
  match.points[2] = 1;
  match.phase = 'moving';
  match.turn = 'white';
  match.remainingDice = [6, 2];

  assert.equal(allCheckersInHome(match.points, match.bar, 'white'), true);
  const legal = getMaxLegalMoves(match, 'white');
  // 6 must bear off from highest point (4 -> 0), NOT from 2!
  assert.ok(legal.some((m) => m.from === 4 && m.to === WHITE_OFF && m.die === 6));
  assert.ok(!legal.some((m) => m.from === 2 && m.to === WHITE_OFF && m.die === 6));
  // 2 can bear off from 2 -> 0
  assert.ok(legal.some((m) => m.from === 2 && m.to === WHITE_OFF && m.die === 2));
});

test('gammon (مارس) and backgammon (سیاه مارس) detection and doubling cube scoring', () => {
  const match = createInitialMatch(5);
  match.points.fill(0);
  match.borneOff.white = 15;
  match.borneOff.black = 0;
  match.points[15] = -15;
  assert.equal(evaluateWinType(match, 'white'), 'gammon');

  match.points[15] = -14;
  match.points[3] = -1; // Black checker inside White's home board (1..6)
  assert.equal(evaluateWinType(match, 'white'), 'backgammon');

  // Doubling cube accept & drop
  let m2 = createInitialMatch(5);
  m2.phase = 'rolling';
  m2.turn = 'white';
  m2 = offerDouble(m2, 'white');
  assert.equal(m2.phase, 'doubling_offer');

  const accepted = respondToDouble(m2, true);
  assert.equal(accepted.cubeValue, 2);
  assert.equal(accepted.cubeOwner, 'black');
  assert.equal(accepted.phase, 'rolling');

  const dropped = respondToDouble(m2, false);
  assert.equal(dropped.phase, 'round_over');
  assert.equal(dropped.scores.white, 1);
  assert.equal(dropped.lastRoundResult?.byDrop, true);
});

test('swapDiceOrder swaps non-double dice cleanly and bot chooses legal turn', () => {
  let match = createInitialMatch(3);
  match = applyOpeningRoll(match, 3, 6); // black starts with [3, 6]
  assert.equal(match.turn, 'black');
  const swapped = swapDiceOrder(match);
  assert.deepEqual(swapped.dice, [6, 3]);

  const botMoves = chooseBotTurn(match, 'hard');
  assert.equal(botMoves.length, 2);
  let cur = match;
  for (const mv of botMoves) {
    cur = applyMove(cur, mv);
  }
  assert.equal(canConfirmTurn(cur), true);
  const next = confirmTurn(cur);
  assert.equal(next.turn, 'white');
  assert.equal(next.phase, 'rolling');
});

test('black bar entry and bear off indices work symmetrically', () => {
  const match = createInitialMatch(3);
  match.points.fill(0);
  match.bar.black = 1;
  match.borneOff.black = 14;
  match.phase = 'moving';
  match.turn = 'black';
  match.remainingDice = [4];

  const barMoves = getMaxLegalMoves(match, 'black');
  assert.equal(barMoves.length, 1);
  assert.equal(barMoves[0].from, BLACK_BAR);
  assert.equal(barMoves[0].to, 4);

  // Black bear off from 22 with die 5 (overshoot since highest home for black is 22)
  const bearMatch = createInitialMatch(3);
  bearMatch.points.fill(0);
  bearMatch.borneOff.black = 14;
  bearMatch.points[22] = -1;
  bearMatch.phase = 'moving';
  bearMatch.turn = 'black';
  bearMatch.remainingDice = [5];

  const bearMoves = getMaxLegalMoves(bearMatch, 'black');
  assert.equal(bearMoves.length, 1);
  assert.equal(bearMoves[0].from, 22);
  assert.equal(bearMoves[0].to, BLACK_OFF);
});

test('getCombinedTargetsFrom finds single and multi-die chained moves for 1-tap mobile play', async () => {
  const { getCombinedTargetsFrom } = await import('./backgammon');
  let match = createInitialMatch(3);
  match = applyOpeningRoll(match, 5, 2); // White starts with [5, 2]
  // From point 13: 13->11 (die 2), 13->8 (die 5), AND combined 13->6 (2+5=7)!
  const targets = getCombinedTargetsFrom(match, 13);
  assert.ok(targets.has(11));
  assert.ok(targets.has(8));
  assert.ok(targets.has(6));
  assert.equal(targets.get(6)?.steps.length, 2);
  assert.equal(targets.get(6)?.totalPips, 7);
});

test('strict single-roll-per-turn guard prevents rolling dice multiple times', () => {
  let match = createInitialMatch(3);
  match = { ...match, phase: 'rolling', turn: 'white' };
  const rolledOnce = applyRollDice(match, 4, 2);
  assert.equal(rolledOnce.phase, 'moving');
  assert.deepEqual(rolledOnce.dice, [4, 2]);
  assert.equal(rolledOnce.rolledTurnId, rolledOnce.turnId);

  // Attempting to roll again in same turn must be a complete no-op
  const rolledAgain = applyRollDice(rolledOnce, 6, 6);
  assert.equal(rolledAgain, rolledOnce);
  assert.deepEqual(rolledAgain.dice, [4, 2]);
});

test('Crawford rule locks doubling cube for one game at targetScore - 1 and resignRound awards cubeValue', async () => {
  const { createNextRound, canOfferDouble, resignRound } = await import('./backgammon');
  let match = createInitialMatch(3);
  match = { ...match, phase: 'rolling', turn: 'white', scores: { white: 2, black: 0 } };
  const crawfordRound = createNextRound(match);
  assert.equal(crawfordRound.isCrawfordGame, true);
  assert.equal(crawfordRound.crawfordUsed, true);
  const readyCrawford = { ...crawfordRound, phase: 'rolling' as const, turn: 'white' as const };
  assert.equal(canOfferDouble(readyCrawford, 'white'), false);

  // Post-Crawford round unlocks doubling cube again
  const postCrawford = createNextRound({ ...readyCrawford, scores: { white: 2, black: 1 } });
  assert.equal(postCrawford.isCrawfordGame, false);
  const readyPost = { ...postCrawford, phase: 'rolling' as const, turn: 'black' as const };
  assert.equal(canOfferDouble(readyPost, 'black'), true);

  // Resign round awards cubeValue to opponent
  const resigned = resignRound(readyPost, 'black');
  assert.equal(resigned.phase, 'match_over');
  assert.equal(resigned.scores.white, 3);
  assert.equal(resigned.lastRoundResult?.byResign, true);
});


