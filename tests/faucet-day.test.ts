import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DAY_MS,
  MIN_CLAIM_SATS,
  RELEASE_BURST_MS,
  SMALL_POT_FREE,
  dailyPourBudget,
  dayBudgetLeft,
  dayExhausted,
  dayHasRoom,
  dayOrdinaryRoom,
  dayPourFloor,
  fitOrdinaryPour,
  formatFillWait,
  minOrdinaryPour,
  msIntoUtcDay,
  msUntilNextPour,
  releaseBurstSats,
  releaseLevel,
  rollPour,
  type PourMark,
} from "../src/lib/faucet.ts";

/** A fixed UTC day, so these tests do not depend on when they are run. */
const DAY_START = Date.UTC(2026, 11, 4, 0, 0, 0);
const at = (hours: number, minutes = 0) => DAY_START + hours * 3_600_000 + minutes * 60_000;
const NOON = at(12);
const LATE = at(23, 59);
const RELEASE_FLOOR_SATS = 5 * MIN_CLAIM_SATS;

/** 10,000 pot -> 3,000 day budget -> a 250 sat basin. */
const BUDGET = dailyPourBudget(10_000);
const BASIN = releaseBurstSats(BUDGET);

describe("msIntoUtcDay", () => {
  it("is zero at the UTC reset and a day at the end", () => {
    assert.equal(msIntoUtcDay(new Date(DAY_START)), 0);
    assert.equal(msIntoUtcDay(new Date(at(12))), 12 * 3_600_000);
  });
});

describe("the basin", () => {
  it("holds three hours of the day's budget", () => {
    assert.equal(RELEASE_BURST_MS, 3 * 3_600_000);
    assert.equal(BUDGET, 3_000);
    assert.equal(BASIN, Math.floor(3_000 * (RELEASE_BURST_MS / DAY_MS)));
    assert.equal(BASIN, 375);
  });

  it("never holds less than five minimum pours on a small pot", () => {
    assert.equal(releaseBurstSats(300), RELEASE_FLOOR_SATS);
    assert.equal(releaseBurstSats(0), RELEASE_FLOOR_SATS);
  });

  it("starts the day full, so the reset is not a race", () => {
    assert.equal(releaseLevel(BUDGET, DAY_START, DAY_START, []), BASIN);
  });

  it("throws away what would overflow: a quiet day banks nothing", () => {
    // Twenty-three idle hours would have trickled 2,875 sats. The basin still
    // holds 250 — this is what stops a quiet night being drained at dawn.
    assert.equal(releaseLevel(BUDGET, DAY_START, at(23), []), BASIN);
  });

  it("goes down by exactly what a pour took", () => {
    const pours: PourMark[] = [{ at: DAY_START, amount: 100 }];
    assert.equal(releaseLevel(BUDGET, DAY_START, DAY_START, pours), BASIN - 100);
  });

  it("refills at the day's budget spread over 24 hours", () => {
    // Drained at midnight, then one hour of refill: 3,000 / 24 = 125 sats.
    const pours: PourMark[] = [{ at: DAY_START, amount: BASIN }];
    assert.equal(releaseLevel(BUDGET, DAY_START, at(1), pours), 125);
    assert.equal(releaseLevel(BUDGET, DAY_START, at(2), pours), 250);
    // Three hours to refill the whole basin from empty.
    assert.equal(releaseLevel(BUDGET, DAY_START, at(3), pours), BASIN);
    // And it stops at the brim.
    assert.equal(releaseLevel(BUDGET, DAY_START, at(9), pours), BASIN);
  });

  it("cannot go below empty however much was poured", () => {
    const pours: PourMark[] = [{ at: DAY_START, amount: 99_999 }];
    assert.equal(releaseLevel(BUDGET, DAY_START, DAY_START, pours), 0);
  });

  it("replays a sequence of pours in order", () => {
    const pours: PourMark[] = [
      { at: at(0, 10), amount: 60 },
      { at: at(1, 0), amount: 90 },
      { at: at(1, 30), amount: 40 },
    ];
    // 375 (brim) - 60 = 315; +50min (104.2) = 419 -> brim 375; -90 = 285;
    // +30min (62.5) = 347.5; -40 = 307.5; +30min to 02:00 = 370.
    assert.equal(releaseLevel(BUDGET, DAY_START, at(2), pours), 370);
  });
});

