"use client";
import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="text-sm font-semibold px-3 py-1.5 rounded-full bg-ink text-[var(--bg)] min-h-[36px]"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        } catch {}
      }}
    >
      {ok ? "Copié ✓" : "Copier"}
    </button>
  );
}
