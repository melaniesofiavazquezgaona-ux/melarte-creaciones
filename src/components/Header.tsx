import { ShoppingBag, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { CategoryId } from '../data/catalog';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onSelectCategory: (cat: CategoryId | null) => void;
}

export function Header({ cartCount, onOpenCart, onSelectCategory }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (cat?: CategoryId | null, sectionId?: string) => {
    setMobileMenuOpen(false);
    if (cat !== undefined) {
      onSelectCategory(cat);
    }
    if (sectionId) {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7FD]/95 backdrop-blur-md border-b border-[#E3D4F3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Transparent Icon + Single-line Brand Mark */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 text-[#2F104B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4B1D74] rounded"
        >
          <img
            src="/assets/aistudio/Creaciones__12__90858d29.png"
            alt="Icono MelArte Creaciones"
            className="w-8 h-8 object-contain shrink-0 bg-transparent"
            referrerPolicy="no-referrer"
          />
          <span className="font-logo-preserved text-xl sm:text-2xl font-semibold tracking-tight text-[#2F104B]">
            MelArte Creaciones
          </span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D3B60]"
        >
          <a
            href="#catalogo"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(null, 'catalogo');
            }}
            className="hover:text-[#4B1D74] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#7242A6]"
          >
            Catálogo
          </a>
          <a
            href="#mayoristas"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(undefined, 'mayoristas');
            }}
            className="hover:text-[#4B1D74] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#7242A6]"
          >
            Al por mayor
          </a>
          <a
            href="#catalogo"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('resina-acrilico', 'catalogo');
            }}
            className="hover:text-[#4B1D74] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#7242A6]"
          >
            Resina y Acrílico
          </a>
          <a
            href="#contacto"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(undefined, 'contacto');
            }}
            className="hover:text-[#4B1D74] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#7242A6]"
          >
            Contacto
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#2F104B] text-[#FDFBF9] text-sm font-medium hover:bg-[#1E0A33] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F104B]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mi Pedido</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-semibold text-[#E6D6F5]">
                ({cartCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DEC9F2] text-[#2F104B] hover:bg-[#F2EAFA] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="md:hidden border-t border-[#E3D4F3] bg-[#FAF7FD] px-4 py-3 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNavClick(null, 'catalogo')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#141118] hover:bg-[#EFE5FA] hover:text-[#4B1D74]"
          >
            Catálogo (Apartados)
          </button>
          <button
            type="button"
            onClick={() => handleNavClick(undefined, 'mayoristas')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#141118] hover:bg-[#EFE5FA] hover:text-[#4B1D74]"
          >
            Al por mayor (desde 12 u.)
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('resina-acrilico', 'catalogo')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#141118] hover:bg-[#EFE5FA] hover:text-[#4B1D74]"
          >
            Resina y Acrílico
          </button>
          <button
            type="button"
            onClick={() => handleNavClick(undefined, 'contacto')}
            className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#141118] hover:bg-[#EFE5FA] hover:text-[#4B1D74]"
          >
            Contacto y Redes (@melarte.py)
          </button>
        </nav>
      )}
    </header>
  );
}