describe("daily ordinary room", () => {
  it("has no limit while the 30% day is off (small pot)", () => {
    assert.equal(dayOrdinaryRoom(500, 0, 0), Number.POSITIVE_INFINITY);
    assert.equal(dayHasRoom(dayOrdinaryRoom(500, 0, 0)), true);
    assert.equal(dayBudgetLeft(500, 0, 0), Number.POSITIVE_INFINITY);
  });

  it("offers the basin at the reset, not the whole day", () => {
    assert.equal(dayOrdinaryRoom(10_000, 0, 0, [], DAY_START, DAY_START), BASIN);
  });

  it("still offers only the basin late in an unclaimed day", () => {
    assert.equal(dayOrdinaryRoom(10_000, 0, 0, [], DAY_START, LATE), BASIN);
  });

  it("counts jackpots in the pot but not against the ordinary room", () => {
    // 7,000 left, 3,000 paid today, all of it jackpot: the basin is untouched.
    assert.equal(dayOrdinaryRoom(7_000, 3_000, 0, [], DAY_START, LATE), BASIN);
  });

  it("is bounded by what is left of the day when that is the smaller", () => {
    // 3,000 budget, 2,900 ordinary already poured long ago: the basin has
    // refilled to the brim but only 100 sats of the day remain.
    const pours: PourMark[] = [{ at: DAY_START, amount: 2_900 }];
    assert.equal(dayBudgetLeft(7_100, 2_900, 2_900), 100);
    assert.equal(dayOrdinaryRoom(7_100, 2_900, 2_900, pours, DAY_START, LATE), 100);
  });

  it("never goes negative", () => {
    assert.equal(dayOrdinaryRoom(10_000, 5_000, 99_999, [], DAY_START, NOON), 0);
  });

  it("closes the day when less than one minimum pour is left", () => {
    assert.equal(dayHasRoom(MIN_CLAIM_SATS - 1), false);
    assert.equal(dayHasRoom(MIN_CLAIM_SATS), true);
    assert.equal(dayHasRoom(0), false);
  });
});

/** Drink as fast as the spring allows, from `fromMin` to `toMin`. */
function greedy(pot: number, fromMin: number, toMin: number, seed: PourMark[] = []) {
  const pours: PourMark[] = [...seed];
  let balance = pot - seed.reduce((s, p) => s + p.amount, 0);
  let spent = seed.reduce((s, p) => s + p.amount, 0);
  for (let min = fromMin; min < toMin; min += 1) {
    const now = DAY_START + min * 60_000;
    const floor = dayPourFloor(balance);
    const room = dayOrdinaryRoom(balance, spent, spent, pours, DAY_START, now);
    if (!dayHasRoom(room, floor)) continue;
    const roll = rollPour(balance, 0, false, false);
    const amount = fitOrdinaryPour(roll.amount, room);
    pours.push({ at: now, amount });
    spent += amount;
    balance -= amount;
  }
  return { pours, spent, balance };
}

