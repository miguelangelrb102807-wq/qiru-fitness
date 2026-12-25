"use client";

import Link from "next/link";
import { ArrowLeft, Info, Lock } from "lucide-react";

interface QiruHeaderProps {
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  showLock?: boolean;
}

export default function QiruHeader({
  subtitle = "Entrenamiento Científico",
  backHref,
  backLabel = "Volver",
  showLock = true,
}: QiruHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#09090B]/95 backdrop-blur border-b border-[#272730] px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {backHref ? (
          <Link
            href={backHref}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#131317] border border-[#272730] text-xs font-semibold text-zinc-200 hover:border-[#D4AF37] transition"
          >
            <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
            <span>{backLabel}</span>
          </Link>
        ) : (
          <Link href="/inicio" className="flex items-center gap-2.5">
            <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none">
              <defs>
                <linearGradient id="qGoldHeader" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F6DC84" />
                  <stop offset="50%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#9A7817" />
                </linearGradient>
              </defs>
              <ellipse
                cx="32"
                cy="32"
                rx="27"
                ry="11"
                transform="rotate(-28 32 32)"
                stroke="url(#qGoldHeader)"
                strokeWidth="1.8"
                strokeOpacity="0.55"
              />
              <circle cx="32" cy="30" r="16" stroke="url(#qGoldHeader)" strokeWidth="5.2" />
              <path d="M37 36L48 48" stroke="url(#qGoldHeader)" strokeWidth="5.2" strokeLinecap="round" />
              <circle cx="52" cy="20" r="2.2" fill="#F6DC84" />
            </svg>
            <div>
              <span className="block text-sm font-bold tracking-wider uppercase gold-text leading-none">
                Qirú Fitness
              </span>
              <span className="block text-[10px] text-zinc-400 mt-0.5">{subtitle}</span>
            </div>
          </Link>
        )}
      </div>

      {backHref && (
        <span className="text-xs font-semibold text-zinc-400 truncate max-w-[140px]">
          {subtitle}
        </span>
      )}

      <div className="flex items-center gap-2">
        {showLock && (
          <Link
            href="/"
            title="Bloquear sesión"
            className="w-8 h-8 rounded-full bg-[#131317] border border-[#272730] flex items-center justify-center text-zinc-400 hover:text-white hover:border-[#D4AF37]/60 transition"
          >
            <Lock className="w-3.5 h-3.5" />
          </Link>
        )}
        <Link
          href="/info"
          title="Perfil Profesional y Legal"
          className="w-8 h-8 rounded-full bg-[#131317] border border-[#272730] flex items-center justify-center text-[#D4AF37] hover:border-[#D4AF37] transition"
        >
          <Info className="w-4 h-4" />
        </Link>
      </div>
    </header>
  );
}