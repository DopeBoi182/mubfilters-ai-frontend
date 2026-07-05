"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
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
      <aside className="ai-companion" aria-hidden>
        <Image
          src={companionAsset}
          alt=""
          width={160}
          height={160}
          className="ai-companion-image"
          priority
        />
      </aside>

      {popups.map((popup, index) => (
        <div
          key={popup.id}
          className={`ai-popup ai-popup-${popup.side}`}
          style={{ bottom: `calc(${88 + index * 80}px + env(safe-area-inset-bottom, 0px))` }}
          aria-hidden
        >
          <Image src={popup.asset} alt="" width={72} height={72} className="ai-popup-image" />
        </div>
      ))}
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
