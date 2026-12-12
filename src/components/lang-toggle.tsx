import { Check, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/faucet";

const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "ms", label: "Bahasa Melayu" },
  { code: "de", label: "Deutsch" },
  { code: "sv", label: "Svenska" },
];

/**
 * Language picker collapsed to one small button in the header. Shows the
 * current code next to a globe; the choices open on tap.
 */
export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium tracking-wide text-muted uppercase outline-none transition-colors duration-150 ease-out hover:text-gold focus-visible:shadow-[0_0_0_3px_rgb(212_175_55_/_0.35)]"
        aria-label={t("legal.lang")}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Globe className="size-4" aria-hidden />
        {lang}
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={t("legal.lang")}
          className="absolute right-0 z-50 mt-1 min-w-44 rounded-xl bg-surface p-1 shadow-[0_0_0_1px_rgb(244_239_228_/_0.14),0_12px_32px_rgb(0_0_0_/_0.5)]"
        >
          {LANGS.map((item) => (
            <button
              key={item.code}
              type="button"
              role="menuitemradio"
              aria-checked={lang === item.code}
              onClick={() => {
                setLang(item.code);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm",
                lang === item.code
                  ? "text-gold"
                  : "text-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              {item.label}
              {lang === item.code ? (
                <Check className="size-4 shrink-0" aria-hidden />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
