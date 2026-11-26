import { useState } from 'react';
import { MessageCircle, ArrowUpRight } from 'lucide-react';
import {
  GARMENT_COLORS,
  THREAD_COLORS,
  buildWhatsAppUrl,
} from '../data/catalog';

interface WholesaleSectionProps {
  onFilterWholesale: () => void;
}

const WHOLESALE_STEPS = [
  {
    num: '01.',
    title: 'Precios desde 12 unidades',
    desc: 'Tarifas preferenciales al por mayor en pulseras, llaveros, souvenirs de papelería, vasos, tazas, keppis y neceseres.',
  },
  {
    num: '02.',
    title: 'Personalización total',
    desc: 'Las fotografías son referenciales: adaptamos los colores, temáticas, nombres y diseños enteramente a tu gusto.',
  },
  {
    num: '03.',
    title: 'Elige color, dije o inicial',
    desc: 'Al confirmar tu pedido solo indícanos el tipo de creación, colores, dijes o iniciales y la cantidad exacta.',
  },
  {
    num: '04.',
    title: 'Tarjeta personalizada incluida',
    desc: 'Todas nuestras pulseras y souvenirs para eventos incluyen su tarjeta dedicatoria impresa y lista para entregar.',
  },
];

export function WholesaleSection({ onFilterWholesale }: WholesaleSectionProps) {
  const [paletteTab, setPaletteTab] = useState<'hilo' | 'prenda'>('hilo');
  const colors = paletteTab === 'hilo' ? THREAD_COLORS : GARMENT_COLORS;

  const wholesaleWaUrl = buildWhatsAppUrl(
    'Hola MelArte Creaciones! Quisiera solicitar una cotización al por mayor (más de 12 unidades) para un evento.'
  );

  return (
    <section
      id="mayoristas"
      className="py-16 lg:py-22 bg-gradient-to-b from-[#2B1045] to-[#1E0B33] text-[#FDFBF9] border-y border-[#4B1D74]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Wholesale Guidelines */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC4FA] mb-2">
              Eventos, Souvenirs &amp; Emprendimientos
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white text-balance mb-4">
              Pedidos al por mayor y guía de personalización
            </h2>
            <p className="text-sm sm:text-base text-[#E2D4F0] max-w-2xl mb-8 leading-relaxed">
              Preparamos recuerdos únicos para cumpleaños, bodas, bautismos,
              graduaciones y marcas corporativas en Paraguay.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 border-t border-white/15 pt-7">
              {WHOLESALE_STEPS.map((step) => (
                <div key={step.num} className="space-y-1.5">
                  <p className="text-xs font-semibold tracking-wider text-[#DFC4FA]">
                    {step.num}
                  </p>
                  <h3 className="text-base font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#D6C5E8] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onFilterWholesale}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#EAE0D5] text-[#1E0A33] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Ver catálogo por mayor</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={wholesaleWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#4B1D74] border border-[#7D4BB0] text-white text-sm font-semibold hover:bg-[#5D2A8E] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#E6D6F5]" aria-hidden="true" />
                <span>Cotizar evento por WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right: Interactive Color Availability Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#3A175C]/70 border border-[#6E3FA0]/55 p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-white">
                  Carta de colores disponibles
                </h3>
                <p className="text-xs text-[#DFC4FA] mt-0.5">
                  Combinaciones para hilos, perlas e indumentaria
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Seleccionar carta de colores"
              className="inline-flex p-1 rounded-xl bg-[#1E0B33] border border-white/15 mb-5"
            >
              <button
                type="button"
                onClick={() => setPaletteTab('hilo')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  paletteTab === 'hilo'
                    ? 'bg-[#7242A6] text-white'
                    : 'text-[#D6C5E8] hover:text-white'
                }`}
              >
                Hilos y Perlas (14)
              </button>
              <button
                type="button"
                onClick={() => setPaletteTab('prenda')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  paletteTab === 'prenda'
                    ? 'bg-[#7242A6] text-white'
                    : 'text-[#D6C5E8] hover:text-white'
                }`}
              >
                Prendas y Gorras (17)
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {colors.map((c) => (
                <div
                  key={c.name}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/5 border border-white/8"
                >
                  <span
                    className="w-5 h-5 rounded-full shrink-0 border border-white/20"
                    style={{ backgroundColor: c.hex }}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-[#EAE0D5] truncate">
                    {c.name}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-5 text-xs text-[#C8BECF] leading-relaxed border-t border-white/10 pt-4">
              ¿Buscas otro tono o combinación especial? Consúltanos por WhatsApp
              y verificamos stock al instante.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
