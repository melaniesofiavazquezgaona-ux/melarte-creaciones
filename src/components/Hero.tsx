import { ArrowDown, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  SOCIAL_HANDLE,
  WHATSAPP_DISPLAY,
} from '../data/catalog';

interface HeroProps {
  onExploreCatalog: () => void;
  onExploreWholesale: () => void;
}

const CRAFT_PILLARS = [
  {
    index: '01.',
    title: 'Pulseras y Bisutería',
    detail: 'Para compartir, individuales y personalizadas con iniciales o dijes.',
  },
  {
    index: '02.',
    title: 'Resina y Acrílico',
    detail: 'Eternizaciones, posavasos, llaveros y cuadros con código Spotify.',
  },
  {
    index: '03.',
    title: 'Polaroid y Papelería',
    detail: 'Portaretratos, boxes con golosinas, tarjetería y vinil adhesivo.',
  },
  {
    index: '04.',
    title: 'Sublimación y Eventos',
    detail: 'Remeras, hoodies, tazas, keppis y souvenirs al por mayor.',
  },
];

export function Hero({ onExploreCatalog, onExploreWholesale }: HeroProps) {
  const directWhatsappUrl = buildWhatsAppUrl(
    'Hola MelArte Creaciones! Vi su página web y me gustaría consultar para hacer un pedido.'
  );

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-gradient-to-b from-[#EDE0FA] via-[#F4ECFC] to-[#FAF7FD] border-b border-[#DFCFF0]"
    >
      {/* Soft ambient purple & beige atmospheric light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#C9A7EB]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 w-[460px] h-[320px] rounded-full bg-[#EAE0D5]/55 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-4rem)] flex flex-col justify-between py-12 sm:py-16 lg:py-20">
        {/* Centerpiece Editorial Entrance (No products yet) */}
        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-3xl mx-auto py-6 sm:py-10">
          {/* Transparent Full Logo without any box or background */}
          <div className="mb-7 sm:mb-9">
            <img
              src="/assets/aistudio/Creaciones__11__ca761598.png"
              alt="MelArte Creaciones"
              className="h-24 sm:h-32 w-auto mx-auto object-contain bg-transparent"
              referrerPolicy="no-referrer"
            />
          </div>

          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#5D2A8E] mb-4">
            Catálogo 2026 · Paraguay · {SOCIAL_HANDLE}
          </p>

          <h1
            className="font-serif text-[#1E0A33] font-semibold tracking-tight leading-[1.06] text-balance mb-5"
            style={{ fontSize: 'clamp(2.4rem, 4.8vw, 4.1rem)' }}
          >
            5 años creando productos elaborados 100% a mano.
          </h1>

          <p className="text-base sm:text-lg text-[#4B3D5C] leading-relaxed max-w-2xl mb-9">
            Transformamos tus ideas y recuerdos en piezas únicas hechas con
            dedicación: accesorios tejidos, eternizaciones en resina, regalos
            personalizados y souvenirs para tus momentos especiales.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 mb-7">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[48px] rounded-xl bg-[#4B1D74] text-[#FDFBF9] text-sm font-semibold hover:bg-[#311050] transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B1D74]"
            >
              <span>Ver Catálogo Completo</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 min-h-[48px] rounded-xl bg-[#141118] text-[#FDFBF9] text-sm font-semibold hover:bg-[#2F104B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141118]"
            >
              <MessageCircle className="w-4 h-4 text-[#D9BDF6]" aria-hidden="true" />
              <span>Pedir por WhatsApp · {WHATSAPP_DISPLAY}</span>
            </a>

            <button
              type="button"
              onClick={onExploreWholesale}
              className="inline-flex items-center justify-center px-5 py-4 min-h-[48px] rounded-xl border border-[#C8AEDF] bg-[#F5EFE8]/85 text-[#2F104B] text-sm font-semibold hover:bg-white hover:border-[#4B1D74] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Precios al por mayor
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#5A4B6C]">
            <span>Personalización completa</span>
            <span aria-hidden="true" className="text-[#7242A6]">·</span>
            <span>Por unidad y desde 12 u.</span>
            <span aria-hidden="true" className="text-[#7242A6]">·</span>
            <span className="font-semibold text-[#4B1D74]">{SOCIAL_HANDLE}</span>
          </div>
        </div>

        {/* Bottom Editorial Pillars Strip (Still no product cards in entrance) */}
        <div className="pt-8 border-t border-[#D7C4EC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CRAFT_PILLARS.map((pillar) => (
            <div key={pillar.index} className="space-y-1">
              <p className="text-xs font-semibold tracking-wider text-[#7242A6]">
                {pillar.index}
              </p>
              <h2 className="text-sm font-semibold text-[#1E0A33]">
                {pillar.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4B6C] leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
