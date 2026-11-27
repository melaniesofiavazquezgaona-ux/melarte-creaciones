import { ArrowDown, Instagram, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  SOCIAL_HANDLE,
  SOCIAL_LINKS,
  WHATSAPP_DISPLAY,
} from '../data/catalog';
import { CraftBackdropDoodles } from './CraftBackdropDoodles';

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
    </svg>
  );
}

interface HeroProps {
  onExploreCatalog: () => void;
  onExploreWholesale: () => void;
  onWhatsappSent?: (event?: React.MouseEvent<HTMLElement>) => void;
}

export function Hero({
  onExploreCatalog,
  onExploreWholesale,
  onWhatsappSent,
}: HeroProps) {
  const directWhatsappUrl = buildWhatsAppUrl(
    'Hola MelArte Creaciones! Vi su página web y me gustaría consultar para hacer un pedido.'
  );

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-gradient-to-b from-[#E5D0FB] via-[#EFE1FD] to-[#FAF5FF]"
    >
      <CraftBackdropDoodles variant="hero" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center pt-10 pb-16 sm:pt-14 sm:pb-20">
        {/* Large Transparent Centerpiece Logo (Preserved untouched) */}
        <div className="mb-5 sm:mb-7">
          <img
            src="/assets/aistudio/Creaciones__11__ca761598.png"
            alt="MelArte Creaciones"
            className="h-36 sm:h-48 lg:h-52 w-auto mx-auto object-contain bg-transparent drop-shadow-xs"
            referrerPolicy="no-referrer"
          />
        </div>

        <p className="font-script text-xl sm:text-2xl text-[#5D2A8E] mb-2.5">
          Catálogo 2026 · Paraguay · {SOCIAL_HANDLE}
        </p>

        <h1
          className="font-serif text-[#1E0A33] font-bold tracking-tight leading-[1.08] text-balance max-w-3xl mb-3.5"
          style={{ fontSize: 'clamp(1.95rem, 4vw, 3.35rem)' }}
        >
          5 años creando productos elaborados 100% a mano.
        </h1>

        <p className="text-xs sm:text-sm font-semibold text-[#4B3D5C] leading-relaxed max-w-lg mb-7">
          Piezas únicas hechas con dedicación: accesorios, resina, regalos
          personalizados y souvenirs para tus momentos especiales.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-7">
          <button
            type="button"
            onClick={onExploreCatalog}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-2xl bg-[#2F104B] text-[#FDFBF9] text-sm font-bold hover:bg-[#1E0A33] transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F104B]"
          >
            <span>Explorar Apartados</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>

          <a
            href={directWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => onWhatsappSent?.(e)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-2xl bg-[#4B1D74] text-[#FDFBF9] text-sm font-bold hover:bg-[#2F104B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B1D74]"
          >
            <MessageCircle className="w-4 h-4 text-[#E6D6F5]" aria-hidden="true" />
            <span>WhatsApp · {WHATSAPP_DISPLAY}</span>
          </a>

          <button
            type="button"
            onClick={onExploreWholesale}
            className="inline-flex items-center justify-center px-5 py-3.5 min-h-[48px] rounded-2xl border border-[#C9A7EB] bg-white/90 text-[#2F104B] text-sm font-bold hover:bg-[#EFE5FA] hover:border-[#4B1D74] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pedidos al por mayor
          </button>
        </div>

        {/* Clean Social Media Icon Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="font-script text-base text-[#5D2A8E] mr-1">
            Encuéntranos en:
          </span>
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram @melarte.py"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 border border-[#DFCFF0] text-[#2F104B] text-xs font-bold hover:border-[#4B1D74] hover:bg-[#EFE5FA] transition-colors"
          >
            <Instagram className="w-3.5 h-3.5 text-[#7242A6]" aria-hidden="true" />
            <span>Instagram</span>
          </a>
          <a
            href={SOCIAL_LINKS.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok @melarte.py"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 border border-[#DFCFF0] text-[#2F104B] text-xs font-bold hover:border-[#4B1D74] hover:bg-[#EFE5FA] transition-colors"
          >
            <TikTokIcon className="w-3.5 h-3.5 text-[#1E0A33]" />
            <span>TikTok</span>
          </a>
          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook @melarte.py"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 border border-[#DFCFF0] text-[#2F104B] text-xs font-bold hover:border-[#4B1D74] hover:bg-[#EFE5FA] transition-colors"
          >
            <FacebookIcon className="w-3.5 h-3.5 text-[#4B1D74]" />
            <span>Facebook</span>
          </a>
          <a
            href={directWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => onWhatsappSent?.(e)}
            aria-label="WhatsApp MelArte Creaciones"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EFE5FA] border border-[#C9A7EB] text-[#2F104B] text-xs font-bold hover:bg-[#E1CCF8] transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#4B1D74]" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Subtle Lilac & Cream Checkerboard Ribbon Transition */}
      <div
        aria-hidden="true"
        className="melarte-checker-strip h-7 w-full border-y border-[#D4B7F2]/80"
      />
    </section>
  );
}
