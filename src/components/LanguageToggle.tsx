import { AppLanguage } from "@/lib/i18n";

type LanguageToggleProps = {
  language: AppLanguage;
  onChange: (language: AppLanguage) => void;
};

export function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  return (
    <div className="language-toggle" role="group" aria-label="Language">
      <button
        type="button"
        className={language === "id" ? "active" : ""}
        onClick={() => onChange("id")}
        aria-pressed={language === "id"}
      >
        ID
      </button>
      <button
        type="button"
        className={language === "en" ? "active" : ""}
        onClick={() => onChange("en")}
        aria-pressed={language === "en"}
      >
        EN
      </button>
    </div>
  );
}
