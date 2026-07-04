"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api";
import { clearAuth, getToken, getUsername } from "@/lib/auth";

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
  const [username] = useState(getUsername);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/auth");
      return;
    }

    apiRequest<HistoryResponse>("/chat/history", {}, true)
      .then((data) => setMessages(data.messages))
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
          body: JSON.stringify({ message: trimmed }),
        },
        true
      );

      setMessages((prev) => [...prev, ...data.messages]);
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

  return (
    <main className="chat-page">
      <header className="chat-header">
        <div>
          <h1>MUB AI Chat</h1>
          <p>Logged in as {username || "user"}</p>
        </div>
        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="chat-messages">
        {loadingHistory ? (
          <p>Loading chat history...</p>
        ) : messages.length === 0 ? (
          <p>No messages yet. Start the conversation.</p>
        ) : (
          messages.map((message) => (
            <article key={message._id} className={`message-item ${message.role}`}>
              <h3>{message.role === "user" ? "You" : "AI"}</h3>
              <p>{message.content}</p>
            </article>
          ))
        )}
      </section>

      <form onSubmit={handleSendMessage} className="chat-form">
        <input
          type="text"
          placeholder="Type your message..."
          value={messageInput}
          onChange={(event) => setMessageInput(event.target.value)}
          disabled={sending}
          required
        />
        <button type="submit" disabled={sending}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>

      {error ? <p className="error-text">{error}</p> : null}
    </main>
  );
}
