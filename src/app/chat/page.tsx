"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AiAvatar, AiCompanion } from "@/components/AiCompanion";
import { AppShell } from "@/components/AppShell";
import { AlertIcon, SendIcon, SparkIcon, TrashIcon } from "@/components/Icons";
import { Button } from "@/components/ui";
import { ApiError, apiRequest } from "@/lib/api";
import { clearAuth, getToken } from "@/lib/auth";
import { createWelcomeMessage } from "@/lib/greeting";
import { getLanguage, t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";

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

const WELCOME_ID = "welcome-greeting";

export default function ChatPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { language } = useAppLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const assistantReplyCount = useMemo(
    () =>
      messages.filter(
        (message) => message.role === "assistant" && message._id !== WELCOME_ID
      ).length,
    [messages]
  );

  // The welcome message follows the active language without touching stored state.
  const displayMessages = useMemo(
    () =>
      messages.map((message) =>
        message._id === WELCOME_ID ? { ...message, content: t("greeting", language) } : message
      ),
    [messages, language]
  );

  const showSuggestions =
    !loadingHistory && messages.length === 1 && messages[0]._id === WELCOME_ID && !sending;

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

  // Keep the newest message (or the typing indicator) in view.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [displayMessages, sending, loadingHistory, showSuggestions, reduceMotion]);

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
          prev.length === 1 && prev[0]._id === WELCOME_ID ? [] : prev;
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
      // Hand the cursor back so the conversation can continue without a click.
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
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

  function handleSuggestion(text: string) {
    setMessageInput(text);
    inputRef.current?.focus();
  }

  const suggestions = [
    t("suggestionPeople", language),
    t("suggestionYesterday", language),
    t("suggestionAddress", language),
    t("suggestionProducts", language),
  ];

  const timeFormatter = new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <AppShell>
      <div className="chat-layout">
        <section className="glass chat-panel" aria-label={t("chatLog", language)}>
          <header className="chat-panel-header">
            <div className="chat-panel-title">
              <AiAvatar size={44} />
              <div>
                <h1>AI Mubfilter</h1>
                <p className="chat-status">
                  <span className="status-dot" aria-hidden />
                  {t("online", language)} · {t("assistantTagline", language)}
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              icon={<TrashIcon size={16} />}
              onClick={handleClearSession}
              loading={clearing}
              disabled={loadingHistory}
              aria-label={t("clearSession", language)}
            >
              {clearing ? t("clearing", language) : t("clearSession", language)}
            </Button>
          </header>

          <div
            className="chat-scroll"
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label={t("chatLog", language)}
          >
            {loadingHistory ? (
              <>
                <p className="sr-only" role="status">
                  {t("loadingHistory", language)}
                </p>
                <div className="skeleton skeleton-bubble" style={{ width: "62%" }} aria-hidden />
                <div className="skeleton skeleton-bubble" style={{ width: "40%", alignSelf: "flex-end" }} aria-hidden />
                <div className="skeleton skeleton-bubble" style={{ width: "72%" }} aria-hidden />
              </>
            ) : (
              <AnimatePresence initial={false}>
                {displayMessages.map((message) => (
                  <motion.div
                    key={message._id}
                    className={`message-row ${message.role} ${message._id === WELCOME_ID ? "welcome" : ""}`}
                    initial={{ opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    {message.role === "assistant" ? (
                      <span className="message-avatar">
                        <AiAvatar size={30} />
                      </span>
                    ) : null}
                    <div className="message-content">
                      <div className="message-label">
                        {message.role === "user" ? t("you", language) : t("assistant", language)}
                      </div>
                      <div className="message-bubble">{message.content}</div>
                      {message._id !== WELCOME_ID ? (
                        <time className="message-time" dateTime={message.createdAt}>
                          {timeFormatter.format(new Date(message.createdAt))}
                        </time>
                      ) : null}
                    </div>
                  </motion.div>
                ))}

                {showSuggestions ? (
                  <motion.div
                    key="suggestions"
                    className="suggestions"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ delay: 0.25 }}
                  >
                    <span className="suggestions-title">
                      <SparkIcon size={15} />
                      {t("suggestionsTitle", language)}
                    </span>
                    <div className="suggestion-list">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          className="suggestion-chip"
                          onClick={() => handleSuggestion(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                ) : null}

                {sending ? (
                  <motion.div
                    key="typing"
                    className="message-row assistant"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    <span className="message-avatar" style={{ marginBottom: 0 }}>
                      <AiAvatar size={30} />
                    </span>
                    <div className="typing-bubble" role="status">
                      <span className="sr-only">{t("typing", language)}</span>
                      <span className="typing-dot" aria-hidden />
                      <span className="typing-dot" aria-hidden />
                      <span className="typing-dot" aria-hidden />
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            )}
          </div>

          <div className="composer-wrap">
            <form onSubmit={handleSendMessage} className="composer">
              <input
                ref={inputRef}
                className="composer-input"
                type="text"
                placeholder={t("chatPlaceholder", language)}
                aria-label={t("messageLabel", language)}
                value={messageInput}
                onChange={(event) => setMessageInput(event.target.value)}
                disabled={sending || loadingHistory}
                autoComplete="off"
                enterKeyHint="send"
                required
              />
              <Button
                type="submit"
                icon={<SendIcon size={18} />}
                disabled={sending || loadingHistory}
                aria-label={t("send", language)}
              >
                {sending ? t("sending", language) : t("send", language)}
              </Button>
            </form>

            <AnimatePresence initial={false}>
              {error ? (
                <motion.div
                  key="chat-error"
                  className="alert composer-error"
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  <AlertIcon size={18} />
                  <span>{error}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </section>

        {/* Mounted after history loads so its baseline is the loaded count: only new replies pop. */}
        {loadingHistory ? null : <AiCompanion assistantReplyCount={assistantReplyCount} />}
      </div>
    </AppShell>
  );
}
