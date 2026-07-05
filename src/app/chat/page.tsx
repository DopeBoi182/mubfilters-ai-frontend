"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AiAvatar, AiCompanion } from "@/components/AiCompanion";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ApiError, apiRequest } from "@/lib/api";
import { clearAuth, getToken } from "@/lib/auth";
import { createWelcomeMessage } from "@/lib/greeting";
import { AppLanguage, getLanguage, t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";
import { useUsername } from "@/lib/useUsername";

type ChatMessage = {
  _id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

type HistoryResponse = {
  messages: ChatMessage[];
};

type SendResponse = {
  messages: ChatMessage[];
};

export default function ChatPage() {
  const router = useRouter();
  const { language, setLanguage } = useAppLanguage();
  const username = useUsername();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  const assistantReplyCount = useMemo(
    () =>
      messages.filter(
        (message) => message.role === "assistant" && message._id !== "welcome-greeting"
      ).length,
    [messages]
  );

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/auth");
      return;
    }

    const initialLanguage = getLanguage();

    apiRequest<HistoryResponse>("/chat/history", {}, true)
      .then((data) => {
        if (data.messages.length === 0) {
          setMessages([createWelcomeMessage(initialLanguage)]);
          return;
        }

        setMessages(data.messages);
      })
      .catch((historyError) => {
        if (historyError instanceof ApiError && historyError.status === 401) {
          clearAuth();
          router.replace("/auth");
          return;
        }

        setError(historyError instanceof Error ? historyError.message : "Failed to load history");
      })
      .finally(() => setLoadingHistory(false));
  }, [router]);

  function handleLanguageChange(nextLanguage: AppLanguage) {
    setLanguage(nextLanguage);

    setMessages((prev) => {
      if (prev.length === 1 && prev[0]._id === "welcome-greeting") {
        return [createWelcomeMessage(nextLanguage)];
      }
      return prev;
    });
  }

  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = messageInput.trim();
    if (!trimmed) return;

    setError("");
    setSending(true);

    try {
      const data = await apiRequest<SendResponse>(
        "/chat",
        {
          method: "POST",
          body: JSON.stringify({ message: trimmed, language }),
        },
        true
      );

      setMessages((prev) => {
        const withoutWelcome =
          prev.length === 1 && prev[0]._id === "welcome-greeting" ? [] : prev;
        return [...withoutWelcome, ...data.messages];
      });
      setMessageInput("");
    } catch (sendError) {
      if (sendError instanceof ApiError && sendError.status === 401) {
        clearAuth();
        router.replace("/auth");
        return;
      }

      setError(sendError instanceof Error ? sendError.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  }

  function handleLogout() {
    clearAuth();
    router.replace("/auth");
  }

  async function handleClearSession() {
    const confirmed = window.confirm(t("clearConfirm", language));
    if (!confirmed) return;

    setError("");
    setClearing(true);

    try {
      await apiRequest("/chat/history", { method: "DELETE" }, true);
      setMessages([createWelcomeMessage(language)]);
      setMessageInput("");
    } catch (clearError) {
      if (clearError instanceof ApiError && clearError.status === 401) {
        clearAuth();
        router.replace("/auth");
        return;
      }

      setError(clearError instanceof Error ? clearError.message : "Failed to clear session");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="chat-shell">
      <main className="chat-page">
        <header className="chat-header">
          <div className="chat-header-top">
            <div className="chat-header-main">
              <AiAvatar size={40} />
              <div className="chat-header-text">
                <h1>AI Mubfilter</h1>
                <p>{username || t("user", language)}</p>
              </div>
            </div>
            <LanguageToggle language={language} onChange={handleLanguageChange} />
          </div>
          <div className="chat-header-toolbar">
            <button
              type="button"
              className="ghost-button danger-button"
              onClick={handleClearSession}
              disabled={clearing || loadingHistory}
            >
              {clearing ? t("clearing", language) : t("clearSession", language)}
            </button>
            <button type="button" className="ghost-button" onClick={handleLogout}>
              {t("logout", language)}
            </button>
          </div>
        </header>

        <section className="chat-messages">
          {loadingHistory ? (
            <p>{t("loadingHistory", language)}</p>
          ) : (
            messages.map((message) => (
              <div
                key={message._id}
                className={`message-row ${message.role} ${message._id === "welcome-greeting" ? "welcome" : ""}`}
              >
                <div className="message-content">
                  <div className="message-label">
                    {message.role === "user" ? t("you", language) : t("assistant", language)}
                  </div>
                  <div className="message-bubble">{message.content}</div>
                </div>
              </div>
            ))
          )}
        </section>

        <div className="chat-form-wrap">
          <form onSubmit={handleSendMessage} className="chat-form">
            <input
              type="text"
              placeholder={t("chatPlaceholder", language)}
              value={messageInput}
              onChange={(event) => setMessageInput(event.target.value)}
              disabled={sending || loadingHistory}
              required
            />
            <button type="submit" disabled={sending || loadingHistory}>
              {sending ? t("sending", language) : t("send", language)}
            </button>
          </form>
          {error ? <p className="error-text">{error}</p> : null}
        </div>
      </main>

      <AiCompanion assistantReplyCount={assistantReplyCount} />
    </div>
  );
}
