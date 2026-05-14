import { Star, Phone, Instagram, Globe, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface VendorCardProps {
  vendor: {
    id: number;
    name: string;
    category: string;
    city: string;
    description: string;
    priceMin: number;
    priceMax: number;
    priceCategory: string;
    rating: number;
    reviewCount: number;
    visitCount: number;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    instagram?: string | null;
    imageUrl: string;
    tags: string;
    featured?: boolean | null;
  };
  className?: string;
}

const CATEGORY_META: Record<string, { label: string; emoji: string; bg: string; color: string }> = {
  host:       { label: "Ведущий",        emoji: "🎤", bg: "rgba(139,92,246,.10)",  color: "#6D28D9" },
  florist:    { label: "Флорист",        emoji: "🌸", bg: "rgba(201,169,110,.13)", color: "#A47764" },
  dress:      { label: "Свадебный салон",emoji: "👗", bg: "rgba(201,169,110,.10)", color: "#9A6B4B" },
  organizer:  { label: "Организатор",    emoji: "📋", bg: "rgba(164,119,100,.12)", color: "#7A5648" },
  venue:      { label: "Площадка",       emoji: "🏛️", bg: "rgba(59,130,246,.10)",  color: "#1D4ED8" },
  cake:       { label: "Торты",          emoji: "🎂", bg: "rgba(201,169,110,.14)", color: "#C9A96E" },
};

const PRICE_META: Record<string, { label: string; bg: string; color: string }> = {
  budget:  { label: "Эконом",   bg: "rgba(34,197,94,.12)",   color: "#15803D" },
  mid:     { label: "Средний",  bg: "rgba(201,169,110,.14)", color: "#9A6B4B" },
  premium: { label: "Премиум",  bg: "rgba(139,92,246,.12)",  color: "#6D28D9" },
  luxury:  { label: "Люкс",     bg: "rgba(201,169,110,.22)", color: "#7A5648" },
};

function fmt(n: number) { return n.toLocaleString("ru-RU") + " ₽"; }
function fmtV(n: number) { return n >= 1000 ? (n / 1000).toFixed(0) + "K/мес" : n + "/мес"; }

export function VendorCard({ vendor, className }: VendorCardProps) {
  const cat   = CATEGORY_META[vendor.category]  ?? { label: vendor.category, emoji: "⭐", bg: "#f5f5f5", color: "#555" };
  const price = PRICE_META[vendor.priceCategory] ?? { label: vendor.priceCategory, bg: "#f5f5f5", color: "#555" };
  const tags: string[] = JSON.parse(vendor.tags || "[]");

  return (
    <article
      data-testid={`card-vendor-${vendor.id}`}
      className={cn("vendor-card group flex flex-col", className)}
    >
      {/* ── Image ── */}
      <div className="relative h-48 overflow-hidden flex-shrink-0">
        <img
          src={vendor.imageUrl}
          alt={vendor.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={e => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1519741347686-c1e0aadf4611?w=400&h=300&fit=crop"; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

        {vendor.featured && (
          <div className="absolute top-3 left-3">
            <span className="font-body text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: "var(--color-gold)", color: "#fff" }}>
              ✦ Рекомендуем
            </span>
          </div>
        )}

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <span className="category-badge text-xs" style={{ background: "rgba(0,0,0,.45)", color: "#fff", backdropFilter: "blur(4px)" }}>
            {cat.emoji} {cat.label}
          </span>
        </div>

        <div className="absolute bottom-3 right-3">
          <span className="price-chip font-body" style={{ background: price.bg, color: price.color, backdropFilter: "blur(4px)" }}>
            {price.label}
          </span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-col flex-1 p-4">
        {/* Name + rating */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-base leading-tight truncate" style={{ color: "var(--color-heading)" }}>
              {vendor.name}
            </h3>
            <p className="font-body text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>📍 {vendor.city}</p>
          </div>
          <div className="flex flex-col items-end flex-shrink-0" data-testid={`text-rating-${vendor.id}`}>
            <div className="flex items-center gap-0.5">
              <Star size={12} style={{ color: "var(--color-gold)" }} className="fill-current" />
              <span className="font-body text-sm font-bold" style={{ color: "var(--color-heading)" }}>
                {vendor.rating.toFixed(1)}
              </span>
            </div>
            <span className="font-body text-[10px]" style={{ color: "var(--color-text-muted)" }}>
              {vendor.reviewCount} отз.
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="font-body text-sm leading-relaxed line-clamp-2 mb-3 flex-1"
          style={{ color: "var(--color-text)" }}>
          {vendor.description}
        </p>

        {/* Stats */}
        <div className="flex items-center gap-3 mb-3 font-body text-xs" style={{ color: "var(--color-text-muted)" }}>
          <span>👁 {fmtV(vendor.visitCount)}</span>
          <span style={{ color: "var(--color-border)" }}>|</span>
          <span className="font-semibold" style={{ color: "var(--color-heading)" }}>
            {fmt(vendor.priceMin)} — {fmt(vendor.priceMax)}
          </span>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-4">
          {tags.slice(0, 3).map(tag => (
            <span key={tag}
              className="font-body text-[10px] px-2 py-0.5 rounded-full"
              style={{ background: "var(--color-champagne)", color: "var(--color-mocha-dark)" }}>
              {tag}
            </span>
          ))}
        </div>

        {/* Contacts */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t" style={{ borderColor: "var(--color-border)" }}>
          {vendor.phone && (
            <a href={`tel:${vendor.phone.replace(/\D/g,"")}`}
              data-testid={`link-phone-${vendor.id}`}
              className="flex items-center gap-1 font-body text-xs font-medium transition-opacity hover:opacity-70"
              style={{ color: "var(--color-gold)" }}>
              <Phone size={11} /> Позвонить
            </a>
          )}
          {vendor.email && (
            <a href={`mailto:${vendor.email}`}
              data-testid={`link-email-${vendor.id}`}
              className="flex items-center gap-1 font-body text-xs font-medium transition-opacity hover:opacity-70"
              style={{ color: "var(--color-mocha)" }}>
              <Mail size={11} /> E-mail
            </a>
          )}
          {vendor.instagram && (
            <a href={`https://instagram.com/${vendor.instagram.replace("@","")}`}
              target="_blank" rel="noopener noreferrer"
              data-testid={`link-instagram-${vendor.id}`}
              className="flex items-center gap-1 font-body text-xs font-medium transition-opacity hover:opacity-70"
              style={{ color: "#b5519a" }}>
              <Instagram size={11} /> Instagram
            </a>
          )}
          {vendor.website && (
            <a href={`https://${vendor.website}`}
              target="_blank" rel="noopener noreferrer"
              data-testid={`link-website-${vendor.id}`}
              className="flex items-center gap-1 font-body text-xs font-medium transition-opacity hover:opacity-70"
              style={{ color: "#1D4ED8" }}>
              <Globe size={11} /> Сайт
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

// local icon
function Instagram({ size, ...props }: { size: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  );
}
