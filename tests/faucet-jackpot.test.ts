import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  JACKPOT_MAX_CHANCE,
  JACKPOT_MIN_CHANCE,
  JACKPOT_STREAK_CAP,
  jackpotBoostPct,
  jackpotChance,
  nextJackpotOneIn,
} from "../src/lib/faucet.ts";

const MAX_STREAK = Math.round((JACKPOT_STREAK_CAP * 100) / 1);

describe("jackpot streak boost", () => {
  it("is advertised honestly: the displayed boost is the real delta", () => {
    // The old bug: below a ~24,000 pot the boost was clamped away, but
    // claim-card.tsx still rendered jackpotBoostPct(streak).
    for (const pot of [1_000, 5_000, 9_000, 16_000, 20_000, 24_000, 100_000, 1_000_000]) {
      for (const streak of [1, 7, 20, 30, MAX_STREAK, 500]) {
        const gain = jackpotChance(streak, pot) / jackpotChance(0, pot) - 1;
        assert.ok(
          Math.abs(gain * 100 - jackpotBoostPct(streak)) < 1e-9,
          `pot ${pot}, streak ${streak}: shown ${jackpotBoostPct(streak)}%, real ${(gain * 100).toFixed(2)}%`,
        );
      }
    }
  });

  it("a long streak still moves the odds on a small pot", () => {
    assert.equal(jackpotChance(0, 9_000), JACKPOT_MAX_CHANCE);
    assert.ok(jackpotChance(MAX_STREAK, 9_000) > jackpotChance(0, 9_000));
    assert.ok(Math.abs(jackpotChance(MAX_STREAK, 9_000) - 0.075) < 1e-9);
  });

  it("leaves mid and large pots where they were", () => {
    assert.ok(Math.abs(jackpotChance(0, 100_000) - 0.008) < 1e-9);
    assert.ok(Math.abs(jackpotChance(MAX_STREAK, 100_000) - 0.012) < 1e-9);
    assert.ok(Math.abs(jackpotChance(0, 1_000_000) - JACKPOT_MIN_CHANCE) < 1e-9);
  });

  it("never exceeds the boosted ceiling", () => {
    for (let pot = 500; pot <= 2_000_000; pot = Math.round(pot * 1.3)) {
      for (const streak of [0, 1, 20, MAX_STREAK, 9_999]) {
        const p = jackpotChance(streak, pot);
        const ceiling = JACKPOT_MAX_CHANCE * (1 + JACKPOT_STREAK_CAP);
        assert.ok(p > 0 && p <= ceiling + 1e-12, `pot ${pot}, streak ${streak}: ${p}`);
      }
    }
  });

  it("rises with the streak and never falls as the pot grows", () => {
    for (let pot = 500; pot <= 2_000_000; pot = Math.round(pot * 1.4)) {
      let prev = 0;
      for (const streak of [0, 5, 10, 25, 50, 100]) {
        const p = jackpotChance(streak, pot);
        assert.ok(p >= prev, `pot ${pot}: streak ${streak} dipped`);
        prev = p;
      }
    }
  });
});

describe("the chance players are told", () => {
  it("is the chance the next pour really rolls", () => {
    assert.equal(nextJackpotOneIn(0, 8_000), 20);
    assert.equal(nextJackpotOneIn(22, 8_000), Math.round(1 / jackpotChance(23, 8_000)));
    assert.equal(nextJackpotOneIn(22, 8_000), 16);
    assert.equal(nextJackpotOneIn(500, 8_000), 13);
  });

  it("matches the FAQ in every language", () => {
    const quoted = [
      [1_000, 0.05],
      [16_000, 0.05],
      [50_000, 0.016],
      [100_000, 0.008],
    ] as const;
    for (const [pot, chance] of quoted) {
      assert.ok(Math.abs(jackpotChance(0, pot) - chance) < 1e-9, `pot ${pot}`);
    }
    assert.ok(jackpotChance(0, 17_000) < 0.05);
    for (const lang of ["en", "es", "ms", "de", "sv"]) {
      const file = readFileSync(
        new URL(`../src/lib/i18n/${lang}.ts`, import.meta.url),
        "utf8",
      );
      const body = /"faq\.howMuch\.body":\s*"([^"]+)"/.exec(file)?.[1] ?? "";
      const plain = body.replaceAll("\\u00a0", " ");
      for (const figure of [/16[., ]000/, /50[., ]000/, /100[., ]000/, /\b5 ?%/, /1[.,]6 ?%/, /0[.,]8 ?%/]) {
        assert.match(plain, figure, `${lang} ${figure}`);
      }
    }
  });
});
