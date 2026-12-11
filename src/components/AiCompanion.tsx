"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { AiMascotAsset, PopupSide, pickRandomMascot, pickRandomSide } from "@/lib/aiAssets";
import { useSessionMascot } from "@/lib/useSessionMascot";

type PopupItem = {
  id: string;
  asset: AiMascotAsset;
  side: PopupSide;
};

type AiCompanionProps = {
  assistantReplyCount: number;
};

export function AiCompanion({ assistantReplyCount }: AiCompanionProps) {
  const companionAsset = useSessionMascot();
  const [popups, setPopups] = useState<PopupItem[]>([]);
  const previousCountRef = useRef(assistantReplyCount);

  useEffect(() => {
    if (assistantReplyCount <= previousCountRef.current) {
      previousCountRef.current = assistantReplyCount;
      return;
    }

    previousCountRef.current = assistantReplyCount;

    const popup: PopupItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      asset: pickRandomMascot(companionAsset),
      side: pickRandomSide(),
    };

    setPopups((current) => [...current.slice(-2), popup]);

    const timer = window.setTimeout(() => {
      setPopups((current) => current.filter((item) => item.id !== popup.id));
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [assistantReplyCount, companionAsset]);

  return (
    <>
      <motion.aside
        className="ai-companion"
        aria-hidden
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <span className="ai-companion-halo" />
        <motion.div
          className="ai-companion-float"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src={companionAsset}
            alt=""
            width={360}
            height={240}
            className="ai-companion-image"
            priority
          />
        </motion.div>
      </motion.aside>

      <AnimatePresence>
        {popups.map((popup, index) => (
          <motion.div
            key={popup.id}
            className={`ai-popup ai-popup-${popup.side}`}
            style={{ bottom: `calc(${112 + index * 84}px + env(safe-area-inset-bottom, 0px))` }}
            aria-hidden
            initial={{ opacity: 0, y: 28, scale: 0.8, rotate: popup.side === "left" ? -6 : 6 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: -18, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
          >
            <Image src={popup.asset} alt="" width={72} height={72} className="ai-popup-image" />
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}

export function AiAvatar({ size = 40 }: { size?: number }) {
  const asset = useSessionMascot();

  return (
    <div className="avatar" style={{ width: size, height: size }}>
      <Image src={asset} alt="" width={size} height={size} aria-hidden />
    </div>
  );
}
