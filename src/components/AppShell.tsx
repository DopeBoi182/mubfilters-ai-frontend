"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useId, type ComponentType, type ReactNode } from "react";
import { AiAvatar } from "@/components/AiCompanion";
import { ChatIcon, LogoutIcon, WalletIcon } from "@/components/Icons";
import { LanguageToggle } from "@/components/LanguageToggle";
import { clearAuth } from "@/lib/auth";
import { TranslationKey, t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";
import { useUsername } from "@/lib/useUsername";

type NavItem = {
  href: string;
  labelKey: TranslationKey;
  Icon: ComponentType<{ size?: number }>;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/chat", labelKey: "navChat", Icon: ChatIcon },
  { href: "/expenses", labelKey: "expenses", Icon: WalletIcon },
];

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { language, setLanguage } = useAppLanguage();
  const username = useUsername();
  const sidebarPillId = useId();
  const tabPillId = useId();

  const displayName = username || t("user", language);
  const initial = displayName.charAt(0).toUpperCase();

  function handleLogout() {
    clearAuth();
    router.replace("/auth");
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        {t("skipToContent", language)}
      </a>

      <aside className="sidebar">
        <div className="sidebar-brand">
          <AiAvatar size={44} />
          <div className="sidebar-brand-text">
            <strong>AI Mubfilter</strong>
            <span>{t("brandSubtitle", language)}</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label={t("mainNavigation", language)}>
          {NAV_ITEMS.map(({ href, labelKey, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`nav-link ${active ? "active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {active ? (
                  <motion.span
                    layoutId={`sidebar-pill-${sidebarPillId}`}
                    className="nav-link-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                ) : null}
                <Icon size={20} />
                <span>{t(labelKey, language)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <LanguageToggle language={language} onChange={setLanguage} />
          <div className="user-card">
            <span className="user-card-avatar" aria-hidden>
              {initial}
            </span>
            <div className="user-card-text">
              <span>{t("signedInAs", language)}</span>
              <strong title={displayName}>{displayName}</strong>
            </div>
            <button
              type="button"
              className="icon-button"
              onClick={handleLogout}
              aria-label={t("logout", language)}
              title={t("logout", language)}
            >
              <LogoutIcon size={18} />
            </button>
          </div>
        </div>
      </aside>

      <header className="topbar">
        <div className="topbar-brand">
          <AiAvatar size={36} />
          <div>
            <strong>AI Mubfilter</strong>
            <span>{displayName}</span>
          </div>
        </div>
        <LanguageToggle language={language} onChange={setLanguage} />
      </header>

      <main id="main" className="shell-main">
        {children}
      </main>

      <nav className="bottom-nav" aria-label={t("mainNavigation", language)}>
        {NAV_ITEMS.map(({ href, labelKey, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`bottom-nav-item ${active ? "active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {active ? (
                <motion.span
                  layoutId={`tab-pill-${tabPillId}`}
                  className="bottom-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              ) : null}
              <Icon size={22} />
              <span>{t(labelKey, language)}</span>
            </Link>
          );
        })}
        <button type="button" className="bottom-nav-item" onClick={handleLogout}>
          <LogoutIcon size={22} />
          <span>{t("logout", language)}</span>
        </button>
      </nav>
    </div>
  );
}
