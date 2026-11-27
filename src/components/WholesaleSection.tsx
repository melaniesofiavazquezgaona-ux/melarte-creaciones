import { useMemo, useState } from 'react';
import {
  MessageCircle,
  ArrowDown,
  ArrowLeft,
  Search,
  X,
  Plus,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  CategoryId,
  CategoryOption,
  GARMENT_COLORS,
  ProductItem,
  THREAD_COLORS,
  buildWhatsAppUrl,
  formatGs,
  getProductImages,
} from '../data/catalog';
import {
  getCategoryToneStyle,
  renderCategoryIcon,
} from './CategoryGlobitoMeta';
import { CraftBackdropDoodles } from './CraftBackdropDoodles';

interface WholesaleSectionProps {
  products: ProductItem[];
  categories: CategoryOption[];
  onSelectProduct: (product: ProductItem) => void;
  onQuickAdd: (product: ProductItem) => void;
  onWhatsappSent?: (event?: React.MouseEvent<HTMLElement>) => void;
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

export function WholesaleSection({
  products,
  categories,
  onSelectProduct,
  onQuickAdd,
  onWhatsappSent,
}: WholesaleSectionProps) {
  const [paletteTab, setPaletteTab] = useState<'hilo' | 'prenda'>('hilo');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [cardImageIdx, setCardImageIdx] = useState<Record<string, number>>({});
  const [addedId, setAddedId] = useState<string | null>(null);

  const colors = paletteTab === 'hilo' ? THREAD_COLORS : GARMENT_COLORS;

  const wholesaleProducts = useMemo(
    () => products.filter((p) => Boolean(p.isWholesale)),
    [products]
  );

  const wholesaleCategories = useMemo(() => {
    const present = categories.filter(
      (c) =>
        c.id !== 'todas' && wholesaleProducts.some((p) => p.category === c.id)
    );
    return [...present, { id: 'todas', label: 'Todo al por Mayor' }];
  }, [categories, wholesaleProducts]);

  const wholesaleCategoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('todas', wholesaleProducts.length);
    wholesaleProducts.forEach((p) => {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    });
    return map;
  }, [wholesaleProducts]);

  const isWholesaleGlobitos =
    selectedCategory === null && searchQuery.trim() === '';

  const filteredWholesale = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wholesaleProducts.filter((p) => {
      if (
        selectedCategory !== null &&
        selectedCategory !== 'todas' &&
        p.category !== selectedCategory
      ) {
        return false;
      }
      if (q) {
        const haystack = `${p.name} ${p.subcategory} ${p.description} ${p.sizeInfo ?? ''}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [wholesaleProducts, selectedCategory, searchQuery]);

  const handleQuickAddClick = (product: ProductItem) => {
    onQuickAdd(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1400);
  };

  const scrollToWholesaleCatalog = () => {
    const el = document.getElementById('catalogo-mayorista');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const wholesaleWaUrl = buildWhatsAppUrl(
    'Hola MelArte Creaciones! Quisiera solicitar una cotización al por mayor (más de 12 unidades) para un evento.'
  );

  return (
    <section
      id="mayoristas"
      className="relative overflow-hidden pb-16 lg:pb-22 bg-gradient-to-b from-[#491E73] via-[#341355] to-[#230B3B] text-[#FDFBF9]"
    >
      <div
        aria-hidden="true"
        className="melarte-checker-strip-dark h-6 w-full border-y border-[#7D4BB0]/60 mb-14 lg:mb-18"
      />
      <CraftBackdropDoodles variant="wholesale" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Wholesale Guidelines */}
          <div className="lg:col-span-7">
            <p className="font-script text-xl sm:text-2xl text-[#E9D5FC] mb-1.5">
              Apartado exclusivo · Eventos y souvenirs
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white text-balance mb-4">
              Pedidos al por mayor y guía de personalización
            </h2>
            <p className="text-sm sm:text-base text-[#E2D4F0] max-w-2xl mb-8 leading-relaxed">
              Un espacio exclusivo y separado de las compras por unidad, pensado
              para cumpleaños, bodas, bautismos, graduaciones y marcas
              corporativas en Paraguay.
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
                onClick={scrollToWholesaleCatalog}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#EAE0D5] text-[#1E0A33] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Ver catálogo por mayor</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={wholesaleWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => onWhatsappSent?.(e)}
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

        {/* Exclusive Wholesale Product Catalog */}
        <div id="catalogo-mayorista" className="mt-14 pt-12 border-t border-white/15">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-script text-lg sm:text-xl text-[#E9D5FC] mb-1">
                Catálogo mayorista · Mínimo 12 unidades
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white text-balance">
                Productos exclusivos al por mayor
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#D6C5E8] max-w-md">
              Agrega cantidades mayoristas a tu pedido o solicita factura legal
              opcional al finalizar.
            </p>
          </div>

          {/* Wholesale Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#DFC4FA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar llaveros, souvenirs, pulseras, vasos, neceseres..."
                aria-label="Buscar en catálogo al por mayor"
                className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-xl border border-white/20 bg-[#140724]/80 text-sm text-white placeholder:text-[#B9A5D1] focus:outline-none focus:border-[#DFC4FA] focus:ring-2 focus:ring-[#7242A6]/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda mayorista"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#DFC4FA] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!isWholesaleGlobitos && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-2xl bg-[#EFE5FA] text-[#2F104B] text-xs sm:text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Volver a los apartados mayoristas</span>
                </button>
              )}

              {!isWholesaleGlobitos && (
                <p className="text-xs sm:text-sm text-[#D6C5E8] tabular-nums">
                  Mostrando{' '}
                  <strong className="text-white">{filteredWholesale.length}</strong>{' '}
                  {filteredWholesale.length === 1
                    ? 'producto mayorista'
                    : 'productos mayoristas'}
                </p>
              )}
            </div>
          </div>

          {isWholesaleGlobitos ? (
            /* Circular Wholesale Category Globitos */
            <div
              aria-label="Apartados al por mayor"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 pt-2"
            >
              {wholesaleCategories.map((cat, idx) => {
                const tone = getCategoryToneStyle(
                  cat.id,
                  idx,
                  cat.id === 'todas' ? 'lavanda' : cat.tone
                );
                const count = wholesaleCategoryCounts.get(cat.id) ?? 0;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`group relative w-full max-w-[215px] aspect-square rounded-full mx-auto border-2 p-5 text-center flex flex-col items-center justify-center shadow-md transition-all duration-200 hover:-translate-y-1.5 hover:shadow-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC4FA] after:content-[''] after:absolute after:inset-2 after:rounded-full after:border after:border-dashed after:border-current/25 after:pointer-events-none ${tone.cardClass}`}
                  >
                    <span
                      className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 mb-2 transition-transform duration-200 group-hover:scale-110 ${tone.iconWrapClass}`}
                    >
                      {renderCategoryIcon(cat.id, cat.icon, 'w-5 h-5')}
                    </span>

                    <h4
                      className={`font-serif text-lg sm:text-xl font-bold leading-tight text-balance max-w-[155px] ${tone.titleClass}`}
                    >
                      {cat.label}
                    </h4>

                    <span
                      className={`mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums whitespace-nowrap ${tone.countClass}`}
                    >
                      {count} {count === 1 ? 'opción' : 'opciones'}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              {/* Wholesale Category Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Categorías al por mayor"
                className="flex items-center gap-2 overflow-x-auto pb-4 mb-7 border-b border-white/15 scrollbar-thin"
              >
                {wholesaleCategories.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-2xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC4FA] ${
                        active
                          ? 'bg-[#EAE0D5] text-[#1E0A33] font-semibold'
                          : 'bg-white/10 text-[#E2D4F0] hover:bg-white/20 hover:text-white'
                      }`}
                    >
                      {renderCategoryIcon(cat.id, cat.icon, 'w-4 h-4 shrink-0')}
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Wholesale Grid */}
              {filteredWholesale.length === 0 ? (
                <div className="py-14 px-6 text-center rounded-2xl border border-white/15 bg-white/5">
                  <p className="font-serif text-2xl font-semibold text-white mb-2">
                    No encontramos artículos mayoristas con esa búsqueda
                  </p>
                  <p className="text-sm text-[#D6C5E8] max-w-md mx-auto mb-6">
                    Consúltanos por WhatsApp y te armamos un presupuesto
                    personalizado desde 12 unidades.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(null);
                        setSearchQuery('');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#EAE0D5] text-[#1E0A33] text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
                    >
                      Volver a los apartados
                    </button>
                    <a
                      href={wholesaleWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => onWhatsappSent?.(e)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/30 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Cotizar por WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {filteredWholesale.map((product) => {
                const isAdded = addedId === product.id;
                const gallery = getProductImages(product);
                const activeIdx = Math.min(
                  cardImageIdx[product.id] ?? 0,
                  Math.max(0, gallery.length - 1)
                );
                const activeImgSrc = gallery[activeIdx] ?? product.image;
                const imgFailed = brokenImages[`${product.id}:${activeImgSrc}`];
                const minQty = product.minQty ?? 12;
                const whatsappDirect = buildWhatsAppUrl(
                  `Hola MelArte Creaciones! Me interesa pedir al por mayor: *${product.name}* (mínimo ${minQty} u. · ${
                    product.isConsultPrice
                      ? 'a consultar'
                      : `${formatGs(product.price)} ${product.priceNote ?? 'c/u'}`
                  }). ¿Me pasas más info?`
                );

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-2xl border border-[#7D4BB0]/45 bg-white text-[#1E0A33] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-[#F5EFE8] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#4B1D74]"
                          aria-label={`Ver detalles y personalizar ${product.name}`}
                        >
                          {imgFailed ? (
                            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F5EFE8] to-[#EFE6FA]">
                              <Sparkles className="w-7 h-7 text-[#7242A6] mb-2" aria-hidden="true" />
                              <span className="text-sm font-medium text-[#1E0A33]">
                                {product.name}
                              </span>
                            </div>
                          ) : (
                            <img
                              src={activeImgSrc}
                              alt={product.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setBrokenImages((prev) => ({
                                  ...prev,
                                  [`${product.id}:${activeImgSrc}`]: true,
                                }))
                              }
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          )}
                        </button>

                        {gallery.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setCardImageIdx((prev) => ({
                                  ...prev,
                                  [product.id]:
                                    activeIdx === 0
                                      ? gallery.length - 1
                                      : activeIdx - 1,
                                }))
                              }
                              aria-label={`Foto anterior de ${product.name}`}
                              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#DFCFF0] text-[#1E0A33] flex items-center justify-center shadow-xs hover:bg-[#EFE6FA] hover:text-[#4B1D74] transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setCardImageIdx((prev) => ({
                                  ...prev,
                                  [product.id]: (activeIdx + 1) % gallery.length,
                                }))
                              }
                              aria-label={`Siguiente foto de ${product.name}`}
                              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#DFCFF0] text-[#1E0A33] flex items-center justify-center shadow-xs hover:bg-[#EFE6FA] hover:text-[#4B1D74] transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                            <span className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#141118]/75 text-white text-[11px] font-medium tabular-nums">
                              {activeIdx + 1} / {gallery.length}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="p-5 pb-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7242A6] mb-1.5">
                          <span className="truncate">{product.subcategory}</span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">Desde {minQty} u.</span>
                          {gallery.length > 1 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="whitespace-nowrap">{gallery.length} fotos</span>
                            </>
                          )}
                        </div>

                        <h4 className="text-base font-semibold text-[#1E0A33] leading-snug mb-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-left hover:text-[#4B1D74] transition-colors cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </h4>

                        <p className="text-sm text-[#4B3D5C] line-clamp-2 leading-relaxed mb-3">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex flex-col gap-3">
                      <div className="flex items-baseline justify-between border-t border-[#EFE6FA] pt-3">
                        <span className="text-base font-bold text-[#1E0A33] tabular-nums">
                          {product.isConsultPrice
                            ? 'Precio a consultar'
                            : product.priceNote
                              ? `${formatGs(product.price)} ${product.priceNote}`
                              : `${formatGs(product.price)} c/u`}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="flex-1 inline-flex items-center justify-center px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#4B1D74] text-white text-xs sm:text-sm font-semibold hover:bg-[#2F104B] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Personalizar
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickAddClick(product)}
                          aria-label={`Agregar ${product.name} al pedido`}
                          className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isAdded
                              ? 'bg-[#141118] text-white'
                              : 'bg-[#240B3B] text-white hover:bg-[#160626]'
                          }`}
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>{isAdded ? 'Agregado' : 'Agregar'}</span>
                        </button>

                        <a
                          href={whatsappDirect}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => onWhatsappSent?.(e)}
                          aria-label={`Consultar ${product.name} por WhatsApp`}
                          title="Pedir directo por WhatsApp"
                          className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-xl border border-[#C9A7EB] text-[#2F104B] hover:border-[#2F104B] hover:bg-[#2F104B] hover:text-white transition-colors shrink-0"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
