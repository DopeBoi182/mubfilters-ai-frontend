"use client";

import { FormEvent, useEffect, useId, useMemo, useState, type ComponentType } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell } from "@/components/AppShell";
import { AlertIcon, CardIcon, CashIcon, PlusIcon, TransferIcon, WalletIcon } from "@/components/Icons";
import { AnimatedNumber, Button } from "@/components/ui";
import { ApiError, apiRequest } from "@/lib/api";
import { clearAuth, getToken } from "@/lib/auth";
import { AppLanguage, TranslationKey, getLanguage, t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";

type ExpenseMethod = "cash" | "credit" | "transfer";

type Expense = {
  _id: string;
  method: ExpenseMethod;
  amount: number;
  spentOn: string;
  note?: string;
  createdAt: string;
};

type ExpenseListResponse = {
  expenses: Expense[];
};

type CreateExpenseResponse = {
  expense: Expense;
};

type SelectableUser = {
  id: string;
  username: string;
};

type UserListResponse = {
  users: SelectableUser[];
  currentUserId: string;
};

type ExpenseGroup = {
  date: string;
  items: Expense[];
  total: number;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const METHOD_OPTIONS: {
  value: ExpenseMethod;
  labelKey: TranslationKey;
  Icon: ComponentType<{ size?: number }>;
}[] = [
  { value: "cash", labelKey: "methodCash", Icon: CashIcon },
  { value: "credit", labelKey: "methodCredit", Icon: CardIcon },
  { value: "transfer", labelKey: "methodTransfer", Icon: TransferIcon },
];

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function formatRupiah(amount: number) {
  return rupiahFormatter.format(amount || 0);
}

const integerFormatter = new Intl.NumberFormat("id-ID");

function formatInteger(value: number) {
  return integerFormatter.format(value);
}

function todayDateString() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function shiftDate(dateString: string, days: number) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function groupByDate(expenses: Expense[]): ExpenseGroup[] {
  const groups: ExpenseGroup[] = [];

  for (const expense of expenses) {
    const last = groups[groups.length - 1];
    if (last && last.date === expense.spentOn) {
      last.items.push(expense);
      last.total += Number(expense.amount) || 0;
    } else {
      groups.push({ date: expense.spentOn, items: [expense], total: Number(expense.amount) || 0 });
    }
  }

  return groups;
}

function formatDateLabel(date: string, language: AppLanguage) {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export default function ExpensesPage() {
  const router = useRouter();
  const { language } = useAppLanguage();
  const methodPillId = useId();
  const [loading, setLoading] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState<SelectableUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [form, setForm] = useState(() => ({
    method: "cash" as ExpenseMethod,
    amount: "",
    spentOn: todayDateString(),
    note: "",
  }));

  async function loadExpensesForUser(userId: string) {
    if (!userId) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<ExpenseListResponse>(
        `/expenses?userId=${encodeURIComponent(userId)}`,
        {},
        true
      );
      setExpenses(data.expenses);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/auth");
      return;
    }

    apiRequest<UserListResponse>("/auth/users", {}, true)
      .then((data) => {
        setUsers(data.users);
        const defaultUserId = data.currentUserId || data.users[0]?.id || "";
        setSelectedUserId(defaultUserId);
        return loadExpensesForUser(defaultUserId);
      })
      .catch((loadError) => {
        if (loadError instanceof ApiError && loadError.status === 401) {
          clearAuth();
          router.replace("/auth");
          return;
        }
        setError(loadError instanceof Error ? loadError.message : t("loadingUsers", getLanguage()));
      })
      .finally(() => setLoadingUsers(false));
  }, [router]);

  const totalAmount = useMemo(
    () => expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0),
    [expenses]
  );

  const methodTotals = useMemo(() => {
    const totals: Record<ExpenseMethod, number> = { cash: 0, credit: 0, transfer: 0 };
    for (const expense of expenses) {
      totals[expense.method] += Number(expense.amount) || 0;
    }
    return totals;
  }, [expenses]);

  const groups = useMemo(() => groupByDate(expenses), [expenses]);

  // Entrance stagger per row, capped so long lists never feel slow.
  const rowDelays = useMemo(() => {
    const delays = new Map<string, number>();
    expenses.forEach((expense, index) => delays.set(expense._id, Math.min(index, 10) * 0.035));
    return delays;
  }, [expenses]);
  const selectedUser = users.find((user) => user.id === selectedUserId);

  const today = todayDateString();
  const yesterday = shiftDate(today, -1);
  const parsedAmount = Number(form.amount);
  const hasValidAmount = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const busy = saving || loading || loadingUsers;

  function labelForMethod(method: ExpenseMethod) {
    const option = METHOD_OPTIONS.find((candidate) => candidate.value === method);
    return option ? t(option.labelKey, language) : method;
  }

  function describeDate(date: string) {
    const formatted = formatDateLabel(date, language);
    if (date === today) return `${t("today", language)} · ${formatted}`;
    if (date === yesterday) return `${t("yesterday", language)} · ${formatted}`;
    return formatted;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.amount.trim()) return;

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Amount must be greater than 0");
      return;
    }

    setError("");
    setSaving(true);

    try {
      if (!selectedUserId) {
        setError("Please select a user");
        return;
      }

      await apiRequest<CreateExpenseResponse>(
        "/expenses",
        {
          method: "POST",
          body: JSON.stringify({
            expenseUserId: selectedUserId,
            method: form.method,
            amount: Math.round(parsedAmount),
            spentOn: form.spentOn,
            note: form.note.trim(),
          }),
        },
        true
      );

      await loadExpensesForUser(selectedUserId);
      setForm({
        method: "cash",
        amount: "",
        spentOn: todayDateString(),
        note: "",
      });
    } catch (saveError) {
      if (saveError instanceof ApiError && saveError.status === 401) {
        clearAuth();
        router.replace("/auth");
        return;
      }
      setError(saveError instanceof Error ? saveError.message : "Failed to save expense");
    } finally {
      setSaving(false);
    }
  }

  async function handleExpenseUserChange(nextUserId: string) {
    setSelectedUserId(nextUserId);
    setError("");
    try {
      await loadExpensesForUser(nextUserId);
    } catch (loadError) {
      if (loadError instanceof ApiError && loadError.status === 401) {
        clearAuth();
        router.replace("/auth");
        return;
      }
      setError(loadError instanceof Error ? loadError.message : t("loadingExpenses", language));
    }
  }

  const methodSegments = METHOD_OPTIONS.map((option) => ({
    ...option,
    amount: methodTotals[option.value],
    percent: totalAmount > 0 ? (methodTotals[option.value] / totalAmount) * 100 : 0,
  }));

  return (
    <AppShell>
      <div className="page">
        <motion.header
          className="page-header"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="page-eyebrow">
            <WalletIcon size={15} />
            {t("expenses", language)}
          </span>
          <h1 className="page-title">{t("expensesTitle", language)}</h1>
          <p className="page-subtitle">{t("expensesSubtitle", language)}</p>
        </motion.header>

        <motion.section
          className="stats"
          aria-label={t("expenseHistory", language)}
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
        >
          <motion.article
            className="glass stat-card stat-card-primary"
            variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }}
          >
            <span className="stat-label">{t("totalExpenses", language)}</span>
            <strong className="stat-value">
              <AnimatedNumber value={totalAmount} format={formatRupiah} />
            </strong>
            {selectedUser ? (
              <span className="stat-hint">
                {t("selectedUserHint", language)} {selectedUser.username}
              </span>
            ) : null}
          </motion.article>

          <motion.article
            className="glass stat-card"
            variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }}
          >
            <span className="stat-label">{t("totalTransactions", language)}</span>
            <strong className="stat-value">
              <AnimatedNumber value={expenses.length} format={formatInteger} />
            </strong>
            <span className="stat-hint">{t("transactionsSuffix", language)}</span>
          </motion.article>

          <motion.article
            className="glass stat-card stat-card-wide"
            variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }}
          >
            <span className="stat-label">{t("byMethod", language)}</span>
            <div
              className="method-bar"
              role="img"
              aria-label={methodSegments
                .map((segment) => `${t(segment.labelKey, language)} ${formatRupiah(segment.amount)}`)
                .join(", ")}
            >
              {methodSegments.map((segment) => (
                <motion.span
                  key={segment.value}
                  className={`method-bar-seg tone-${segment.value}`}
                  style={{ background: "var(--tone)" }}
                  initial={{ width: 0 }}
                  animate={{ width: `${segment.percent}%` }}
                  transition={{ duration: 0.9, ease: EASE }}
                />
              ))}
            </div>
            <div className="method-legend">
              {methodSegments.map((segment) => (
                <div key={segment.value} className={`method-legend-item tone-${segment.value}`}>
                  <span>
                    <i className="method-dot" aria-hidden />
                    {t(segment.labelKey, language)}
                  </span>
                  <strong>{formatRupiah(segment.amount)}</strong>
                </div>
              ))}
            </div>
          </motion.article>
        </motion.section>

        <div className="expense-grid">
          <motion.section
            className="glass card expense-form-card"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
          >
            <div>
              <h2 className="card-title">{t("saveExpense", language)}</h2>
              <p className="card-subtitle">{t("expensesSubtitle", language)}</p>
            </div>

            <form className="form" onSubmit={handleSubmit}>
              <div className="field">
                <label className="field-label" htmlFor="expense-user">
                  {t("expenseFor", language)}
                </label>
                <select
                  id="expense-user"
                  className="input select"
                  value={selectedUserId}
                  onChange={(event) => handleExpenseUserChange(event.target.value)}
                  disabled={saving || loadingUsers}
                >
                  {users.map((userOption) => (
                    <option key={userOption.id} value={userOption.id}>
                      {userOption.username}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field" role="radiogroup" aria-labelledby="expense-method-label">
                <span className="field-label" id="expense-method-label">
                  {t("method", language)}
                </span>
                <div className="segmented">
                  {METHOD_OPTIONS.map(({ value, labelKey, Icon }) => {
                    const selected = form.method === value;
                    return (
                      <label
                        key={value}
                        className={`segmented-option tone-${value} ${selected ? "selected" : ""}`}
                      >
                        <input
                          type="radio"
                          className="sr-only"
                          name="expense-method"
                          value={value}
                          checked={selected}
                          onChange={() => setForm((current) => ({ ...current, method: value }))}
                          disabled={busy}
                        />
                        {selected ? (
                          <motion.span
                            layoutId={`method-pill-${methodPillId}`}
                            className="segmented-pill"
                            transition={{ type: "spring", stiffness: 460, damping: 34 }}
                          />
                        ) : null}
                        <span className="segmented-face">
                          <Icon size={22} />
                          <span>{t(labelKey, language)}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="expense-amount">
                  {t("amountRupiah", language)}
                </label>
                <div className="input-wrap">
                  <span className="input-prefix" aria-hidden>
                    Rp
                  </span>
                  <input
                    id="expense-amount"
                    className="input has-prefix"
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    placeholder="0"
                    value={form.amount}
                    onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
                    disabled={busy}
                    required
                  />
                </div>
                <p className="amount-preview" aria-live="polite">
                  {hasValidAmount ? `${t("amountPreview", language)} ${formatRupiah(Math.round(parsedAmount))}` : "\u00A0"}
                </p>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="expense-date">
                  {t("date", language)}
                </label>
                <input
                  id="expense-date"
                  className="input"
                  type="date"
                  value={form.spentOn}
                  onChange={(event) => setForm((current) => ({ ...current, spentOn: event.target.value }))}
                  disabled={busy}
                  required
                />
                <div className="chip-row" role="group" aria-label={t("quickDate", language)}>
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={form.spentOn === today}
                    onClick={() => setForm((current) => ({ ...current, spentOn: today }))}
                    disabled={busy}
                  >
                    {t("today", language)}
                  </button>
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={form.spentOn === yesterday}
                    onClick={() => setForm((current) => ({ ...current, spentOn: yesterday }))}
                    disabled={busy}
                  >
                    {t("yesterday", language)}
                  </button>
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="expense-note">
                  {t("noteOptional", language)}
                </label>
                <input
                  id="expense-note"
                  className="input"
                  type="text"
                  maxLength={200}
                  value={form.note}
                  onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
                  disabled={busy}
                />
              </div>

              <Button
                type="submit"
                fullWidth
                icon={<PlusIcon size={18} />}
                loading={saving}
                disabled={loading || loadingUsers || !selectedUserId}
              >
                {saving ? t("savingExpense", language) : t("saveExpense", language)}
              </Button>
            </form>
          </motion.section>

          <motion.section
            className="glass card expense-list-card"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.35 }}
          >
            <div className="expense-list-head">
              <div>
                <h2 className="card-title">{t("expenseHistory", language)}</h2>
                {selectedUser ? <p className="card-subtitle">{selectedUser.username}</p> : null}
              </div>
              <span className="count-pill">
                {formatInteger(expenses.length)} {t("transactionsSuffix", language)}
              </span>
            </div>

            {loadingUsers || loading ? (
              <div role="status" aria-live="polite">
                <p className="sr-only">
                  {loadingUsers ? t("loadingUsers", language) : t("loadingExpenses", language)}
                </p>
                <div className="expense-groups" aria-hidden>
                  <div className="skeleton skeleton-row" />
                  <div className="skeleton skeleton-row" />
                  <div className="skeleton skeleton-row" />
                </div>
              </div>
            ) : null}

            {!loadingUsers && !loading && expenses.length === 0 ? (
              <motion.div
                className="empty-state"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Image src="/ai/ai-mascot-3-search.png" alt="" width={320} height={213} />
                <strong>{t("noExpensesYet", language)}</strong>
                <p>{t("emptyHint", language)}</p>
              </motion.div>
            ) : null}

            {!loadingUsers && !loading && expenses.length > 0 ? (
              <div className="expense-groups">
                {groups.map((group) => (
                  <section key={group.date} aria-label={describeDate(group.date)}>
                    <div className="expense-group-head">
                      <span>{describeDate(group.date)}</span>
                      <strong>{formatRupiah(group.total)}</strong>
                    </div>
                    <ul className="expense-rows">
                      <AnimatePresence initial={false}>
                        {group.items.map((expense) => {
                          const option = METHOD_OPTIONS.find((candidate) => candidate.value === expense.method);
                          const Icon = option?.Icon ?? WalletIcon;
                          const delay = rowDelays.get(expense._id) ?? 0;
                          return (
                            <motion.li
                              key={expense._id}
                              layout="position"
                              className={`expense-row tone-${expense.method}`}
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.96 }}
                              transition={{ duration: 0.4, ease: EASE, delay }}
                            >
                              <span className="expense-badge" aria-hidden>
                                <Icon size={20} />
                              </span>
                              <div className="expense-main">
                                <span className={`expense-note ${expense.note ? "" : "is-empty"}`}>
                                  {expense.note || t("noNote", language)}
                                </span>
                                <span className="expense-meta">{labelForMethod(expense.method)}</span>
                              </div>
                              <strong className="expense-amount">{formatRupiah(expense.amount)}</strong>
                            </motion.li>
                          );
                        })}
                      </AnimatePresence>
                    </ul>
                  </section>
                ))}
              </div>
            ) : null}
          </motion.section>
        </div>

        <AnimatePresence initial={false}>
          {error ? (
            <motion.div
              key="expense-error"
              className="alert"
              role="alert"
              style={{ marginTop: 16 }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              <AlertIcon size={18} />
              <span>{error}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
