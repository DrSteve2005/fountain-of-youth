import type { Lang } from "@/lib/faucet";
import { de } from "@/lib/i18n/de";
import { en } from "@/lib/i18n/en";
import { es } from "@/lib/i18n/es";
import { ms } from "@/lib/i18n/ms";
import { sv } from "@/lib/i18n/sv";

type Dict = Record<string, string>;

const TABLES: Record<Lang, Dict> = { en, es, ms, de, sv };

const ERROR_EN: Record<string, string> = {
  "That Lightning address already drank today.": "error.alreadyDrank",
  "This connection already poured enough today. Shared Wi‑Fi gets two drinks a day.":
    "error.ipCap",
  "This connection has opened enough new addresses. Drink from one that already knows the spring.":
    "error.farmClosed",
  "The spring has paid enough first drinks today. Come back tomorrow, or drink from one that already knows it.":
    "error.freshClosed",
  "New drinkers need a Lightning address like you@wallet.com. Your wallet shows one under Receive.":
    "error.lnurlClosed",
  "Drinks to this wallet's domain are paused: too many new addresses came from it. Use another wallet, or write to the keeper under Feedback.":
    "error.hostBanned",
  "The puzzle was too light. Try the pour again.": "error.puzzleLight",
  "The fountain is resting until tomorrow.": "error.resting",
  "Today's spring has run its course. Come back tomorrow.": "error.course",
  "The spring is recharging. Try again in a moment.": "error.recharge",
  "Real pours are Lightning only. Use a Lightning address like you@wallet.com.":
    "error.lnOnly",
  "Paste a Lightning address (name@host).": "error.pasteLn",
  "The spring is sealed. The keeper has not connected Lightning yet.": "error.sealed",
  "The puzzle expired. Try the pour again.": "error.puzzleExpired",
  "That was too fast. Drink like a human.": "error.tooFast",
  "The spring puzzle failed. Try again.": "error.puzzleFail",
  "That name is taken.": "error.nameTaken",
  "The spring is dry. Come back when the keeper fills it.": "error.dry",
  "The connected wallet does not have enough sats for a pour.": "error.walletLow",
  "That wallet sent a page instead of an invoice. The address was not rejected. Try again, or use another one.":
    "error.invoicePage",
  "That wallet could not make an invoice. The address was not rejected. Try again.":
    "error.invoiceSoft",
  "That Lightning address was not found. Check it and try again.": "error.addressMissing",
  "The spring could not send the pour. Your address is fine. The keeper's wallet may be empty or offline.":
    "error.payOffline",
  "The spring could not send the pour in time. Your address is fine. Try again.":
    "error.paySlow",
  "Lightning payment failed.": "error.payFail",
  "Slow down a moment, then try again.": "error.slow",
  "The spring is under maintenance. Streaks are frozen. Come back soon.": "error.maint",
  "Could not reach the fountain. Try again.": "error.reach",
};

export function lookup(lang: Lang, key: string): string {
  return TABLES[lang][key] ?? TABLES.en[key] ?? key;
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] == null ? "" : String(vars[name]),
  );
}

export function localeFor(lang: Lang): string {
  if (lang === "es") return "es-ES";
  if (lang === "ms") return "ms-MY";
  if (lang === "de") return "de-DE";
  if (lang === "sv") return "sv-SE";
  return "en-US";
}

export function errorKey(message: string): string | null {
  if (ERROR_EN[message]) return ERROR_EN[message]!;
  const held = " Your streak is held.";
  if (message.endsWith(held)) {
    const rest = message.slice(0, -held.length);
    return ERROR_EN[rest] ? `${ERROR_EN[rest]}|held` : "error.streakHeld";
  }
  return null;
}

const ADDRESS_FIELD = new Set([
  "Paste a Lightning address (name@host).",
  "Real pours are Lightning only. Use a Lightning address like you@wallet.com.",
  "Paste a Lightning address like you@wallet.com.",
  "That Lightning address was not found. Check it and try again.",
  "That LNURL is not valid.",
  "New drinkers need a Lightning address like you@wallet.com. Your wallet shows one under Receive.",
  "Drinks to this wallet's domain are paused: too many new addresses came from it. Use another wallet, or write to the keeper under Feedback.",
]);

/** Only a bad address paints the field. A dry spring or a silent host does not. */
export function addressFieldInvalid(message: string | null | undefined): boolean {
  return Boolean(message && ADDRESS_FIELD.has(message));
}

export { TABLES };
