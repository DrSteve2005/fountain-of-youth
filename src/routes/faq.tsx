import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/legal-page";
import {
  APP_VERSION,
  formatSats,
  isHallowSeason,
  isXmasSeason,
} from "@/lib/faucet";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/faq")({
  component: FaqPage,
  head: () => ({
    meta: [{ title: "FAQ · Fountain of Youth" }],
  }),
});

/**
 * The running routing-fee bill, read from the public pot endpoint.
 *
 * Renders nothing at all when the endpoint cannot be reached or has no fees to
 * report: the answer above it stands on its own, and a trust question is the
 * wrong place to show a figure that might be wrong.
 */
function FeeTotal() {
  const { t, locale } = useI18n();
  const pot = useQuery({
    queryKey: ["pot", "fees"],
    queryFn: async (): Promise<{ feeSats?: number }> => {
      const res = await fetch("/api/pot", {
        headers: { accept: "application/json" },
      });
      if (!res.ok) throw new Error("Pot did not answer.");
      return res.json();
    },
    staleTime: 60_000,
    retry: 0,
  });
  const feeSats = pot.data?.feeSats;
  if (typeof feeSats !== "number" || !Number.isFinite(feeSats) || feeSats <= 0) {
    return null;
  }
  return (
    <p className="mt-2 font-mono text-xs tabular-nums text-subtle">
      {t("faq.fees.total", { sats: formatSats(feeSats, locale) })}
    </p>
  );
}

function FaqPage() {
  const { t } = useI18n();
  return (
    <LegalPage kicker={`v${APP_VERSION}`} title={t("nav.faq")} updated={t("faq.updated")}>
      <LegalSection title={t("faq.maint.title")}>
        <p>{t("faq.maint.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.what.title")}>
        <p>{t("faq.what.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.why.title")}>
        <p>{t("faq.why.body")}</p>
      </LegalSection>

      <LegalSection id="fees" title={t("faq.fees.title")}>
        <p>{t("faq.fees.body")}</p>
        <FeeTotal />
      </LegalSection>

      <LegalSection title={t("faq.how.title")}>
        <p>{t("faq.how.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.phoenix.title")}>
        <p>{t("faq.phoenix.body")}</p>
      </LegalSection>

      <LegalSection id="wallets" title={t("faq.wallets.title")}>
        <p>
          {t("faq.wallets.body")} {t("know.fromFaq")}{" "}
          <Link to="/know" className="text-gold underline-offset-2 hover:underline">
            {t("nav.know")}
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title={t("faq.howMuch.title")}>
        <p>{t("faq.howMuch.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.streak.title")}>
        <p>{t("faq.streak.body")}</p>
      </LegalSection>

      {isHallowSeason() ? (
        <LegalSection title={t("faq.hallow.title")}>
          <p>{t("faq.hallow.body")}</p>
        </LegalSection>
      ) : null}

      {isXmasSeason() ? (
        <LegalSection title={t("faq.xmas.title")}>
          <p>{t("faq.xmas.body")}</p>
        </LegalSection>
      ) : null}

      <LegalSection title={t("faq.guide.title")}>
        <p>{t("faq.guide.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.legacy.title")}>
        <p>{t("faq.legacy.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.animals.title")}>
        <p>{t("faq.animals.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.fill.title")}>
        <p>{t("faq.fill.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.cap.title")}>
        <p>{t("faq.cap.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.sealed.title")}>
        <p>{t("faq.sealed.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.puzzle.title")}>
        <p>{t("faq.puzzle.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.mixer.title")}>
        <p>{t("faq.mixer.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.embed.title")}>
        <p>
          {t("faq.embed.body")}{" "}
          <Link to="/embed" className="text-gold underline-offset-2 hover:underline">
            {t("nav.embed")}
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title={t("faq.lang.title")}>
        <p>{t("faq.lang.body")}</p>
      </LegalSection>

      <LegalSection title={t("faq.feedback.title")}>
        <p>
          {t("faq.feedback.body")}{" "}
          <Link
            to="/feedback"
            className="text-gold underline-offset-2 hover:underline"
          >
            {t("nav.feedback")}
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title={t("faq.data.title")}>
        <p>
          {t("faq.data.body")}{" "}
          <Link
            to="/privacy"
            className="text-gold underline-offset-2 hover:underline"
          >
            {t("nav.privacy")}
          </Link>
          {" · "}
          <Link
            to="/terms"
            className="text-gold underline-offset-2 hover:underline"
          >
            {t("nav.terms")}
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
