import { MessageCircle, Instagram, ExternalLink } from 'lucide-react';
import {
  SOCIAL_HANDLE,
  SOCIAL_LINKS,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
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

interface ContactFooterProps {
  onOpenAdmin: () => void;
  onWhatsappSent?: (event?: React.MouseEvent<HTMLElement>) => void;
}

export function ContactFooter({
  onOpenAdmin,
  onWhatsappSent,
}: ContactFooterProps) {
  const waHref = buildWhatsAppUrl(
    'Hola MelArte Creaciones! Quisiera hacer un pedido o consultar precios.'
  );

  return (
    <footer
      id="contacto"
      className="relative overflow-hidden bg-gradient-to-b from-[#EDE0FB] to-[#DFC4FA] border-t border-[#C9A7EB]"
    >
      <CraftBackdropDoodles variant="footer" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 border-b border-[#C9A7EB]/75">
          {/* Left: Direct Order Invitation */}
          <div className="lg:col-span-6 space-y-3">
            <p className="font-script text-xl sm:text-2xl text-[#5D2A8E]">
              Atención personalizada
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E0A33] text-balance">
              ¿Lista para crear tu próximo regalo o souvenir?
            </h2>
            <p className="text-sm sm:text-base text-[#4B3D5C] max-w-lg leading-relaxed">
              Escríbenos directamente por WhatsApp al{' '}
              <strong className="text-[#1E0A33] tabular-nums">
                {WHATSAPP_DISPLAY}
              </strong>{' '}
              o síguenos en nuestras redes como{' '}
              <strong className="text-[#4B1D74]">{SOCIAL_HANDLE}</strong> para ver
              trabajos recientes.
            </p>
          </div>

          {/* Right: Clear Interactive Contact & Social Buttons */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row lg:justify-end flex-wrap gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => onWhatsappSent?.(e)}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#4B1D74] text-white text-sm font-semibold hover:bg-[#2F104B] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp · {WHATSAPP_DISPLAY}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
            </a>

            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-white border border-[#D4BFEA] text-[#2F104B] text-sm font-semibold hover:border-[#4B1D74] hover:bg-[#FAF7FD] transition-colors whitespace-nowrap"
            >
              <Instagram className="w-4 h-4 text-[#7242A6]" aria-hidden="true" />
              <span>Instagram</span>
            </a>

            <a
              href={SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-white border border-[#D4BFEA] text-[#2F104B] text-sm font-semibold hover:border-[#4B1D74] hover:bg-[#FAF7FD] transition-colors whitespace-nowrap"
            >
              <TikTokIcon className="w-4 h-4 text-[#141118]" />
              <span>TikTok</span>
            </a>

            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-white border border-[#D4BFEA] text-[#2F104B] text-sm font-semibold hover:border-[#4B1D74] hover:bg-[#FAF7FD] transition-colors whitespace-nowrap"
            >
              <FacebookIcon className="w-4 h-4 text-[#4B1D74]" />
              <span>Facebook</span>
            </a>
          </div>
        </div>

        {/* Quiet Bottom Bar with Transparent Logo & Discreet Admin Link */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4B3D5C]">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Creaciones__11__ca761598.png"
              alt="MelArte Creaciones"
              className="h-11 w-auto object-contain bg-transparent"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>Catálogo 2026</span>
            <span aria-hidden="true">·</span>
            <span>WhatsApp: {WHATSAPP_DISPLAY}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#4B1D74]">{SOCIAL_HANDLE}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#5A4B6C] hover:text-[#4B1D74] underline underline-offset-4 transition-colors cursor-pointer"
            >
              Panel Privado
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
