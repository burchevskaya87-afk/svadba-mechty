import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Package, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Navbar } from "@/components/Navbar";
import { VendorCard } from "@/components/VendorCard";
import { AIChat } from "@/components/AIChat";
import { apiRequest } from "@/lib/queryClient";
import type { Vendor } from "@shared/schema";

const CATEGORY_LABELS: Record<string, string> = {
  host: "Ведущий", florist: "Флорист", dress: "Свадебный салон",
  organizer: "Организатор", venue: "Площадка", cake: "Торты",
};

const BUDGET_LABELS: Record<string, string> = {
  budget: "Эконом", mid: "Средний", premium: "Премиум", luxury: "Люкс",
};

export default function Results() {
  const [, navigate] = useLocation();
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);

  const city = params.get("city") || "";
  const budget = params.get("budget") || "";
  const categoriesParam = params.get("categories") || "";
  const initialCategories = categoriesParam ? categoriesParam.split(",") : [];

  const [sortBy, setSortBy] = useState("rating");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterPrice, setFilterPrice] = useState("all");
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [searched, setSearched] = useState(false);

  const searchMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/search", {
        city: city || undefined,
        budget: budget || undefined,
        categories: initialCategories.length > 0 ? initialCategories : undefined,
      });
      return res.json();
    },
    onSuccess: (data: Vendor[]) => { setVendors(data); setSearched(true); },
  });

  useEffect(() => { searchMutation.mutate(); }, []);

  const filtered = vendors
    .filter(v => filterCategory === "all" || v.category === filterCategory)
    .filter(v => filterPrice === "all" || v.priceCategory === filterPrice)
    .sort((a, b) => {
      if (sortBy === "rating")    return b.rating - a.rating;
      if (sortBy === "reviews")   return b.reviewCount - a.reviewCount;
      if (sortBy === "price_asc") return a.priceMin - b.priceMin;
      if (sortBy === "price_desc")return b.priceMin - a.priceMin;
      if (sortBy === "visits")    return b.visitCount - a.visitCount;
      return 0;
    });

  const context = `Поиск: город=${city||"любой"}, бюджет=${budget||"любой"}, категории=${initialCategories.join(",")||"все"}. Найдено: ${vendors.length}.`;

  const crumbs = [
    city && `📍 ${city}`,
    budget && BUDGET_LABELS[budget],
    initialCategories.map(c => CATEGORY_LABELS[c]).filter(Boolean).join(", "),
  ].filter(Boolean).join(" · ");

  return (
    <div className="min-h-screen" style={{ background: "var(--color-ivory)" }}>
      <Navbar />

      <div className="pt-20 px-4 pb-20 max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 py-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}
            data-testid="button-back-home" className="rounded-full">
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="font-display text-2xl font-semibold" style={{ color: "var(--color-heading)" }}>
              {searchMutation.isPending ? "Подбираем..." : `Найдено ${vendors.length} поставщиков`}
            </h1>
            {crumbs && (
              <p className="font-body text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{crumbs}</p>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6 p-4 rounded-2xl border"
          style={{ background: "var(--color-champagne)", borderColor: "var(--color-border)" }}>
          <SlidersHorizontal size={14} style={{ color: "var(--color-text-muted)" }} />
          <span className="font-body text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
            Фильтры
          </span>

          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-auto rounded-xl font-body text-sm h-9 bg-card" data-testid="select-filter-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все категории</SelectItem>
              <SelectItem value="host">🎤 Ведущие</SelectItem>
              <SelectItem value="florist">🌸 Флористы</SelectItem>
              <SelectItem value="dress">👗 Салоны платьев</SelectItem>
              <SelectItem value="organizer">📋 Организаторы</SelectItem>
              <SelectItem value="venue">🏛️ Площадки</SelectItem>
              <SelectItem value="cake">🎂 Торты</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterPrice} onValueChange={setFilterPrice}>
            <SelectTrigger className="w-auto rounded-xl font-body text-sm h-9 bg-card" data-testid="select-filter-price">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Любой бюджет</SelectItem>
              <SelectItem value="budget">Эконом</SelectItem>
              <SelectItem value="mid">Средний</SelectItem>
              <SelectItem value="premium">Премиум</SelectItem>
              <SelectItem value="luxury">Люкс</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-auto rounded-xl font-body text-sm h-9 bg-card" data-testid="select-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">По рейтингу</SelectItem>
              <SelectItem value="reviews">По отзывам</SelectItem>
              <SelectItem value="visits">По популярности</SelectItem>
              <SelectItem value="price_asc">Цена ↑</SelectItem>
              <SelectItem value="price_desc">Цена ↓</SelectItem>
            </SelectContent>
          </Select>

          <div className="ml-auto font-body text-xs" style={{ color: "var(--color-text-muted)" }}>
            {filtered.length} результатов
          </div>
        </div>

        {/* Skeleton */}
        {searchMutation.isPending && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border animate-pulse" style={{ borderColor: "var(--color-border)" }}>
                <div className="h-48 bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Grid */}
        {!searchMutation.isPending && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="results-grid">
            {filtered.map(v => <VendorCard key={v.id} vendor={v} />)}
          </div>
        )}

        {/* Empty */}
        {!searchMutation.isPending && searched && filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="font-script text-5xl gradient-text-gold mb-3">Упс...</p>
            <h3 className="font-display text-xl font-semibold mb-2" style={{ color: "var(--color-heading)" }}>Ничего не найдено</h3>
            <p className="font-body text-sm mb-6" style={{ color: "var(--color-text-muted)" }}>
              Попробуйте изменить фильтры или выбрать другой город
            </p>
            <button onClick={() => navigate("/")} className="btn-gold rounded-xl px-6 h-10 font-body text-sm font-medium inline-block">
              Вернуться к поиску
            </button>
          </div>
        )}

        {/* Packages CTA */}
        {!searchMutation.isPending && vendors.length > 0 && (
          <div className="mt-12 p-7 rounded-3xl text-center"
            style={{ background: "linear-gradient(135deg, var(--color-champagne) 0%, rgba(201,169,110,.15) 100%)", border: "1px solid var(--color-gold)" }}>
            <p className="font-script text-3xl gradient-text-gold mb-1">Готовый пакет</p>
            <h3 className="font-display text-xl font-semibold mb-2" style={{ color: "var(--color-heading)" }}>
              Хотите всё сразу?
            </h3>
            <p className="font-body text-sm mb-5" style={{ color: "var(--color-text-muted)" }}>
              Мы собрали 5 пакетов — от минимального до «под ключ». Экономьте время на выборе!
            </p>
            <button
              onClick={() => navigate(`/packages?city=${city}&budget=${budget}`)}
              data-testid="button-view-packages-from-results"
              className="btn-gold rounded-xl px-7 h-10 font-body text-sm font-semibold inline-flex items-center gap-2"
            >
              <Package size={15} />
              Посмотреть пакеты
            </button>
          </div>
        )}
      </div>

      <AIChat context={context} />
    </div>
  );
}
