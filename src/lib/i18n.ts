export type AppLanguage = "id" | "en";

export const LANGUAGE_KEY = "mub_language";

const translations = {
  id: {
    splashSubtitle: "Menyiapkan asisten cerdas untuk Anda",
    brandSubtitle: "Asisten resmi MUB Filters",
    login: "Masuk",
    register: "Daftar",
    authDescription: "Lanjutkan untuk mulai percakapan dengan asisten AI kami.",
    username: "Username",
    password: "Password",
    pleaseWait: "Mohon tunggu...",
    createAccount: "Buat akun",
    needAccount: "Belum punya akun? Daftar",
    haveAccount: "Sudah punya akun? Masuk",
    user: "pengguna",
    you: "Anda",
    assistant: "AI Mubfilter",
    loadingHistory: "Memuat riwayat...",
    chatPlaceholder: "Tanyakan tentang produk MUB...",
    send: "Kirim",
    sending: "...",
    logout: "Keluar",
    clearSession: "Hapus sesi",
    clearing: "Menghapus...",
    clearConfirm:
      "Hapus semua riwayat chat? Tindakan ini tidak dapat dibatalkan.",
    greeting:
      "Halo! Saya AI Mubfilter. Saya siap membantu Anda terkait produk filter MUB, spesifikasi, kapasitas produksi, pengiriman, dan kontak tim kami. Silakan tanya apa yang Anda butuhkan.",
  },
  en: {
    splashSubtitle: "Preparing your smart assistant",
    brandSubtitle: "Official MUB Filters assistant",
    login: "Login",
    register: "Register",
    authDescription: "Continue to start chatting with our AI assistant.",
    username: "Username",
    password: "Password",
    pleaseWait: "Please wait...",
    createAccount: "Create account",
    needAccount: "Need an account? Register",
    haveAccount: "Already have an account? Login",
    user: "user",
    you: "You",
    assistant: "AI Mubfilter",
    loadingHistory: "Loading history...",
    chatPlaceholder: "Ask about MUB products...",
    send: "Send",
    sending: "...",
    logout: "Logout",
    clearSession: "Clear session",
    clearing: "Clearing...",
    clearConfirm: "Delete all chat history? This action cannot be undone.",
    greeting:
      "Hello! I'm AI Mubfilter. I can help you with MUB filter products, specifications, production capacity, delivery, and team contact details. What would you like to know?",
  },
} as const;

export type TranslationKey = keyof typeof translations.id;

export function getLanguage(): AppLanguage {
  if (typeof window === "undefined") return "id";
  const stored = localStorage.getItem(LANGUAGE_KEY);
  return stored === "en" ? "en" : "id";
}

export function setLanguage(language: AppLanguage) {
  localStorage.setItem(LANGUAGE_KEY, language);
}

export function t(key: TranslationKey, language: AppLanguage = "id"): string {
  return translations[language][key];
}
