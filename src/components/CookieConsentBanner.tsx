"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, Check } from "lucide-react";
import { useCookieConsent } from "@/hooks/useCookieConsent";
import { useLang } from "@/i18n/LangProvider";

const CONTENT = {
  id: {
    title: "Penggunaan Cookies",
    desc:
      "Kami menggunakan cookies untuk menyimpan preferensi bahasa, dish terakhir dilihat, dan analitik (jika diizinkan). Cookies penting tetap aktif.",
    accept: "Terima Semua",
    decline: "Hanya Penting",
    learnMore: "Pelajari lebih lanjut",
  },
  en: {
    title: "Cookie Usage",
    desc:
      "We use cookies to store your language preference, recently viewed dishes, and analytics (if permitted). Essential cookies remain active.",
    accept: "Accept All",
    decline: "Essential Only",
    learnMore: "Learn more",
  },
  cn: {
    title: "Cookie 使用",
    desc:
      "我们使用 cookies 来保存您的语言偏好、最近浏览的菜品和分析数据（如允许）。必要的 cookies 始终处于激活状态。",
    accept: "全部接受",
    decline: "仅必要的",
    learnMore: "了解更多",
  },
};

export function CookieConsentBanner() {
  const { showBanner, setConsent, hydrated } = useCookieConsent();
  const { lang } = useLang();
  const [closing, setClosing] = useState(false);

  if (!hydrated || !showBanner) return null;

  const text = CONTENT[lang] || CONTENT.id;

  const handleAccept = () => {
    setClosing(true);
    setTimeout(() => setConsent("accepted"), 200);
  };

  const handleDecline = () => {
    setClosing(true);
    setTimeout(() => setConsent("declined"), 200);
  };

  return (
    <AnimatePresence>
      {!closing && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed bottom-0 left-0 right-0 z-[9998] p-3 sm:p-4"
          style={{ pointerEvents: "auto" }}
        >
          <div
            className="max-w-5xl mx-auto rounded-2xl shadow-2xl border"
            style={{
              background: "linear-gradient(135deg, #2C1810 0%, #1B0F08 100%)",
              borderColor: "rgba(201, 168, 76, 0.3)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 sm:p-5">
              <div
                className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "rgba(201, 168, 76, 0.15)" }}
              >
                <Cookie className="w-5 h-5 text-[#C9A84C]" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold mb-1" style={{ color: "#C9A84C" }}>
                  {text.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(246, 229, 191, 0.75)" }}>
                  {text.desc}{" "}
                  <a
                    href="#privacy"
                    onClick={(e) => e.preventDefault()}
                    className="underline hover:no-underline"
                    style={{ color: "#C9A84C" }}
                  >
                    {text.learnMore}
                  </a>
                </p>
              </div>

              <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
                <button
                  onClick={handleDecline}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all hover:opacity-80"
                  style={{
                    background: "rgba(255, 255, 255, 0.08)",
                    color: "rgba(246, 229, 191, 0.8)",
                    border: "1px solid rgba(201, 168, 76, 0.2)",
                  }}
                >
                  {text.decline}
                </button>
                <button
                  onClick={handleAccept}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all hover:opacity-90 flex items-center justify-center gap-1.5"
                  style={{
                    background: "linear-gradient(135deg, #C9A84C 0%, #8B6914 100%)",
                    color: "#1A0F08",
                    boxShadow: "0 4px 12px rgba(201, 168, 76, 0.3)",
                  }}
                >
                  <Check className="w-3 h-3" />
                  {text.accept}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
