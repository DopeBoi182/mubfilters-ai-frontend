"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/auth");
    }, 1600);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="centered-page">
      <div className="card loading-card">
        <h1>MUB AI</h1>
        <p>Preparing your experience...</p>
      </div>
    </main>
  );
}
