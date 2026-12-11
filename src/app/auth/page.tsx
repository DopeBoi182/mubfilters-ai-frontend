"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AiAvatar } from "@/components/AiCompanion";
import { AlertIcon, BoxIcon, EyeIcon, EyeOffIcon, UsersIcon, WalletIcon } from "@/components/Icons";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Button } from "@/components/ui";
import { apiRequest } from "@/lib/api";
import { getToken, setAuth } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";
import { useSessionMascot } from "@/lib/useSessionMascot";

type AuthResponse = {
  token: string;
  user: {
    id: string;
    username: string;
  };
};

type AuthMode = "login" | "register";

const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export default function AuthPage() {
  const router = useRouter();
  const { language, setLanguage } = useAppLanguage();
  const mascot = useSessionMascot();
  const tabPillId = useId();
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (getToken()) {
      router.replace("/chat");
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const data = await apiRequest<AuthResponse>(
        mode === "login" ? "/auth/login" : "/auth/register",
        {
          method: "POST",
          body: JSON.stringify({ username, password }),
        }
      );

      setAuth(data.token, data.user.username);
      router.replace("/chat");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Authentication failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
  }

  const features = [
    { Icon: BoxIcon, label: t("authFeatureProducts", language) },
    { Icon: UsersIcon, label: t("authFeatureTeam", language) },
    { Icon: WalletIcon, label: t("authFeatureExpenses", language) },
  ];

  return (
    <main className="auth">
      <section className="auth-hero">
        <motion.div className="auth-hero-brand" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <AiAvatar size={40} />
          <span>AI Mubfilter</span>
        </motion.div>

        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div variants={item} className="auth-hero-art">
            <motion.div
              style={{ width: "100%" }}
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Image src={mascot} alt="" width={520} height={347} priority className="hero-image" />
            </motion.div>
          </motion.div>

          <motion.h2 variants={item} className="auth-hero-title">
            {t("authHeroTitle", language)}
          </motion.h2>
          <motion.p variants={item} className="auth-hero-body">
            {t("authHeroBody", language)}
          </motion.p>

          <motion.ul variants={container} className="auth-features">
            {features.map(({ Icon, label }) => (
              <motion.li key={label} variants={item} className="auth-feature">
                <span className="auth-feature-icon">
                  <Icon size={20} />
                </span>
                {label}
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>
      </section>

      <section className="auth-panel">
        <motion.div
          className="glass auth-card"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
        >
          <div className="auth-card-top">
            <div className="auth-card-brand">
              <AiAvatar size={44} />
              <div>
                <strong>AI Mubfilter</strong>
                <span>{t("brandSubtitle", language)}</span>
              </div>
            </div>
            <LanguageToggle language={language} onChange={setLanguage} />
          </div>

          <div className="tabs" role="tablist" aria-label={t("authModes", language)}>
            {(["login", "register"] as const).map((tabMode) => {
              const selected = mode === tabMode;
              return (
                <button
                  key={tabMode}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="tab"
                  onClick={() => switchMode(tabMode)}
                >
                  {selected ? (
                    <motion.span
                      layoutId={`auth-tab-${tabPillId}`}
                      className="tab-pill"
                      transition={{ type: "spring", stiffness: 480, damping: 36 }}
                    />
                  ) : null}
                  {t(tabMode, language)}
                </button>
              );
            })}
          </div>

          <div className="auth-heading" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <h1>{mode === "login" ? t("login", language) : t("register", language)}</h1>
                <p>{t("authDescription", language)}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label className="field-label" htmlFor="auth-username">
                {t("username", language)}
              </label>
              <input
                id="auth-username"
                className="input"
                type="text"
                placeholder={t("username", language)}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                minLength={3}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="auth-password">
                {t("password", language)}
              </label>
              <div className="input-wrap">
                <input
                  id="auth-password"
                  className="input has-affix"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("password", language)}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  minLength={3}
                  required
                />
                <button
                  type="button"
                  className="icon-button input-affix"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? t("hidePassword", language) : t("showPassword", language)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {error ? (
                <motion.div
                  key="auth-error"
                  className="form-error"
                  role="alert"
                  initial={{ opacity: 0, height: 0, marginTop: -8 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 0 }}
                  exit={{ opacity: 0, height: 0, marginTop: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <AlertIcon size={18} />
                  <span>{error}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <Button type="submit" fullWidth loading={isSubmitting}>
              {isSubmitting
                ? t("pleaseWait", language)
                : mode === "login"
                  ? t("login", language)
                  : t("createAccount", language)}
            </Button>
          </form>

          <button
            type="button"
            className="auth-switch"
            onClick={() => switchMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? t("needAccount", language) : t("haveAccount", language)}
          </button>
        </motion.div>
      </section>
    </main>
  );
}
