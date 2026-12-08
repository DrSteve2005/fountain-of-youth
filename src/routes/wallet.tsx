import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { APP_VERSION } from "@/lib/faucet";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/wallet")({
  component: WalletPage,
  head: () => ({
    meta: [{ title: "Get a wallet · Fountain of Youth" }],
  }),
});

/**
 * The one page for someone who cannot drink yet because they have no Lightning
 * address. Three numbered steps and two warnings, and nothing else: the FAQ and
 * Good to Know both answer this somewhere in a long page, which is no use to
 * the person who is stuck looking at an empty address field right now.
 */
function WalletPage() {
  const { t } = useI18n();
  return (
    <LegalPage
      kicker={`v${APP_VERSION}`}
      title={t("nav.wallet")}
      updated={t("wallet.updated")}
    >
      <p>{t("wallet.lead")}</p>

      <LegalSection title={t("wallet.install.title")}>
        <p>{t("wallet.install.body")}</p>
      </LegalSection>

      <LegalSection title={t("wallet.copy.title")}>
        <p>{t("wallet.copy.body")}</p>
      </LegalSection>

      <LegalSection title={t("wallet.paste.title")}>
        <p>{t("wallet.paste.body")}</p>
      </LegalSection>

      <LegalSection title={t("wallet.onchain.title")}>
        <p>{t("wallet.onchain.body")}</p>
      </LegalSection>

      <LegalSection title={t("wallet.after.title")}>
        <p>
          {t("wallet.after.body")}{" "}
          <Link to="/know" className="text-gold underline-offset-2 hover:underline">
            {t("nav.know")}
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
