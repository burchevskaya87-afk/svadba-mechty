import { Link } from "wouter";
import { useTheme } from "./ThemeProvider";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { theme, toggle } = useTheme();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-md border-b"
      style={{ background: "rgba(250,247,244,.88)", borderColor: "var(--color-border)" }}>

      {/* Logo */}
      <Link href="/">
        <a className="flex items-center gap-2.5 no-underline">
          {/* Monogram SVG logo — geometric ring + diamond */}
          <svg aria-label="Свадьба Мечты" width="34" height="34" viewBox="0 0 34 34" fill="none">
            <circle cx="17" cy="17" r="13" stroke="url(#ng)" strokeWidth="1.5" fill="none"/>
            <path d="M17 8 L20 15 L27 15 L21.5 19.5 L23.5 26.5 L17 22 L10.5 26.5 L12.5 19.5 L7 15 L14 15 Z"
              fill="url(#ng)" opacity=".25"/>
            <path d="M17 10 L19.5 16 L26 16 L20.8 19.8 L22.8 26.2 L17 22.5 L11.2 26.2 L13.2 19.8 L8 16 L14.5 16 Z"
              stroke="url(#ng)" strokeWidth="1.2" fill="none"/>
            <defs>
              <linearGradient id="ng" x1="0" y1="0" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                <stop offset="0%"   stopColor="#C9A96E"/>
                <stop offset="100%" stopColor="#A47764"/>
              </linearGradient>
            </defs>
          </svg>
          <div className="leading-none">
            <span className="font-script text-xl gradient-text-gold leading-none block">Свадьба Мечты</span>
            <span className="font-body text-[9px] uppercase tracking-[0.2em]" style={{ color: "var(--color-text-muted)" }}>
              Агрегатор услуг
            </span>
          </div>
        </a>
      </Link>

      <div className="flex items-center gap-4">
        <Link href="/packages">
          <a className="hidden sm:block font-body text-sm font-medium transition-colors"
            style={{ color: "var(--color-text-muted)" }}
            onMouseEnter={e => (e.currentTarget.style.color = "var(--color-gold)")}
            onMouseLeave={e => (e.currentTarget.style.color = "var(--color-text-muted)")}>
            Пакеты
          </a>
        </Link>
        <Button variant="ghost" size="icon" onClick={toggle}
          data-testid="button-theme-toggle"
          className="rounded-full w-8 h-8"
          aria-label="Переключить тему">
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </Button>
      </div>
    </nav>
  );
}
