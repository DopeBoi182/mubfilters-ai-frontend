"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AiAvatar } from "@/components/AiCompanion";
import { LanguageToggle } from "@/components/LanguageToggle";
import { apiRequest } from "@/lib/api";
import { getToken, setAuth } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";

type AuthResponse = {
  token: string;
  user: {
    id: string;
    username: string;
  };
};

export default function AuthPage() {
  const router = useRouter();
  const { language, setLanguage } = useAppLanguage();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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

  return (
    <main className="centered-page">
      <div className="card auth-card">
        <LanguageToggle language={language} onChange={setLanguage} />

        <div className="brand-mark">
          <AiAvatar size={44} />
          <div className="brand-mark-text">
            <strong>AI Mubfilter</strong>
            <span>{t("brandSubtitle", language)}</span>
          </div>
        </div>

        <h1>{mode === "login" ? t("login", language) : t("register", language)}</h1>
        <p>{t("authDescription", language)}</p>

        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            placeholder={t("username", language)}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            minLength={3}
            required
          />
          <input
            type="password"
            placeholder={t("password", language)}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={3}
            required
          />
          {error ? <span className="error-text">{error}</span> : null}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? t("pleaseWait", language)
              : mode === "login"
                ? t("login", language)
                : t("createAccount", language)}
          </button>
        </form>

        <button
          type="button"
          className="text-button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? t("needAccount", language) : t("haveAccount", language)}
        </button>
      </div>
    </main>
  );
}
