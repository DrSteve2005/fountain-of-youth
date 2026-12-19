import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HOST_BAN_HOURS, HOST_SETTLED_MS, banDomain, hostBanLabel } from "../src/lib/faucet.ts";

const read = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("banDomain", () => {
  it("gives every subdomain the domain somebody pays for", () => {
    for (const host of ["farm.example", "a.farm.example", "x.y.z.farm.example"]) {
      assert.equal(banDomain(host), "farm.example");
    }
  });

  it("reads past capitals, spaces and a trailing dot", () => {
    assert.equal(banDomain(" LN.Farm.Example. "), "farm.example");
  });

  it("does not mistake a neighbour for a subdomain", () => {
    assert.equal(banDomain("notfarm.example"), "notfarm.example");
    assert.equal(banDomain("farm.example.org"), "example.org");
  });

  it("never closes a whole registry", () => {
    assert.equal(banDomain("wallet.co.uk"), "wallet.co.uk");
    assert.equal(banDomain("pay.wallet.com.br"), "wallet.com.br");
    assert.equal(banDomain("co.uk"), null);
    assert.equal(banDomain("com.br"), null);
  });

  it("closes one tenant of a shared host, not all of them", () => {
    assert.equal(banDomain("farm1.lnbits.com"), "farm1.lnbits.com");
    assert.equal(banDomain("a.farm1.lnbits.com"), "farm1.lnbits.com");
    assert.equal(banDomain("lnbits.com"), "lnbits.com");
  });

  it("turns down what is not a domain", () => {
    for (const raw of ["", "com", "localhost", "a..example", ".example", "10.0.0.1", "a b.example", "you@wallet.com"]) {
      assert.equal(banDomain(raw), null, raw);
    }
  });
});

describe("the ban", () => {
  it("is always temporary, shortest first", () => {
    const hours = [...HOST_BAN_HOURS];
    assert.deepEqual(hours, [...hours].sort((a, b) => a - b));
    assert.ok(hours.every((h) => Number.isInteger(h) && h > 0 && h <= 90 * 24));
  });

  it("has a short one that spares streaks and a long one a farm cannot sit out", () => {
    assert.ok(HOST_BAN_HOURS.some((h) => h < 24));
    assert.ok(HOST_BAN_HOURS.some((h) => h * 3_600_000 > HOST_SETTLED_MS));
  });

  it("says its length in plain words", () => {
    assert.deepEqual([...HOST_BAN_HOURS].map(hostBanLabel), ["6 hours", "1 day", "30 days"]);
  });

  it("is asked before the puzzle and again before the pour", () => {
    const api = read("src/lib/faucet-api.ts");
    const challenge = api.indexOf("export const createChallenge");
    const claim = api.indexOf("export const claimSats");
    const watch = api.indexOf("export const getKeeperWatch");
    assert.ok(challenge > 0 && claim > challenge && watch > claim);
    assert.match(api.slice(challenge, claim), /await hostBanned\(sql, destination\)/);
    assert.match(api.slice(claim, watch), /await hostBanned\(sql, data\.destination\)/);
  });

  it("only a keeper can set or lift one", () => {
    const api = read("src/lib/faucet-api.ts");
    for (const name of ["banWalletHost", "liftWalletHost"]) {
      const body = api.slice(api.indexOf(`export const ${name} `)).split("\nexport ")[0] ?? "";
      const gate = body.indexOf("await keeperGate(data)");
      assert.ok(gate > 0, name);
      assert.ok(gate < body.indexOf("await getSql()"), name);
    }
  });

  it("has the same DDL at boot as in the migration", () => {
    const flat = (s: string) => s.replace(/\s+/g, " ");
    const ddl = /create table if not exists faucet_host_bans \([^;`]*\)/;
    const boot = ddl.exec(flat(read("src/lib/faucet-api.ts")))?.[0];
    const file = ddl.exec(flat(read("migrations/0036_host_bans.sql")))?.[0];
    assert.ok(boot && file);
    assert.equal(boot.trim(), file.trim());
  });
});

describe("the refusal message", () => {
  it("is the same sentence on the server and in the translation map", () => {
    const sent = /const HOST_BANNED =\s*"([^"]+)"/.exec(read("src/lib/faucet-api.ts"))?.[1];
    assert.ok(sent);
    assert.equal(read("src/lib/i18n/copy.ts").split(`"${sent}"`).length - 1, 2);
    assert.ok(read("src/lib/i18n/en.ts").includes(`"error.hostBanned":\n    "${sent}"`));
  });

  it("exists in every language", () => {
    for (const lang of ["en", "es", "ms", "de", "sv"]) {
      assert.match(read(`src/lib/i18n/${lang}.ts`), /"error\.hostBanned":/);
    }
  });
});
