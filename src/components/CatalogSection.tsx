import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  Plus,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  CategoryOption,
  ProductItem,
  buildWhatsAppUrl,
  formatGs,
  getProductImages,
} from '../data/catalog';
import {
  getCategorySubtitle,
  getCategoryToneStyle,
  renderCategoryIcon,
} from './CategoryGlobitoMeta';
import { CraftBackdropDoodles } from './CraftBackdropDoodles';

interface CatalogSectionProps {
  products: ProductItem[];
  categories: CategoryOption[];
  selectedCategory: CategoryId | null;
  onSelectCategory: (cat: CategoryId | null) => void;
  onSelectProduct: (product: ProductItem) => void;
  onQuickAdd: (product: ProductItem) => void;
  onGoToWholesale?: () => void;
  onWhatsappSent?: (event?: React.MouseEvent<HTMLElement>) => void;
}

export function CatalogSection({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
  onGoToWholesale,
  onWhatsappSent,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [cardImageIdx, setCardImageIdx] = useState<Record<string, number>>({});
  const [addedId, setAddedId] = useState<string | null>(null);

  const retailProducts = useMemo(
    () => products.filter((p) => !p.isWholesale),
    [products]
  );

  const baseCategoryIds = useMemo(
    () => new Set(CATEGORIES.map((c) => c.id)),
    []
  );

  const retailCategories = useMemo(
    () =>
      categories.filter(
        (c) =>
          c.id === 'todas' ||
          !baseCategoryIds.has(c.id) ||
          retailProducts.some((p) => p.category === c.id)
      ),
    [categories, retailProducts, baseCategoryIds]
  );

  // Ordered for the Globitos landing board: individual sections + custom sections first, then "Todo el Catálogo"
  const globitoCategories = useMemo(() => {
    const specific = retailCategories.filter((c) => c.id !== 'todas');
    const allCat = retailCategories.find((c) => c.id === 'todas');
    return allCat ? [...specific, allCat] : specific;
  }, [retailCategories]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('todas', retailProducts.length);
    retailProducts.forEach((p) => {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    });
    return map;
  }, [retailProducts]);

  useEffect(() => {
    if (
      selectedCategory !== null &&
      selectedCategory !== 'todas' &&
      !retailCategories.some((c) => c.id === selectedCategory)
    ) {
      onSelectCategory(null);
    }
  }, [retailCategories, selectedCategory, onSelectCategory]);

  const isGlobitosLanding =
    selectedCategory === null && searchQuery.trim() === '';

  const activeCategoryObj = useMemo(
    () => retailCategories.find((c) => c.id === selectedCategory) ?? null,
    [retailCategories, selectedCategory]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return retailProducts.filter((p) => {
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
  }, [retailProducts, selectedCategory, searchQuery]);

  const handleQuickAddClick = (product: ProductItem) => {
    onQuickAdd(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1400);
  };

  return (
    <section
      id="catalogo"
      className="relative overflow-hidden py-16 lg:py-22 bg-gradient-to-b from-[#FAF5FF] via-[#F3E9FC] to-[#ECE0FA]"
    >
      <CraftBackdropDoodles variant="catalog" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DFCFF0]">
          <div>
            <p className="font-script text-xl sm:text-2xl text-[#6A359C] mb-1.5">
              Pedidos al por menor · Por unidad
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E0A33] text-balance">
              {isGlobitosLanding
                ? 'Elige un apartado para descubrir'
                : activeCategoryObj
                  ? activeCategoryObj.label
                  : 'Resultados de búsqueda'}
            </h2>
          </div>

          <p className="text-sm text-[#4B3D5C] max-w-md">
            {isGlobitosLanding
              ? 'Toca cualquiera de los globitos por categoría para ver sus diseños, precios, talles y personalizar tu pedido.'
              : 'Selecciona cualquier producto por unidad para elegir colores, talles, dijes o agregar tu dedicatoria antes de enviarlo por WhatsApp.'}
          </p>
        </div>

        {/* Search & Wholesale Jump Toolbar */}
        <div className="pt-6 pb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#7242A6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar pulseras, resina, remeras, combos, tazas..."
              aria-label="Buscar en el catálogo por unidad"
              className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-2xl border border-[#D4BFEA] bg-white text-sm text-[#141118] placeholder:text-[#7D708B] focus:outline-none focus:border-[#4B1D74] focus:ring-2 focus:ring-[#E6D6F5]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5A5260] hover:text-[#141118] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isGlobitosLanding && (
              <button
                type="button"
                onClick={() => {
                  onSelectCategory(null);
                  setSearchQuery('');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-2xl border border-[#C9A7EB] bg-[#EFE5FA] text-[#2F104B] text-xs sm:text-sm font-semibold hover:bg-[#E1CCF8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Volver a los apartados</span>
              </button>
            )}

            {onGoToWholesale && (
              <button
                type="button"
                onClick={onGoToWholesale}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-2xl bg-[#240B3B] text-[#FDFBF9] text-xs sm:text-sm font-semibold hover:bg-[#3A175C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver apartado Pedidos al por Mayor (12+ u.)</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* VIEW 1: Interactive Circular Lilac Globitos Grid (Default View) */}
        {isGlobitosLanding ? (
          <div
            aria-label="Apartados del catálogo"
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-7 pt-3"
          >
            {globitoCategories.map((cat, idx) => {
              const tone = getCategoryToneStyle(cat.id, idx, cat.tone);
              const count = categoryCounts.get(cat.id) ?? 0;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`group w-full max-w-[238px] aspect-square rounded-full mx-auto p-5 sm:p-6 text-center flex flex-col items-center justify-center transition-all duration-200 hover:-translate-y-1.5 hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F104B] ${tone.cardClass}`}
                >
                  <span
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border flex items-center justify-center shrink-0 mb-2.5 transition-transform duration-200 group-hover:scale-110 ${tone.iconWrapClass}`}
                  >
                    {renderCategoryIcon(cat.id, cat.icon, 'w-6 h-6 sm:w-7 sm:h-7')}
                  </span>

                  <h3
                    className={`font-serif text-lg sm:text-[22px] font-bold leading-tight text-balance max-w-[175px] ${tone.titleClass}`}
                  >
                    {cat.label}
                  </h3>

                  <p
                    className={`hidden sm:block text-[11px] leading-snug max-w-[165px] mt-1 line-clamp-2 ${tone.subtitleClass}`}
                  >
                    {getCategorySubtitle(cat.id)}
                  </p>

                  <span
                    className={`mt-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums whitespace-nowrap ${tone.countClass}`}
                  >
                    {count === 0
                      ? 'Nueva sección'
                      : `${count} ${count === 1 ? 'creación' : 'creaciones'}`}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          /* VIEW 2: Active Category Mini-Globito Switcher + Products Grid */
          <>
            {/* Mini Globito Quick Switcher */}
            <div
              role="tablist"
              aria-label="Cambiar de apartado"
              className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#DFCFF0] scrollbar-thin"
            >
              {retailCategories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-2xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F104B] ${
                      active
                        ? 'bg-[#2F104B] text-[#FDFBF9] shadow-xs'
                        : 'bg-[#EADCF8] text-[#2F104B] hover:bg-[#DEC9F2] hover:text-[#1E0A33]'
                    }`}
                  >
                    {renderCategoryIcon(cat.id, cat.icon, 'w-4 h-4 shrink-0')}
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between mb-6 text-xs sm:text-sm text-[#5A5260]">
              <p className="tabular-nums">
                Mostrando{' '}
                <strong className="text-[#141118]">
                  {filteredProducts.length}
                </strong>{' '}
                {filteredProducts.length === 1 ? 'producto' : 'productos'} por
                unidad
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory(null);
                  setSearchQuery('');
                }}
                className="text-[#4B1D74] font-medium hover:underline cursor-pointer"
              >
                Ver todos los globitos
              </button>
            </div>

            {/* Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 px-6 text-center rounded-3xl border border-[#DFCFF0] bg-[#F5EEFC]/70">
                <p className="font-serif text-2xl font-semibold text-[#141118] mb-2">
                  {searchQuery
                    ? 'No encontramos productos con esa búsqueda'
                    : 'Este apartado aún está listo para recibir creaciones'}
                </p>
                <p className="text-sm text-[#5A5260] max-w-md mx-auto mb-6">
                  {searchQuery
                    ? 'Si buscas un diseño especial o personalizado que no ves aquí, podemos cotizarlo directamente por WhatsApp.'
                    : 'Puedes agregar productos nuevos a este apartado desde tu Panel Privado o consultar por WhatsApp.'}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(null);
                      setSearchQuery('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#2F104B] text-white text-sm font-medium hover:bg-[#4B1D74] transition-colors cursor-pointer"
                  >
                    Volver a los apartados
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hola MelArte! Quiero consultar por un pedido personalizado de: ${
                        searchQuery || activeCategoryObj?.label || 'catálogo'
                      }`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => onWhatsappSent?.(e)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#4B1D74] text-[#4B1D74] text-sm font-medium hover:bg-[#EFE5FA] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Consultar por WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              /* 3-Column Uniform Product Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                {filteredProducts.map((product) => {
                  const isAdded = addedId === product.id;
                  const gallery = getProductImages(product);
                  const activeIdx = Math.min(
                    cardImageIdx[product.id] ?? 0,
                    Math.max(0, gallery.length - 1)
                  );
                  const activeImgSrc = gallery[activeIdx] ?? product.image;
                  const imgFailed =
                    brokenImages[`${product.id}:${activeImgSrc}`];
                  const whatsappDirect = buildWhatsAppUrl(
                    `Hola MelArte Creaciones! Me interesa pedir: *${product.name}* (${
                      product.isConsultPrice
                        ? 'a consultar'
                        : formatGs(product.price)
                    }). ¿Me pasas más info?`
                  );

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E3D4F3] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#9C72C9]"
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
                                <Sparkles
                                  className="w-7 h-7 text-[#7242A6] mb-2"
                                  aria-hidden="true"
                                />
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
                                    [product.id]:
                                      (activeIdx + 1) % gallery.length,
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
                            {product.isWholesale && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="whitespace-nowrap">
                                  Desde {product.minQty ?? 12} u.
                                </span>
                              </>
                            )}
                            {!product.isWholesale && product.sizeInfo && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="whitespace-nowrap">
                                  {product.sizeInfo}
                                </span>
                              </>
                            )}
                            {gallery.length > 1 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="whitespace-nowrap">
                                  {gallery.length} fotos
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="text-base font-semibold text-[#1E0A33] leading-snug mb-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              className="text-left hover:text-[#4B1D74] transition-colors cursor-pointer"
                            >
                              {product.name}
                            </button>
                          </h3>

                          <p className="text-sm text-[#4B3D5C] line-clamp-2 leading-relaxed mb-3">
                            {product.description}
                          </p>

                          {product.sizeGroups && product.sizeGroups.length > 0 && (
                            <div className="rounded-xl bg-[#F8F3FE] border border-[#E5D7F5] px-3 py-2 space-y-1.5 mb-1">
                              {product.sizeGroups.map((grp) => {
                                const anchor =
                                  product.variants?.[0]?.price ?? product.price;
                                return (
                                  <div key={grp.group} className="space-y-1">
                                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#4B1D74]">
                                      {grp.group} ({product.variants?.[0]?.label ?? 'Base'}):
                                    </p>
                                    <div className="flex flex-wrap gap-1">
                                      {grp.sizes.map((s) => (
                                        <span
                                          key={s.label}
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white border border-[#DFCFF0] text-[10.5px] font-medium text-[#1E0A33] tabular-nums"
                                        >
                                          <strong className="text-[#4B1D74]">
                                            {s.label}:
                                          </strong>
                                          <span>
                                            {formatGs(
                                              Math.max(0, anchor + s.priceDelta)
                                            )}
                                          </span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                              {product.variants && product.variants.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => onSelectProduct(product)}
                                  className="text-[11px] font-semibold text-[#4B1D74] hover:underline cursor-pointer"
                                >
                                  Ver precios completos de los {product.variants.length} diseños por talle →
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 flex flex-col gap-3">
                        <div className="flex items-baseline justify-between border-t border-[#EFE6FA] pt-3">
                          <span className="text-base font-bold text-[#1E0A33] tabular-nums">
                            {product.isConsultPrice
                              ? 'Precio a consultar'
                              : product.priceNote &&
                                  (product.variants || product.isWholesale)
                                ? product.variants
                                  ? `Desde ${formatGs(product.price)}`
                                  : `${formatGs(product.price)} ${product.priceNote}`
                                : formatGs(product.price)}
                          </span>
                          {!product.variants &&
                            !product.isWholesale &&
                            product.priceNote && (
                              <span className="text-xs text-[#5A4B6C]">
                                {product.priceNote}
                              </span>
                            )}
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
    </section>
  );
}
