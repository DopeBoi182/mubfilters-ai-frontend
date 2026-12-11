"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LanguageToggle } from "@/components/LanguageToggle";
import { t } from "@/lib/i18n";
import { useAppLanguage } from "@/lib/useAppLanguage";
import { useSessionMascot } from "@/lib/useSessionMascot";

const EASE = [0.22, 1, 0.36, 1] as const;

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
    <main className="splash">
      <div className="splash-toggle">
        <LanguageToggle language={language} onChange={setLanguage} />
      </div>

      <div className="splash-stage" role="status" aria-live="polite">
        <motion.div
          className="splash-art"
          initial={{ opacity: 0, scale: 0.85, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <motion.div
            style={{ width: "100%" }}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
          >
            <Image
              src={mascot}
              alt="AI Mubfilter"
              width={420}
              height={280}
              priority
              className="splash-image"
            />
          </motion.div>
        </motion.div>

        <motion.h1
          className="splash-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}
        >
          AI <span className="accent-text">Mubfilter</span>
        </motion.h1>

        <motion.p
          className="splash-subtitle"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
        >
          {t("splashSubtitle", language)}
        </motion.p>

        <motion.div
          className="splash-progress"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <span />
        </motion.div>
      </div>
    </main>
  );
}
