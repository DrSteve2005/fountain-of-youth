import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  HALLOW_STREAK_DAYS,
  LEGACY_LIMIT,
  LNURL_KNOWN_BEFORE,
  isBareLnurl,
  isClaimableLightning,
} from "../src/lib/faucet.ts";

const CODE = "lnurl1dp68gurn8ghj7etcv9khqmr99e3k7mf0d3h82unvwqhkyetzv5zzvfkk";

describe("isBareLnurl", () => {
  it("spots a raw code in any case, with spaces around it", () => {
    assert.equal(isBareLnurl(CODE), true);
    assert.equal(isBareLnurl(CODE.toUpperCase()), true);
    assert.equal(isBareLnurl(`  ${CODE}\n`), true);
  });

  it("leaves name@host alone, even when the name looks like a code", () => {
    assert.equal(isBareLnurl("you@wallet.com"), false);
    assert.equal(isBareLnurl(`${CODE}@wallet.com`), false);
    assert.equal(isBareLnurl("lnurl1@wallet.com"), false);
  });

  it("covers every claimable address that is not name@host", () => {
    for (const raw of [CODE, CODE.toUpperCase(), "lnurl1abc", "you@wallet.com"]) {
      assert.equal(isClaimableLightning(raw), true);
      assert.equal(isBareLnurl(raw), !raw.includes("@"));
    }
  });
});

describe("LNURL_KNOWN_BEFORE", () => {
  it("is the start of a UTC day, like every other day here", () => {
    assert.equal(LNURL_KNOWN_BEFORE.getTime() % 86_400_000, 0);
  });

  it("falls after Legacy and the Haunting closed, so those marks prove an old drinker", () => {
    assert.equal(LEGACY_LIMIT, 0);
    assert.ok(HALLOW_STREAK_DAYS > 1);
    assert.ok(LNURL_KNOWN_BEFORE.getTime() > Date.UTC(2026, 10, 1));
  });
});

describe("the refusal message", () => {
  const read = (path: string) =>
    readFileSync(new URL(`../src/lib/${path}`, import.meta.url), "utf8");

  it("is the same sentence on the server and in the translation map", () => {
    const sent = /const LNURL_CLOSED =\s*"([^"]+)"/.exec(read("faucet-api.ts"))?.[1];
    assert.ok(sent);
    const copy = read("i18n/copy.ts");
    assert.equal(copy.split(`"${sent}"`).length - 1, 2);
    assert.ok(read("i18n/en.ts").includes(`"error.lnurlClosed":\n    "${sent}"`));
  });

  it("exists in every language", () => {
    for (const lang of ["en", "es", "ms", "de", "sv"]) {
      assert.match(read(`i18n/${lang}.ts`), /"error\.lnurlClosed":/);
    }
  });
});
