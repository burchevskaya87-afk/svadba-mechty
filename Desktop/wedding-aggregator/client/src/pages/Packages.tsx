import { useState } from "react";
import { useSearch, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Check, Star, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { AIChat } from "@/components/AIChat";
import { apiRequest } from "@/lib/queryClient";
import type { Vendor } from "@shared/schema";

interface Package {
  id: number;
  name: string;
  subtitle: string;
  description: string;
  forWhom: string;
  emoji: string;
  vendors: Vendor[];
  estimatedPrice: string;
  color: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  host: "🎤 Ведущий", florist: "🌸 Флорист", dress: "👗 Свадебный салон",
  organizer: "📋 Организатор", venue: "🏛️ Площадка", cake: "🎂 Торт",
};

// Warm luxury gradient progression for packages
const PKG_STYLES = [
  { bg: "linear-gradient(135deg, #7A6048 0%, #5C4535 100%)", accent: "#C9A96E" }, // dark mocha — minimal
  { bg: "linear-gradient(135deg, #C9A96E 0%, #A47764 100%)", accent: "#fff"    }, // gold — balance
  { bg: "linear-gradient(135deg, #A47764 0%, #7A5648 100%)", accent: "#F7E7CE" }, // mocha — comfort
  { bg: "linear-gradient(135deg, #2C1810 0%, #4A3728 100%)", accent: "#C9A96E" }, // dark luxury
  { bg: "linear-gradient(135deg, #C5A24D 0%, #7A5648 60%, #2C1810 100%)", accent: "#FAF7F4" }, // full luxury
];

export default function Packages() {
  const [, navigate] = useLocation();
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const city   = params.get("city")   || "";
  const budget = params.get("budget") || "";

  const [packages, setPackages] = useState<Package[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  const pkgMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/packages", {
        city: city || undefined,
        budget: budget || undefined,
      });
      return res.json();
    },
    onSuccess: (data: Package[]) => { setPackages(data); setLoaded(true); },
  });

  if (!loaded && !pkgMutation.isPending) pkgMutation.mutate();

  return (
    <div className="min-h-screen" style={{ background: "var(--color-ivory)" }}>
      <Navbar />

      <div className="pt-20 px-4 pb-24 max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 py-6 mb-2">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}
            data-testid="button-back-from-packages" className="rounded-full">
            <ArrowLeft size={18} />
          </Button>
          <div>
            <p className="font-script text-3xl gradient-text-gold leading-tight">Пакеты услуг</p>
            <p className="font-body text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>
              От минимального набора до свадьбы под ключ
            </p>
          </div>
        </div>

        {/* Intro */}
        <div className="p-5 rounded-2xl mb-8 border" style={{ background: "var(--color-champagne)", borderColor: "var(--color-border)" }}>
          <p className="font-body text-sm leading-relaxed" style={{ color: "var(--color-text)" }}>
            Мы составили <strong>5 пакетов</strong> с разным уровнем вовлечённости —
            от <strong>«Я сам»</strong> (вы контролируете каждый шаг)
            до <strong>«Доверяю всё»</strong> (профессионалы берут всё на себя).
            Каждый пакет подобран под реальных поставщиков из нашей базы.
          </p>
        </div>

        {/* Skeleton */}
        {pkgMutation.isPending && (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {/* Package list */}
        {loaded && packages.map((pkg, idx) => {
          const style = PKG_STYLES[idx] ?? PKG_STYLES[0];
          const isOpen = expanded === pkg.id;
          return (
            <div key={pkg.id} data-testid={`card-package-${pkg.id}`}
              className="mb-4 rounded-2xl overflow-hidden border shadow-sm"
              style={{ borderColor: "var(--color-border)" }}>

              {/* Header row */}
              <button className="w-full text-left"
                onClick={() => setExpanded(isOpen ? null : pkg.id)}
                data-testid={`button-package-toggle-${pkg.id}`}>
                <div className="flex items-center gap-4 p-5 text-white" style={{ background: style.bg }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: "rgba(255,255,255,.15)" }}>
                    {pkg.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-body text-[10px] uppercase tracking-widest opacity-70">Пакет {pkg.id}</span>
                    <h3 className="font-display text-xl font-semibold leading-tight">{pkg.name}</h3>
                    <p className="font-body text-xs opacity-70 mt-0.5 truncate">{pkg.subtitle}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="font-body text-[10px] opacity-60 mb-0.5">от</p>
                    <p className="font-body font-bold text-sm">{pkg.estimatedPrice}</p>
                    <div className="mt-2 flex justify-end">
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>
                </div>
              </button>

              {/* Expanded body */}
              {isOpen && (
                <div className="p-6 space-y-6 bg-card">
                  {/* Description */}
                  <div>
                    <p className="font-body text-sm leading-relaxed mb-3" style={{ color: "var(--color-text)" }}>
                      {pkg.description}
                    </p>
                    <div className="flex items-start gap-2 rounded-xl p-3 text-sm font-body"
                      style={{ background: "var(--color-champagne)", color: "var(--color-text)" }}>
                      <span className="flex-shrink-0 mt-0.5">👤</span>
                      <span>{pkg.forWhom}</span>
                    </div>
                  </div>

                  {/* Vendor list */}
                  <div>
                    <h4 className="font-display text-base font-semibold mb-3" style={{ color: "var(--color-heading)" }}>
                      Что входит в пакет:
                    </h4>
                    <div className="space-y-3">
                      {pkg.vendors.map((v, vi) => (
                        <div key={v.id} data-testid={`vendor-in-package-${pkg.id}-${vi}`}
                          className="flex items-start gap-4 p-4 rounded-xl border"
                          style={{ background: "var(--color-ivory)", borderColor: "var(--color-border)" }}>
                          <img src={v.imageUrl} alt={v.name}
                            className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                            onError={e => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1519741347686-c1e0aadf4611?w=100&h=100&fit=crop"; }} />
                          <div className="flex-1 min-w-0">
                            <p className="font-body text-[11px]" style={{ color: "var(--color-text-muted)" }}>
                              {CATEGORY_LABELS[v.category]}
                            </p>
                            <p className="font-body font-semibold text-sm mt-0.5" style={{ color: "var(--color-heading)" }}>
                              {v.name}
                            </p>
                            <div className="flex items-center flex-wrap gap-3 mt-1">
                              <div className="flex items-center gap-0.5">
                                <Star size={10} style={{ color: "var(--color-gold)" }} className="fill-current" />
                                <span className="font-body text-xs" style={{ color: "var(--color-text-muted)" }}>
                                  {v.rating.toFixed(1)} ({v.reviewCount} отзывов)
                                </span>
                              </div>
                              <span className="font-body text-xs" style={{ color: "var(--color-text-muted)" }}>
                                от {v.priceMin.toLocaleString("ru-RU")} ₽
                              </span>
                            </div>
                            {/* Contacts */}
                            <div className="flex flex-wrap gap-3 mt-2">
                              {v.phone && (
                                <a href={`tel:${v.phone.replace(/\D/g,"")}`}
                                  className="font-body text-xs font-medium"
                                  style={{ color: "var(--color-gold)" }}>
                                  📞 {v.phone}
                                </a>
                              )}
                              {v.email && (
                                <a href={`mailto:${v.email}`}
                                  className="font-body text-xs font-medium"
                                  style={{ color: "var(--color-mocha)" }}>
                                  ✉️ {v.email}
                                </a>
                              )}
                            </div>
                          </div>
                          <Check size={15} className="flex-shrink-0 mt-1" style={{ color: "var(--color-gold)" }} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA row */}
                  <div className="flex gap-3">
                    <button onClick={() => navigate(`/results?city=${city}&budget=${budget}`)}
                      data-testid={`button-package-browse-${pkg.id}`}
                      className="flex-1 rounded-xl h-10 font-body text-sm font-medium border transition-colors"
                      style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "transparent" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(201,169,110,.07)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      Смотреть всех
                    </button>
                    <button
                      data-testid={`button-package-select-${pkg.id}`}
                      className="btn-gold flex-1 rounded-xl h-10 font-body text-sm font-semibold"
                      onClick={() => document.querySelector<HTMLButtonElement>('[data-testid="button-chat-toggle"]')?.click()}>
                      Выбрать пакет ✦
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {loaded && (
          <p className="text-center font-body text-sm mt-8" style={{ color: "var(--color-text-muted)" }}>
            Не уверены? Спросите ассистента Веру — она поможет выбрать 💛
          </p>
        )}
      </div>

      <AIChat context={`Пользователь просматривает пакеты. Город: ${city||"не указан"}, бюджет: ${budget||"не указан"}`} />
    </div>
  );
}