describe("the 1am drain is throttled", () => {
  it("cannot take more than the basin plus two hours of refill", () => {
    const pot = 20_000;
    const budget = dailyPourBudget(pot);
    const { spent } = greedy(pot, 0, 120);
    const ceiling = releaseBurstSats(budget) + budget * (2 / 24);
    assert.ok(spent <= ceiling + MIN_CLAIM_SATS, `took ${spent}, ceiling ${ceiling}`);
    assert.ok(spent < budget * 0.25, `took ${((spent / budget) * 100).toFixed(1)}% of the day`);
  });

  it("cannot be drained in one second however many claimants race", () => {
    const pot = 20_000;
    const pours: PourMark[] = [];
    let balance = pot;
    let spent = 0;
    for (let i = 0; i < 200; i++) {
      const floor = dayPourFloor(balance);
      const room = dayOrdinaryRoom(balance, spent, spent, pours, DAY_START, NOON);
      if (!dayHasRoom(room, floor)) continue;
      const roll = rollPour(balance, 0, false, false);
      const amount = fitOrdinaryPour(roll.amount, room);
      pours.push({ at: NOON, amount });
      spent += amount;
      balance -= amount;
    }
    assert.ok(
      spent <= releaseBurstSats(dailyPourBudget(pot)),
      `200 claimants in one instant took ${spent}`,
    );
  });

  it("does not let a keeper refill be drained in an hour", () => {
    // A quiet day, then 70,000 sats dropped in at 20:00 UTC.
    const { pours, spent, balance } = greedy(20_000, 0, 20 * 60);
    const filled = balance + 70_000;
    let bal = filled;
    let used = 0;
    const after: PourMark[] = [...pours];
    for (let min = 20 * 60; min < 21 * 60; min += 1) {
      const now = DAY_START + min * 60_000;
      const room = dayOrdinaryRoom(bal, spent + used, spent + used, after, DAY_START, now);
      if (!dayHasRoom(room, dayPourFloor(bal))) continue;
      after.push({ at: now, amount: room });
      used += room;
      bal -= room;
    }
    const budget = dailyPourBudget(bal + spent + used);
    assert.ok(
      used < budget * 0.2,
      `the hour after a refill took ${used}, ${((used / budget) * 100).toFixed(0)}% of the day`,
    );
  });

  it("still pours the day out to steady traffic over 24 hours", () => {
    const pot = 20_000;
    const budget = dailyPourBudget(pot);
    const { spent } = greedy(pot, 0, 24 * 60);
    assert.ok(spent > budget * 0.9, `only poured ${spent} of ${budget}`);
    assert.ok(spent <= budget, `poured ${spent}, over the ${budget} budget`);
  });
});

describe("an empty slice is not a spent day", () => {
  const drained: PourMark[] = [{ at: NOON, amount: 1_000 }];

  it("does not call a filling spring exhausted", () => {
    assert.equal(
      dayHasRoom(dayOrdinaryRoom(9_000, 1_000, 1_000, drained, DAY_START, NOON)),
      false,
    );
    assert.equal(dayExhausted(9_000, 1_000, 1_000), false);
  });

  it("calls a spent day exhausted", () => {
    assert.equal(dayExhausted(7_010, 2_990, 2_990), true);
  });

  it("is never exhausted while the 30% day is off", () => {
    assert.equal(dayExhausted(SMALL_POT_FREE - 1, 0, 0, 999), false);
  });

  it("quotes a wait only while filling", () => {
    assert.ok(msUntilNextPour(9_000, 1_000, 1_000, drained, DAY_START, NOON) > 0);
    assert.equal(msUntilNextPour(10_000, 0, 0, [], DAY_START, NOON), 0);
    assert.equal(msUntilNextPour(7_010, 2_990, 2_990, [], DAY_START, NOON), 0);
  });

  it("quotes a wait that is actually long enough", () => {
    // The old bug: the wait ignored how far spending had run ahead of the
    // schedule, so people came back on time and found it still dry.
    for (const pot of [2_000, 5_000, 20_000, 100_000]) {
      for (const hour of [0, 3, 9, 15, 21]) {
        for (const frac of [0.2, 0.5, 0.9]) {
          const spent = Math.floor(dailyPourBudget(pot) * frac);
          const balance = pot - spent;
          const now = at(hour);
          const pours: PourMark[] = [{ at: now, amount: spent }];
          const floor = dayPourFloor(balance);
          if (dayHasRoom(dayOrdinaryRoom(balance, spent, spent, pours, DAY_START, now), floor)) continue;
          if (dayExhausted(balance, spent, spent, floor)) continue;
          const wait = msUntilNextPour(balance, spent, spent, pours, DAY_START, now, floor);
          const later = now + wait + 1_000;
          assert.ok(
            dayHasRoom(dayOrdinaryRoom(balance, spent, spent, pours, DAY_START, later), floor),
            `pot ${pot} h${hour} spent ${spent}: quoted ${Math.round(wait / 60_000)}min, still dry`,
          );
        }
      }
    }
  });
});

