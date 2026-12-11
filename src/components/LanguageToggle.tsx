"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { AppLanguage } from "@/lib/i18n";

type LanguageToggleProps = {
  language: AppLanguage;
  onChange: (language: AppLanguage) => void;
};

const OPTIONS: { value: AppLanguage; label: string; name: string }[] = [
  { value: "id", label: "ID", name: "Bahasa Indonesia" },
  { value: "en", label: "EN", name: "English" },
];

export function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  // Scoped so two toggles on one screen (sidebar + top bar) never share a layout animation.
  const pillId = useId();

  return (
    <div className="language-toggle" role="group" aria-label="Language">
      {OPTIONS.map((option) => {
        const active = language === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className={active ? "active" : ""}
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            aria-label={option.name}
            lang={option.value}
          >
            {active ? (
              <motion.span
                layoutId={`lang-pill-${pillId}`}
                className="language-toggle-pill"
                transition={{ type: "spring", stiffness: 520, damping: 38 }}
              />
            ) : null}
            <span className="language-toggle-label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
