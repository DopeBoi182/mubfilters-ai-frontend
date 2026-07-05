"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LanguageToggle } from "@/components/LanguageToggle";
import { t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";
import { useSessionMascot } from "@/lib/useSessionMascot";

export default function Home() {
  const router = useRouter();
  const { language, setLanguage } = useAppLanguage();
  const mascot = useSessionMascot();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/auth");
    }, 2200);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="centered-page">
      <div className="card loading-card">
        <LanguageToggle language={language} onChange={setLanguage} />
        <Image
          src={mascot}
          alt="AI Mubfilter"
          width={120}
          height={120}
          priority
          className="loading-emblem"
        />
        <h1>
          AI <span>Mubfilter</span>
        </h1>
        <p>{t("splashSubtitle", language)}</p>
        <div className="loading-ring" aria-hidden />
      </div>
    </main>
  );
}
