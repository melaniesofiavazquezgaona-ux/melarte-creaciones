import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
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

interface CatalogSectionProps {
  products: ProductItem[];
  categories: CategoryOption[];
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  onSelectProduct: (product: ProductItem) => void;
  onQuickAdd: (product: ProductItem) => void;
  onGoToWholesale?: () => void;
}

export function CatalogSection({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
  onGoToWholesale,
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

  useEffect(() => {
    if (
      selectedCategory !== 'todas' &&
      !retailCategories.some((c) => c.id === selectedCategory)
    ) {
      onSelectCategory('todas');
    }
  }, [retailCategories, selectedCategory, onSelectCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return retailProducts.filter((p) => {
      if (selectedCategory !== 'todas' && p.category !== selectedCategory) {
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
    <section id="catalogo" className="py-16 lg:py-22 bg-[#FAF7FD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DFCFF0]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7242A6] mb-2">
              Pedidos al por Menor · Por Unidad
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E0A33] text-balance">
              Explora nuestras creaciones personalizadas
            </h2>
          </div>

          <p className="text-sm text-[#4B3D5C] max-w-md">
            Selecciona cualquier producto por unidad para elegir colores, talles,
            dijes o agregar tu dedicatoria antes de enviarlo por WhatsApp.
          </p>
        </div>

        {/* Search & Wholesale Jump Toolbar */}
        <div className="pt-6 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#7242A6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar pulseras, resina, remeras, hoodies, tazas..."
              aria-label="Buscar en el catálogo por unidad"
              className="w-full pl-10 pr-10 py-2.5 min-h-[44px] rounded-xl border border-[#D4BFEA] bg-white text-sm text-[#141118] placeholder:text-[#7D708B] focus:outline-none focus:border-[#4B1D74] focus:ring-2 focus:ring-[#E6D6F5]"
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

          {onGoToWholesale && (
            <button
              type="button"
              onClick={onGoToWholesale}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#240B3B] text-[#FDFBF9] text-xs sm:text-sm font-semibold hover:bg-[#3A175C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver apartado Pedidos al por Mayor (12+ u.)</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Categorías del catálogo por unidad"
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
                className={`px-4 py-2 min-h-[40px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F104B] ${
                  active
                    ? 'bg-[#2F104B] text-[#FDFBF9] shadow-xs'
                    : 'bg-[#EADCF8] text-[#2F104B] hover:bg-[#DEC9F2] hover:text-[#1E0A33]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6 text-xs sm:text-sm text-[#5A5260]">
          <p className="tabular-nums">
            Mostrando <strong className="text-[#141118]">{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'producto' : 'productos'} por unidad
          </p>
          {(selectedCategory !== 'todas' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory('todas');
                setSearchQuery('');
              }}
              className="text-[#4B1D74] font-medium hover:underline cursor-pointer"
            >
              Restablecer filtros
            </button>
          )}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-2xl border border-[#E6DDD3] bg-[#F6F1EB]/60">
            <p className="font-serif text-2xl font-semibold text-[#141118] mb-2">
              No encontramos productos con esa búsqueda
            </p>
            <p className="text-sm text-[#5A5260] max-w-md mx-auto mb-6">
              Si buscas un diseño especial o personalizado que no ves aquí,
              podemos cotizarlo directamente por WhatsApp.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('todas');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#141118] text-white text-sm font-medium hover:bg-[#4B1D74] transition-colors cursor-pointer"
              >
                Ver todo el catálogo
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Hola MelArte! Quiero consultar por un pedido personalizado de: ${searchQuery || 'catálogo'}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#4B1D74] text-[#4B1D74] text-sm font-medium hover:bg-[#F6F0FA] transition-colors"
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
              const imgFailed = brokenImages[`${product.id}:${activeImgSrc}`];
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
                    {/* Product Media Container (~68% visual weight) */}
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

                    {/* Card Content: Clean Unboxed Metadata -> Title -> Price */}
                    <div className="p-5 pb-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7242A6] mb-1.5">
                        <span className="truncate">{product.subcategory}</span>
                        {product.isWholesale && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="whitespace-nowrap">Desde {product.minQty ?? 12} u.</span>
                          </>
                        )}
                        {!product.isWholesale && product.sizeInfo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="whitespace-nowrap">{product.sizeInfo}</span>
                          </>
                        )}
                        {gallery.length > 1 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="whitespace-nowrap">{gallery.length} fotos</span>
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
                    </div>
                  </div>

                  {/* Card Footer: Price + Clear Interactive Buttons */}
                  <div className="px-5 pb-5 pt-2 flex flex-col gap-3">
                    <div className="flex items-baseline justify-between border-t border-[#EFE6FA] pt-3">
                      <span className="text-base font-bold text-[#1E0A33] tabular-nums">
                        {product.isConsultPrice
                          ? 'Precio a consultar'
                          : product.priceNote && (product.variants || product.isWholesale)
                            ? product.variants
                              ? `Desde ${formatGs(product.price)}`
                              : `${formatGs(product.price)} ${product.priceNote}`
                            : formatGs(product.price)}
                      </span>
                      {!product.variants && !product.isWholesale && product.priceNote && (
                        <span className="text-xs text-[#5A4B6C]">{product.priceNote}</span>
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
      </div>
    </section>
  );
}
