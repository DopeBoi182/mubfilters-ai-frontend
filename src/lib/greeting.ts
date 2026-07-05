import { AppLanguage, t } from "@/lib/i18n";

export function createWelcomeMessage(language: AppLanguage = "id"): {
  _id: string;
  role: "assistant";
  content: string;
  createdAt: string;
} {
  return {
    _id: "welcome-greeting",
    role: "assistant",
    content: t("greeting", language),
    createdAt: new Date().toISOString(),
  };
}
