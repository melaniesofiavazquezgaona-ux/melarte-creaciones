import { useEffect, useState } from 'react';
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  MessageCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Truck,
  Store,
} from 'lucide-react';
import {
  GARMENT_COLORS,
  ProductItem,
  THREAD_COLORS,
  buildWhatsAppUrl,
  formatGs,
  getProductImages,
  getVariantSizePrice,
} from '../data/catalog';

export interface CustomOrderPayload {
  product: ProductItem;
  variantLabel?: string;
  selectedSize?: string;
  unitPrice: number;
  quantity: number;
  selectedColor: string;
  customNote: string;
}

interface ProductModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToOrder: (payload: CustomOrderPayload) => void;
  onWhatsappSent?: (event?: React.MouseEvent<HTMLElement>) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToOrder,
  onWhatsappSent,
}: ProductModalProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'retiro'>(
    'delivery'
  );
  const [wantsInvoice, setWantsInvoice] = useState(false);
  const [invoiceName, setInvoiceName] = useState('');
  const [invoiceRuc, setInvoiceRuc] = useState('');

  useEffect(() => {
    if (!product) return;
    setSelectedVariantIdx(0);
    setSelectedSize(product.sizeGroups?.[0]?.sizes[0]?.label ?? '');
    setQuantity(product.minQty ?? 1);
    const initialGallery = getProductImages(product);
    const firstVarImg = product.variants?.[0]?.image;
    const initialIdx = firstVarImg ? initialGallery.indexOf(firstVarImg) : -1;
    setActiveImgIdx(initialIdx >= 0 ? initialIdx : 0);
    setWantsInvoice(false);
    setInvoiceName('');
    setInvoiceRuc('');
    setSelectedColor(
      product.colorPalette === 'hilo'
        ? 'Lila / Violeta'
        : product.colorPalette === 'prenda'
          ? 'Negro'
          : ''
    );
    setCustomNote('');
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const gallery = getProductImages(product);
  const safeImgIdx = Math.min(activeImgIdx, Math.max(0, gallery.length - 1));
  const currentImg = gallery[safeImgIdx] ?? product.image;

  const activeVariant = product.variants?.[selectedVariantIdx];
  const handleSelectVariant = (idx: number) => {
    setSelectedVariantIdx(idx);
    const varImg = product.variants?.[idx]?.image;
    if (varImg) {
      const foundIdx = gallery.indexOf(varImg);
      if (foundIdx >= 0) {
        setActiveImgIdx(foundIdx);
      }
    }
  };
  const activeSizeOption = product.sizeGroups
    ?.flatMap((grp) => grp.sizes)
    .find((s) => s.label === selectedSize);
  const sizeDelta = activeSizeOption?.priceDelta ?? 0;
  const unitPrice = getVariantSizePrice(
    product.price,
    sizeDelta,
    activeVariant,
    selectedSize || undefined
  );
  const minQty = product.minQty ?? 1;
  const total = unitPrice * quantity;

  const swatches =
    product.colorPalette === 'prenda'
      ? GARMENT_COLORS
      : product.colorPalette === 'hilo'
        ? THREAD_COLORS
        : null;

  const handleAdd = () => {
    onAddToOrder({
      product,
      variantLabel: activeVariant?.label,
      selectedSize: selectedSize || undefined,
      unitPrice,
      quantity,
      selectedColor: selectedColor.trim(),
      customNote: customNote.trim(),
    });
    onClose();
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    [
      'Hola MelArte Creaciones! Quiero pedir este producto personalizado:',
      `• Producto: ${product.name}`,
      activeVariant ? `• Opción: ${activeVariant.label}` : null,
      selectedSize ? `• Talle: ${selectedSize}` : null,
      `• Cantidad: ${quantity}`,
      selectedColor ? `• Color: ${selectedColor}` : null,
      customNote ? `• Personalización / Detalles: ${customNote}` : null,
      `• Modalidad de entrega: ${
        deliveryMethod === 'delivery' ? 'Delivery' : 'Retiro del taller'
      }`,
      wantsInvoice
        ? `• Factura legal: Sí${
            invoiceName.trim() ? ` — Razón Social: ${invoiceName.trim()}` : ''
          }${invoiceRuc.trim() ? ` — RUC/C.I.: ${invoiceRuc.trim()}` : ''}`
        : null,
      product.isConsultPrice
        ? '• Precio: A consultar'
        : `• Total estimado: ${formatGs(total)}`,
    ]
      .filter(Boolean)
      .join('\n')
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141118]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#FDFBF9] border border-[#E6DDD3] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 border border-[#E6DDD3] text-[#141118] flex items-center justify-center hover:bg-[#F6F0FA] hover:text-[#4B1D74] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Product Image Gallery */}
          <div className="md:col-span-5 bg-[#F6F1EB] p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#E6DDD3]">
            <div>
              <div className="relative aspect-[4/3] md:aspect-square rounded-xl overflow-hidden bg-white border border-[#E6DDD3]">
                <img
                  src={currentImg}
                  alt={`${product.name} - foto ${safeImgIdx + 1}`}
                  className={`w-full h-full object-cover ${
                    product.isUnavailable ? 'opacity-70 grayscale-[35%]' : ''
                  }`}
                  referrerPolicy="no-referrer"
                />

                {product.isUnavailable && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[22deg] w-[145%] bg-[#DC2626]/95 border-y-2 border-white/85 py-2 shadow-lg text-center z-10"
                  >
                    <span className="block text-xs sm:text-sm font-extrabold uppercase tracking-[0.22em] text-white drop-shadow-xs">
                      No disponible
                    </span>
                  </div>
                )}

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImgIdx((prev) =>
                          prev === 0 ? gallery.length - 1 : prev - 1
                        )
                      }
                      aria-label="Foto anterior"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#E6DDD3] text-[#1E0A33] flex items-center justify-center shadow-xs hover:bg-[#EFE6FA] hover:text-[#4B1D74] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImgIdx((prev) => (prev + 1) % gallery.length)
                      }
                      aria-label="Siguiente foto"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-[#E6DDD3] text-[#1E0A33] flex items-center justify-center shadow-xs hover:bg-[#EFE6FA] hover:text-[#4B1D74] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#141118]/75 text-white text-[11px] font-medium tabular-nums">
                      {safeImgIdx + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div
                  className="mt-3 flex flex-wrap gap-2"
                  aria-label="Galería de fotos del producto"
                >
                  {gallery.map((imgUrl, idx) => {
                    const isCurrent = idx === safeImgIdx;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveImgIdx(idx)}
                        aria-label={`Ver foto ${idx + 1}`}
                        aria-pressed={isCurrent}
                        className={`w-12 h-12 rounded-lg overflow-hidden border bg-white transition-all cursor-pointer ${
                          isCurrent
                            ? 'border-[#4B1D74] ring-2 ring-[#4B1D74]/30'
                            : 'border-[#D7C8B8] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.name} miniatura ${idx + 1}`}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-[#5A5260]">
              {activeVariant?.image && (
                <p className="font-semibold text-[#2F104B]">
                  Referencia visual: {activeVariant.label}
                </p>
              )}
              {product.isWholesale && (
                <p className="font-medium text-[#4B1D74]">
                  Pedido al por mayor: mínimo {minQty} unidades. Incluye tarjeta
                  personalizada en pulseras y souvenirs.
                </p>
              )}
              {product.sizeInfo && (
                <p>
                  <strong className="text-[#141118]">Medida / Talle:</strong>{' '}
                  {product.sizeInfo}
                </p>
              )}
              <p>
                Las imágenes son referenciales; realizamos el diseño y los
                colores enteramente a tu gusto.
              </p>
            </div>
          </div>

          {/* Right: Contiguous Purchase & Customization Module */}
          <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7242A6] mb-1">
                  {product.subcategory}
                </p>
                <h3
                  id="modal-product-title"
                  className="font-serif text-2xl sm:text-3xl font-semibold text-[#141118] leading-tight mb-2"
                >
                  {product.name}
                </h3>
                <div className="flex flex-wrap items-center gap-2.5">
                  <p
                    className={`text-xl font-bold tabular-nums ${
                      product.isUnavailable
                        ? 'text-[#7B6E8A] line-through'
                        : 'text-[#141118]'
                    }`}
                  >
                    {product.isConsultPrice
                      ? 'Precio a consultar'
                      : `${formatGs(unitPrice)} ${product.isWholesale ? 'c/u' : ''}`}
                  </p>
                  {product.isUnavailable && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#FEE2E2] border border-[#FCA5A5] text-xs font-bold text-[#991B1B]">
                      (No disponible)
                    </span>
                  )}
                </div>
                {product.isUnavailable && (
                  <p className="mt-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                    Este producto se encuentra temporalmente sin stock / (no disponible).
                  </p>
                )}
                <p className="text-sm text-[#5A5260] mt-2 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Variants Selector */}
              {product.variants && product.variants.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#141118] mb-2">
                    {product.sizeGroups && product.sizeGroups.length > 0
                      ? 'Tamaño y ubicación del diseño'
                      : 'Elegir opción / tamaño'}
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {product.variants.map((v, idx) => {
                      const active = idx === selectedVariantIdx;
                      const variantEffectivePrice = getVariantSizePrice(
                        product.price,
                        sizeDelta,
                        v,
                        selectedSize || undefined
                      );
                      return (
                        <button
                          key={v.label}
                          type="button"
                          onClick={() => handleSelectVariant(idx)}
                          aria-pressed={active}
                          className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border text-left text-xs sm:text-sm transition-all cursor-pointer ${
                            active
                              ? 'border-[#2F104B] bg-[#2F104B] text-white font-semibold shadow-xs'
                              : 'border-[#DFCFF0] bg-white text-[#1E0A33] hover:border-[#4B1D74] hover:bg-[#F5EEFC]'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            {v.image && (
                              <img
                                src={v.image}
                                alt={`Referencia ${v.label}`}
                                className={`w-11 h-11 rounded-lg object-cover shrink-0 bg-white border ${
                                  active ? 'border-white/40' : 'border-[#DFCFF0]'
                                }`}
                                referrerPolicy="no-referrer"
                              />
                            )}
                            <span className="leading-snug">{v.label}</span>
                          </span>
                          <span
                            className={`tabular-nums shrink-0 font-semibold ${
                              active ? 'text-[#E6D6F5]' : 'text-[#2F104B]'
                            }`}
                          >
                            {product.isConsultPrice
                              ? 'A consultar'
                              : formatGs(variantEffectivePrice)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Grouped Size Selector (Adulto + Niño/Bebé) with explicit price per talle */}
              {product.sizeGroups && product.sizeGroups.length > 0 && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#141118]">
                      Elegir talle (precio por unidad)
                    </span>
                    {selectedSize && (
                      <span className="text-xs font-semibold text-[#2F104B] tabular-nums">
                        {selectedSize} · {formatGs(unitPrice)}
                      </span>
                    )}
                  </div>
                  {product.sizeGroups.map((grp) => (
                    <div key={grp.group} className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5260]">
                        {grp.group}
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                        {grp.sizes.map((size) => {
                          const isSelected = selectedSize === size.label;
                          const sizePrice = getVariantSizePrice(
                            product.price,
                            size.priceDelta,
                            activeVariant,
                            size.label
                          );
                          return (
                            <button
                              key={size.label}
                              type="button"
                              onClick={() => setSelectedSize(size.label)}
                              aria-pressed={isSelected}
                              className={`flex flex-col items-center justify-center px-2.5 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-[#2F104B] bg-[#2F104B] text-white shadow-xs'
                                  : 'border-[#DFCFF0] bg-white text-[#1E0A33] hover:border-[#4B1D74] hover:bg-[#F5EEFC]'
                              }`}
                            >
                              <span className="text-xs font-bold leading-tight">
                                {size.label}
                              </span>
                              <span
                                className={`text-[10.5px] font-semibold tabular-nums mt-0.5 ${
                                  isSelected ? 'text-[#E6D6F5]' : 'text-[#5A3582]'
                                }`}
                              >
                                {formatGs(sizePrice)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Full detailed matrix of ALL designs x ALL sizes */}
                  <div className="rounded-xl border border-[#DFCFF0] bg-[#F8F3FE] p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F104B]">
                        Lista completa de precios por talle y diseño
                      </span>
                      <span className="text-[10px] font-medium text-[#5A4B6C]">
                        Toca cualquier precio para elegir
                      </span>
                    </div>
                    {product.sizeGroups.map((grp) => {
                      const rows: Array<{
                        label: string;
                        price: number;
                        sizePrices?: Record<string, number>;
                      }> =
                        product.variants && product.variants.length > 0
                          ? product.variants
                          : [{ label: product.name, price: product.price }];
                      return (
                        <div key={`matrix-${grp.group}`} className="space-y-1">
                          {product.sizeGroups && product.sizeGroups.length > 1 && (
                            <p className="text-[11px] font-bold text-[#4B1D74]">
                              {grp.group}
                            </p>
                          )}
                          <div className="overflow-x-auto rounded-lg border border-[#DFCFF0] bg-white">
                            <table className="w-full border-collapse text-[11px]">
                              <thead>
                                <tr className="bg-[#EFE5FA] text-[#2F104B]">
                                  <th className="text-left font-bold px-2.5 py-1.5 border-b border-[#DFCFF0] whitespace-nowrap">
                                    Diseño
                                  </th>
                                  {grp.sizes.map((s) => (
                                    <th
                                      key={s.label}
                                      className="text-center font-bold px-2 py-1.5 border-b border-l border-[#DFCFF0] whitespace-nowrap"
                                    >
                                      {s.label}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {rows.map((v, rIdx) => {
                                  const isRowSelected =
                                    product.variants && product.variants.length > 0
                                      ? rIdx === selectedVariantIdx
                                      : true;
                                  return (
                                    <tr
                                      key={v.label}
                                      className={
                                        isRowSelected
                                          ? 'bg-[#F3E9FC]/80'
                                          : rIdx % 2 === 1
                                            ? 'bg-[#FAF7FD]'
                                            : 'bg-white'
                                      }
                                    >
                                      <td className="px-2.5 py-1.5 font-semibold text-[#1E0A33] border-b border-[#EFE6FA] whitespace-nowrap">
                                        {v.label}
                                      </td>
                                      {grp.sizes.map((s) => {
                                        const cellPrice = getVariantSizePrice(
                                          product.price,
                                          s.priceDelta,
                                          v,
                                          s.label
                                        );
                                        const isCellActive =
                                          isRowSelected && selectedSize === s.label;
                                        return (
                                          <td
                                            key={s.label}
                                            className="p-0.5 border-b border-l border-[#EFE6FA] text-center"
                                          >
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (
                                                  product.variants &&
                                                  product.variants.length > 0
                                                ) {
                                                  handleSelectVariant(rIdx);
                                                }
                                                setSelectedSize(s.label);
                                              }}
                                              className={`w-full px-1.5 py-1 rounded text-[10.5px] font-semibold tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                                                isCellActive
                                                  ? 'bg-[#2F104B] text-white'
                                                  : 'text-[#2F104B] hover:bg-[#E7D5FA]'
                                              }`}
                                            >
                                              {formatGs(cellPrice)}
                                            </button>
                                          </td>
                                        );
                                      })}
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Color Swatches or Color Input */}
              {swatches ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#141118]">
                      Color disponible
                    </span>
                    <span className="text-xs font-medium text-[#4B1D74]">
                      {selectedColor}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {swatches.map((swatch) => {
                      const active = selectedColor === swatch.name;
                      return (
                        <button
                          key={swatch.name}
                          type="button"
                          title={swatch.name}
                          aria-label={`Color ${swatch.name}`}
                          onClick={() => setSelectedColor(swatch.name)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                            swatch.border ? 'border border-[#D7C8B8]' : ''
                          } ${
                            active
                              ? 'ring-2 ring-offset-2 ring-[#4B1D74] scale-110'
                              : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        >
                          {active && (
                            <Check
                              className={`w-4 h-4 ${
                                swatch.name === 'Blanco' ||
                                swatch.name === 'Celeste' ||
                                swatch.name === 'Verde Menta' ||
                                swatch.name === 'Amarillo' ||
                                swatch.name === 'Beige' ||
                                swatch.name === 'Gris Claro' ||
                                swatch.name === 'Gris Melange'
                                  ? 'text-[#141118]'
                                  : 'text-white'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="custom-color-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#141118] mb-1.5"
                  >
                    Tonos o colores preferidos (opcional)
                  </label>
                  <input
                    id="custom-color-input"
                    type="text"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    placeholder="Ej: Lila pastel, blanco y detalles dorados"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7C8B8] bg-white text-sm text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                  />
                </div>
              )}

              {/* Personalization Text */}
              <div>
                <label
                  htmlFor="custom-note-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#141118] mb-1.5"
                >
                  Especificar iniciales, dijes, frase o diseño
                </label>
                <textarea
                  id="custom-note-input"
                  rows={2}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder={product.customPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7C8B8] bg-white text-sm text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                />
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center justify-between pt-2 border-t border-[#E6DDD3]">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#141118] block">
                    Cantidad
                  </span>
                  {minQty > 1 && (
                    <span className="text-xs text-[#5A5260]">
                      Mínimo {minQty} unidades
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                    disabled={quantity <= minQty}
                    aria-label="Disminuir cantidad"
                    className="w-10 h-10 rounded-xl border border-[#D7C8B8] flex items-center justify-center text-[#141118] hover:bg-[#F6F1EB] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-semibold text-base tabular-nums text-[#141118]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Aumentar cantidad"
                    className="w-10 h-10 rounded-xl border border-[#D7C8B8] flex items-center justify-center text-[#141118] hover:bg-[#F6F1EB] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Delivery vs Retiro del taller */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#141118]">
                Modalidad de entrega
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  aria-pressed={deliveryMethod === 'delivery'}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    deliveryMethod === 'delivery'
                      ? 'border-[#2F104B] bg-[#2F104B] text-white shadow-xs'
                      : 'border-[#DFCFF0] bg-white text-[#2F104B] hover:border-[#4B1D74] hover:bg-[#F5EEFC]'
                  }`}
                >
                  <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Con Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('retiro')}
                  aria-pressed={deliveryMethod === 'retiro'}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    deliveryMethod === 'retiro'
                      ? 'border-[#2F104B] bg-[#2F104B] text-white shadow-xs'
                      : 'border-[#DFCFF0] bg-white text-[#2F104B] hover:border-[#4B1D74] hover:bg-[#F5EEFC]'
                  }`}
                >
                  <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Retirar del taller</span>
                </button>
              </div>
            </div>

            {/* Optional Legal Invoice Toggle */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setWantsInvoice((v) => !v)}
                aria-pressed={wantsInvoice}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  wantsInvoice
                    ? 'border-[#2F104B] bg-[#2F104B] text-white'
                    : 'border-[#DFCFF0] bg-white text-[#2F104B] hover:border-[#4B1D74] hover:bg-[#F5EEFC]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <FileText
                    className={`w-4 h-4 ${wantsInvoice ? 'text-[#E6D6F5]' : 'text-[#4B1D74]'}`}
                    aria-hidden="true"
                  />
                  <span>¿Necesitas factura legal? (opcional)</span>
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    wantsInvoice ? 'text-[#E6D6F5]' : 'text-[#4B1D74]'
                  }`}
                >
                  {wantsInvoice ? 'Agregado' : 'Agregar'}
                </span>
              </button>

              {wantsInvoice && (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl bg-[#F6F0FA]/70 border border-[#DFCFF0]">
                  <input
                    type="text"
                    value={invoiceName}
                    onChange={(e) => setInvoiceName(e.target.value)}
                    placeholder="Razón Social o Nombre"
                    aria-label="Razón Social o Nombre para factura"
                    className="px-3 py-2 rounded-lg border border-[#D4BFEA] bg-white text-xs text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                  />
                  <input
                    type="text"
                    value={invoiceRuc}
                    onChange={(e) => setInvoiceRuc(e.target.value)}
                    placeholder="RUC o C.I."
                    aria-label="RUC o C.I. para factura"
                    className="px-3 py-2 rounded-lg border border-[#D4BFEA] bg-white text-xs text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                  />
                </div>
              )}
            </div>

            {/* Primary Actions */}
            <div className="pt-1 space-y-2.5">
              {product.isUnavailable ? (
                <button
                  type="button"
                  disabled
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B] text-sm font-semibold cursor-not-allowed"
                >
                  Producto temporalmente (no disponible)
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-[#2F104B] text-white text-sm font-semibold hover:bg-[#1E0A33] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Agregar al Pedido
                      {!product.isConsultPrice && ` · ${formatGs(total)}`}
                    </span>
                  </button>

                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => onWhatsappSent?.(e)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#141118] text-white text-sm font-medium hover:bg-[#2B2533] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C8AEE8]" aria-hidden="true" />
                    <span>Pedir este artículo directo por WhatsApp</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
