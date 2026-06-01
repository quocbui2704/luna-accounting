"use client";

import { useRouter } from "next/navigation";

export default function LanguageToggle({ current = "en" }: { current?: "en" | "vi" }) {
  const router = useRouter();

  function setLang(lang: "en" | "vi") {
    document.cookie = `luna_lang=${lang}; path=/; max-age=31536000`;
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1 rounded-full border border-pink-400/20 bg-white/5 p-1">
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-3 py-1 text-xs font-black ${
          current === "en" ? "bg-pink-500 text-white" : "text-white/45 hover:text-white"
        }`}
      >
        EN
      </button>

      <button
        type="button"
        onClick={() => setLang("vi")}
        className={`rounded-full px-3 py-1 text-xs font-black ${
          current === "vi" ? "bg-pink-500 text-white" : "text-white/45 hover:text-white"
        }`}
      >
        VI
      </button>
    </div>
  );
}