describe("the release and the pour schedule agree", () => {
  it("asks for a whole common sip, not one minimum pour", () => {
    assert.equal(minOrdinaryPour(20_000), 36);
    assert.equal(dayPourFloor(20_000), 36);
    assert.equal(dayHasRoom(24, dayPourFloor(20_000)), false);
    assert.equal(dayHasRoom(36, dayPourFloor(20_000)), true);
  });

  it("never asks for more than the basin can ever hold", () => {
    for (const pot of [1_000, 2_000, 5_000, 20_000, 100_000, 1_000_000]) {
      const floor = dayPourFloor(pot);
      assert.ok(
        floor <= releaseBurstSats(dailyPourBudget(pot)),
        `pot ${pot}: floor ${floor} exceeds the basin`,
      );
      assert.ok(floor >= MIN_CLAIM_SATS);
    }
  });

  it("calls the day done when less than a whole sip remains", () => {
    const floor = dayPourFloor(20_000);
    assert.equal(dayExhausted(14_030, 5_970, 5_970, floor), true);
    assert.equal(dayExhausted(14_030, 5_970, 5_970), false);
  });
});

describe("formatFillWait", () => {
  it("reads like something a person would say", () => {
    assert.equal(formatFillWait(0), "a minute");
    assert.equal(formatFillWait(45_000), "a minute");
    assert.equal(formatFillWait(20 * 60_000), "about 20 minutes");
    assert.equal(formatFillWait(60 * 60_000), "about an hour");
    assert.equal(formatFillWait(150 * 60_000), "about 3 hours");
  });
});

describe("fitOrdinaryPour", () => {
  it("leaves a pour that fits alone", () => {
    assert.equal(fitOrdinaryPour(50, 500), 50);
  });

  it("shrinks a pour to the room left", () => {
    assert.equal(fitOrdinaryPour(300, 120), 120);
  });

  it("never refuses an ordinary pour while the day is open", () => {
    for (let room = MIN_CLAIM_SATS; room <= 400; room++) {
      for (let amount = MIN_CLAIM_SATS; amount <= 1_500; amount += 7) {
        const fitted = fitOrdinaryPour(amount, room);
        assert.ok(fitted >= MIN_CLAIM_SATS, `room ${room}, amount ${amount}`);
        assert.ok(fitted <= room, `room ${room}, amount ${amount}`);
        assert.ok(fitted <= amount, `room ${room}, amount ${amount}`);
      }
    }
  });

  it("is unchanged while the 30% day is off", () => {
    assert.equal(fitOrdinaryPour(777, dayOrdinaryRoom(500, 0, 0)), 777);
  });
});

describe("end of day is not a jackpot window", () => {
  it("every real roll fits into any open room", () => {
    for (const pot of [1_000, 5_000, 50_000, 500_000]) {
      for (let room = MIN_CLAIM_SATS; room <= 300; room += 13) {
        for (let i = 0; i < 200; i++) {
          const roll = rollPour(pot, 0, false, false);
          const fitted = fitOrdinaryPour(roll.amount, room);
          assert.ok(fitted >= MIN_CLAIM_SATS && fitted <= room);
        }
      }
    }
  });
});
