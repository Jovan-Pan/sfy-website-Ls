"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { menuData as menu, type MenuItem } from "@/data/menuData";
import { useLang } from "@/i18n/LangProvider";
import { getMenuItemName, type Lang } from "@/i18n/translations";
import { useRecentDishes } from "@/hooks/useRecentDishes";

export function RecentlyViewed() {
  const { lang } = useLang();
  const { dishes, hydrated } = useRecentDishes();

  const itemsByKey = useMemo(() => {
    const map = new Map<string, MenuItem>();
    for (const cat of menu) {
      for (const item of cat.items) {
        if (item.img && !map.has(item.img)) {
          map.set(item.img, item);
        }
      }
    }
    return map;
  }, []);

  const recentItems = useMemo(() => {
    return dishes
      .map((imgKey) => itemsByKey.get(imgKey))
      .filter((item): item is MenuItem => !!item);
  }, [dishes, itemsByKey]);

  if (!hydrated || recentItems.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-12"
    >
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-[#C9A84C]" />
        <h2 className="text-xl font-black text-[#C9A84C] tracking-wider">
          {lang === "id" ? "Baru Saja Dilihat" : lang === "cn" ? "最近浏览" : "Recently Viewed"}
        </h2>
        <span className="text-xs text-[#C9A84C]/50 ml-2">({recentItems.length})</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-thin">
        {recentItems.map((item, i) => {
          const name = getMenuItemName(item, lang as Lang);
          return (
            <motion.div
              key={`${item.img}-${i}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="flex-shrink-0 w-32 sm:w-40 group cursor-pointer"
              onClick={() => {
                const menuSection = document.getElementById("menu");
                if (menuSection) {
                  menuSection.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
            >
              <div
                className="relative w-full h-32 sm:h-40 rounded-xl overflow-hidden mb-2"
                style={{ background: "#F2E8CD" }}
              >
                <img
                  src={`/images/menu/${item.img}.png`}
                  alt={name}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <p className="text-xs font-bold text-white truncate" title={name}>
                {name}
              </p>
              <p className="text-[10px] text-[#C9A84C] truncate">{item.price}</p>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
