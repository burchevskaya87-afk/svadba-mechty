import { useState } from "react";
import { useLocation } from "wouter";
import { Search, Heart, MapPin, Users, Wallet, ChevronRight, Star, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/Navbar";
import { AIChat } from "@/components/AIChat";

const CATEGORIES = [
  { id: "host",       label: "Ведущий",            emoji: "🎤" },
  { id: "florist",    label: "Флорист",             emoji: "🌸" },
  { id: "dress",      label: "Свадебный салон",     emoji: "👗" },
  { id: "organizer",  label: "Организатор",         emoji: "📋" },
  { id: "venue",      label: "Площадка / ресторан", emoji: "🏛️" },
  { id: "cake",       label: "Свадебный торт",      emoji: "🎂" },
];

const STATS = [
  { value: "500+",  label: "Поставщиков" },
  { value: "12K+",  label: "Счастливых пар" },
  { value: "4.9",   label: "Средний рейтинг" },
  { value: "15",    label: "Городов" },
];

const REVIEWS = [
  {
    text: "Нашли идеального ведущего за один вечер. Рейтинги и отзывы не врут — свадьба прошла безупречно!",
    name: "Анна и Дмитрий",
    city: "Москва",
  },
  {
    text: "Сервис помог сравнить сразу всех флористов по цене и отзывам. Сэкономила недели поиска.",
    name: "Виктория",
    city: "Санкт-Петербург",
  },
  {
    text: "Пакет «Золотая середина» — идеальный выбор для нашего бюджета. Всё организовали профессионалы.",
    name: "Екатерина и Игорь",
    city: "Казань",
  },
];

export default function Home() {
  const [, navigate] = useLocation();
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  function toggleCategory(id: string) {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city)   params.set("city", city);
    if (budget) params.set("budget", budget);
    if (guestCount) params.set("guestCount", guestCount);
    if (selectedCategories.length) params.set("categories", selectedCategories.join(","));
    navigate(`/results?${params.toString()}`);
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 hero-pattern pt-20">
        {/* Decorative floats */}
        <div className="absolute top-24 left-8  text-3xl float-anim opacity-20 select-none pointer-events-none" style={{ animationDelay: "0s"   }} aria-hidden>✦</div>
        <div className="absolute top-44 right-12 text-2xl float-anim opacity-15 select-none pointer-events-none" style={{ animationDelay: "1.4s" }} aria-hidden>◆</div>
        <div className="absolute bottom-44 left-16 text-2xl float-anim opacity-15 select-none pointer-events-none" style={{ animationDelay: "2.1s" }} aria-hidden>✦</div>
        <div className="absolute bottom-32 right-10 text-3xl float-anim opacity-20 select-none pointer-events-none" style={{ animationDelay: "0.7s" }} aria-hidden>◆</div>

        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-body font-medium"
          style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)", background: "rgba(201,169,110,.08)" }}>
          <span className="font-script text-base leading-none">Свадьба Мечты</span>
          <span className="w-px h-3 bg-current opacity-30" />
          Агрегатор свадебных услуг
        </div>

        {/* Headline */}
        <div className="text-center mb-10 max-w-2xl">
          <h1 className="font-display text-5xl sm:text-[3.6rem] font-semibold leading-[1.12] tracking-tight mb-5"
              style={{ color: "var(--color-heading)" }}>
            Ваш особенный день<br />
            <span className="font-script text-6xl sm:text-7xl gradient-text-gold leading-[1.3] block">заслуживает лучшего</span>
          </h1>
          <p className="font-body text-base leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
            Подбираем ведущих, флористов, рестораны и всё необходимое — с реальными рейтингами и отзывами, без лишних звонков
          </p>
        </div>

        {/* ── Search form ── */}
        <form onSubmit={handleSearch} className="search-card w-full max-w-2xl p-7 mb-10" data-testid="form-search">
          <p className="font-display text-xl font-semibold mb-5" style={{ color: "var(--color-heading)" }}>Найти поставщиков</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            {/* City */}
            <div className="space-y-1.5">
              <Label className="font-body text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
                <MapPin size={10} className="inline mr-1" />Город
              </Label>
              <Select onValueChange={setCity}>
                <SelectTrigger className="rounded-xl font-body bg-background" data-testid="select-city-trigger">
                  <SelectValue placeholder="Любой" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Любой город</SelectItem>
                  <SelectItem value="Москва">Москва</SelectItem>
                  <SelectItem value="Санкт-Петербург">Санкт-Петербург</SelectItem>
                  <SelectItem value="Казань">Казань</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Budget */}
            <div className="space-y-1.5">
              <Label className="font-body text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
                <Wallet size={10} className="inline mr-1" />Бюджет
              </Label>
              <Select onValueChange={setBudget}>
                <SelectTrigger className="rounded-xl font-body bg-background" data-testid="select-budget-trigger">
                  <SelectValue placeholder="Любой" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Любой бюджет</SelectItem>
                  <SelectItem value="budget">Экономный</SelectItem>
                  <SelectItem value="mid">Средний</SelectItem>
                  <SelectItem value="premium">Премиум</SelectItem>
                  <SelectItem value="luxury">Люкс</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Guests */}
            <div className="space-y-1.5">
              <Label className="font-body text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
                <Users size={10} className="inline mr-1" />Гостей
              </Label>
              <Select onValueChange={setGuestCount}>
                <SelectTrigger className="rounded-xl font-body bg-background" data-testid="select-guests-trigger">
                  <SelectValue placeholder="Любое" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">До 30 человек</SelectItem>
                  <SelectItem value="medium">30–80 человек</SelectItem>
                  <SelectItem value="large">80–150 человек</SelectItem>
                  <SelectItem value="grand">150+ человек</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Categories */}
          <div className="mb-6">
            <Label className="font-body text-xs font-medium uppercase tracking-wider mb-3 block" style={{ color: "var(--color-text-muted)" }}>
              Что ищем?
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map(cat => (
                <label
                  key={cat.id}
                  data-testid={`checkbox-category-${cat.id}`}
                  className="flex items-center gap-2 p-2.5 rounded-xl cursor-pointer transition-all border font-body text-sm"
                  style={{
                    borderColor: selectedCategories.includes(cat.id) ? "var(--color-gold)" : "var(--color-border)",
                    background:  selectedCategories.includes(cat.id) ? "rgba(201,169,110,.07)" : "transparent",
                    color: selectedCategories.includes(cat.id) ? "var(--color-heading)" : "var(--color-text-muted)",
                  }}
                >
                  <Checkbox
                    checked={selectedCategories.includes(cat.id)}
                    onCheckedChange={() => toggleCategory(cat.id)}
                    className="data-[state=checked]:bg-amber-600 data-[state=checked]:border-amber-600"
                  />
                  <span>{cat.emoji} {cat.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            data-testid="button-search-submit"
            className="btn-gold w-full rounded-xl h-12 flex items-center justify-center gap-2 text-sm font-body font-semibold"
          >
            <Search size={16} />
            Найти поставщиков
          </button>
        </form>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6 max-w-lg w-full text-center pb-8">
          {STATS.map(s => (
            <div key={s.label}>
              <p className="font-display text-2xl font-semibold gradient-text-gold">{s.value}</p>
              <p className="font-body text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES GRID ── */}
      <section className="py-20 px-4" style={{ background: "var(--color-champagne)" }}>
        <div className="max-w-4xl mx-auto">
          <p className="font-script text-4xl text-center mb-1 gradient-text-gold">Всё под одной крышей</p>
          <h2 className="font-display text-2xl font-semibold text-center mb-2" style={{ color: "var(--color-heading)" }}>
            Выберите категорию
          </h2>
          <p className="font-body text-sm text-center mb-10" style={{ color: "var(--color-text-muted)" }}>
            Только проверенные специалисты с реальными отзывами
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                data-testid={`button-category-${cat.id}`}
                onClick={() => navigate(`/results?categories=${cat.id}`)}
                className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-card border transition-all duration-200 cursor-pointer group hover:shadow-lg"
                style={{ borderColor: "var(--color-border)" }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--color-gold)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--color-border)")}
              >
                <span className="text-4xl group-hover:scale-110 transition-transform duration-200">{cat.emoji}</span>
                <span className="font-body text-sm font-medium" style={{ color: "var(--color-heading)" }}>{cat.label}</span>
                <ChevronRight size={14} style={{ color: "var(--color-gold)" }} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF — reviews ──
          Research: reviews boost purchase intent by 270% (Spiegel Research) */}
      <section className="py-20 px-4" style={{ background: "var(--color-ivory)" }}>
        <div className="max-w-4xl mx-auto">
          <p className="font-script text-4xl text-center mb-1 gradient-text-gold">Отзывы</p>
          <h2 className="font-display text-2xl font-semibold text-center mb-10" style={{ color: "var(--color-heading)" }}>
            Пары, которые нашли своих специалистов
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {REVIEWS.map((r, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl border bg-card"
                style={{ borderColor: "var(--color-border)" }}
              >
                <Quote size={18} style={{ color: "var(--color-gold)" }} className="mb-3 opacity-60" />
                <p className="font-body text-sm leading-relaxed mb-4" style={{ color: "var(--color-text)" }}>{r.text}</p>
                <div className="flex items-center gap-1 mb-1">
                  {Array.from({ length: 5 }).map((_, si) => (
                    <Star key={si} size={11} style={{ color: "var(--color-gold)" }} className="fill-current" />
                  ))}
                </div>
                <p className="font-body text-xs font-semibold" style={{ color: "var(--color-heading)" }}>{r.name}</p>
                <p className="font-body text-xs" style={{ color: "var(--color-text-muted)" }}>{r.city}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PACKAGES CTA ── */}
      <section className="py-20 px-4" style={{ background: "var(--color-champagne)" }}>
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-script text-4xl mb-2 gradient-text-gold">Не знаете с чего начать?</p>
          <h2 className="font-display text-2xl font-semibold mb-3" style={{ color: "var(--color-heading)" }}>
            Готовые пакеты под любой бюджет
          </h2>
          <p className="font-body text-sm mb-8 leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
            От минимального набора двух услуг до свадьбы «под ключ» — подберём лучших специалистов под вашу ситуацию
          </p>
          <button
            onClick={() => navigate("/packages")}
            data-testid="button-view-packages"
            className="btn-gold rounded-xl h-12 px-10 text-sm font-body font-semibold inline-flex items-center gap-2"
          >
            <Heart size={15} className="fill-white" />
            Смотреть пакеты
          </button>
        </div>
      </section>

      <AIChat context="Пользователь на главной странице, ещё не начал поиск" />
    </div>
  );
}
