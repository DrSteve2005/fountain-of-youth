import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MIN_CLAIM_SATS,
  advertisedJackpotSats,
  jackpotSatsForPot,
  pourableSats,
} from "../src/lib/faucet.ts";

describe("pourableSats", () => {
  it("shows the wallet when it holds less than the record", () => {
    // The drained-wallet case: record still says thousands, wallet is empty.
    assert.equal(pourableSats(5_000, 0), 0);
    assert.equal(pourableSats(5_000, 3_000), 3_000);
  });

  it("never counts wallet sats beyond the record", () => {
    // The keeper's own sats or an uncommitted top-up are not pot.
    assert.equal(pourableSats(2_000, 10_000), 2_000);
  });

  it("shows the record when the two agree", () => {
    assert.equal(pourableSats(4_200, 4_200), 4_200);
  });

  it("treats junk and negatives as zero", () => {
    assert.equal(pourableSats(Number.NaN, 500), 0);
    assert.equal(pourableSats(500, Number.NaN), 0);
    assert.equal(pourableSats(500, Number.POSITIVE_INFINITY), 0);
    assert.equal(pourableSats(-10, 500), 0);
    assert.equal(pourableSats(500, -10), 0);
  });

  it("drops fractions of a sat", () => {
    assert.equal(pourableSats(100.9, 250), 100);
  });

  it("goes dry exactly where a pour stops fitting", () => {
    assert.ok(pourableSats(5_000, MIN_CLAIM_SATS - 1) < MIN_CLAIM_SATS);
    assert.ok(pourableSats(5_000, MIN_CLAIM_SATS) >= MIN_CLAIM_SATS);
  });
});

describe("advertisedJackpotSats", () => {
  it("advertises nothing from a pot that cannot pour", () => {
    assert.equal(advertisedJackpotSats(0), 0);
    assert.equal(advertisedJackpotSats(MIN_CLAIM_SATS - 1), 0);
    // The old fallback: an empty wallet behind a full record advertised the
    // record's jackpot. Capped first, it advertises none.
    assert.equal(advertisedJackpotSats(pourableSats(5_000, 0)), 0);
  });

  it("matches the pour schedule once the pot can pour", () => {
    for (const pot of [MIN_CLAIM_SATS, 100, 500, 3_000, 20_000]) {
      assert.equal(advertisedJackpotSats(pot), jackpotSatsForPot(pot));
    }
  });

  it("follows the wallet, not the record", () => {
    assert.equal(advertisedJackpotSats(pourableSats(20_000, 3_000)), jackpotSatsForPot(3_000));
  });
});
