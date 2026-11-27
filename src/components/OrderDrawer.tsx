import { useEffect, useState } from 'react';
import {
  X,
  Trash2,
  Minus,
  Plus,
  MessageCircle,
  Copy,
  Check,
  ShoppingBag,
  FileText,
  Truck,
  Store,
} from 'lucide-react';
import {
  ProductItem,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
  formatGs,
} from '../data/catalog';

export interface CartEntry {
  key: string;
  product: ProductItem;
  variantLabel?: string;
  selectedSize?: string;
  unitPrice: number;
  quantity: number;
  selectedColor: string;
  customNote: string;
}

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onWhatsappSent?: (event?: React.MouseEvent<HTMLElement>) => void;
}

export function OrderDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onWhatsappSent,
}: OrderDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'retiro'>(
    'delivery'
  );
  const [wantsInvoice, setWantsInvoice] = useState(false);
  const [invoiceName, setInvoiceName] = useState('');
  const [invoiceRuc, setInvoiceRuc] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasConsultItems = items.some((i) => i.product.isConsultPrice);
  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

  const composeOrderText = () => {
    const lines = [
      'Hola MelArte Creaciones! Quisiera realizar el siguiente pedido del Catálogo 2026:',
      '',
    ];

    items.forEach((item, idx) => {
      const priceStr = item.product.isConsultPrice
        ? 'Precio a consultar'
        : formatGs(item.unitPrice * item.quantity);
      lines.push(
        `${idx + 1}. *${item.product.name}*${
          item.variantLabel ? ` (${item.variantLabel})` : ''
        } × ${item.quantity} — ${priceStr}`
      );
      if (item.selectedSize) {
        lines.push(`   Talle: ${item.selectedSize}`);
      }
      if (item.selectedColor) {
        lines.push(`   Color: ${item.selectedColor}`);
      }
      if (item.customNote) {
        lines.push(`   Detalles: ${item.customNote}`);
      }
    });

    lines.push('');
    lines.push(
      hasConsultItems
        ? `*Subtotal estimado (sin ítems a consultar):* ${formatGs(subtotal)}`
        : `*Total estimado:* ${formatGs(subtotal)}`
    );

    lines.push(
      `*Modalidad de entrega:* ${
        deliveryMethod === 'delivery' ? 'Delivery' : 'Retiro del taller'
      }`
    );
    if (customerName.trim()) {
      lines.push(`*Nombre:* ${customerName.trim()}`);
    }
    if (customerNote.trim()) {
      lines.push(`*Ciudad / Dirección / Nota:* ${customerNote.trim()}`);
    }
    if (wantsInvoice) {
      lines.push('*Factura legal:* Sí, solicito factura');
      if (invoiceName.trim()) {
        lines.push(`*Razón Social / Nombre:* ${invoiceName.trim()}`);
      }
      if (invoiceRuc.trim()) {
        lines.push(`*RUC / C.I.:* ${invoiceRuc.trim()}`);
      }
    }
    return lines.join('\n');
  };

  const whatsappOrderUrl = buildWhatsAppUrl(composeOrderText());

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeOrderText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141118]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md h-full bg-[#FDFBF9] border-l border-[#E6DDD3] flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E6DDD3] flex items-center justify-between bg-[#F6F1EB]/60">
          <div>
            <h2
              id="drawer-title"
              className="font-serif text-2xl font-semibold text-[#141118]"
            >
              Mi Pedido
            </h2>
            <p className="text-xs text-[#5A5260]">
              Envío directo por WhatsApp ({WHATSAPP_DISPLAY})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de pedido"
            className="w-10 h-10 rounded-full border border-[#D7C8B8] bg-white flex items-center justify-center text-[#141118] hover:bg-[#F6F0FA] hover:text-[#4B1D74] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-[#F6F0FA] flex items-center justify-center text-[#4B1D74] mb-4">
                <ShoppingBag className="w-7 h-7" aria-hidden="true" />
              </div>
              <p className="font-serif text-2xl font-semibold text-[#141118] mb-2">
                Tu pedido está vacío
              </p>
              <p className="text-sm text-[#5A5260] max-w-xs mb-6">
                Explora el catálogo y agrega las pulseras, llaveros, piezas en
                resina o regalos que quieras encargar.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#4B1D74] text-white text-sm font-semibold hover:bg-[#2F104B] transition-colors cursor-pointer"
              >
                Ver productos
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A5260] tabular-nums">
                  {items.length} {items.length === 1 ? 'artículo' : 'artículos'}
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-[#7242A6] hover:underline cursor-pointer"
                >
                  Vaciar pedido
                </button>
              </div>

              <ul className="divide-y divide-[#E6DDD3] border-y border-[#E6DDD3]">
                {items.map((item) => {
                  const minQty = item.product.minQty ?? 1;
                  return (
                    <li key={item.key} className="py-4 flex gap-3.5">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-16 h-16 rounded-xl object-cover border border-[#E6DDD3] bg-[#F6F1EB] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#141118] leading-snug">
                            {item.product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Quitar ${item.product.name}`}
                            className="p-1 text-[#7D7484] hover:text-[#141118] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {item.variantLabel && (
                          <p className="text-xs text-[#4B1D74] font-medium mt-0.5">
                            Opción: {item.variantLabel}
                          </p>
                        )}
                        {item.selectedSize && (
                          <p className="text-xs text-[#4B1D74] font-medium mt-0.5">
                            Talle: {item.selectedSize}
                          </p>
                        )}
                        {item.selectedColor && (
                          <p className="text-xs text-[#5A5260] mt-0.5">
                            Color: {item.selectedColor}
                          </p>
                        )}
                        {item.customNote && (
                          <p className="text-xs text-[#5A5260] mt-0.5 italic">
                            “{item.customNote}”
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[#D7C8B8] rounded-lg bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.key, Math.max(minQty, item.quantity - 1))
                              }
                              disabled={item.quantity <= minQty}
                              aria-label="Restar unidad"
                              className="w-7 h-7 flex items-center justify-center text-[#141118] disabled:opacity-35 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                              aria-label="Sumar unidad"
                              className="w-7 h-7 flex items-center justify-center text-[#141118] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#141118] tabular-nums">
                            {item.product.isConsultPrice
                              ? 'A consultar'
                              : formatGs(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Customer Details for Seamless WhatsApp Checkout */}
              <div className="space-y-3 pt-2">
                <div>
                  <label
                    htmlFor="order-customer-name"
                    className="block text-xs font-semibold text-[#141118] mb-1"
                  >
                    Tu nombre (opcional)
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej: Sofía González"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#D7C8B8] bg-white text-sm text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="order-customer-note"
                    className="block text-xs font-semibold text-[#141118] mb-1"
                  >
                    Ciudad, barrio o fecha del evento (opcional)
                  </label>
                  <input
                    id="order-customer-note"
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Ej: Asunción · Necesito para el sábado"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#D7C8B8] bg-white text-sm text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                  />
                </div>

                {/* Delivery vs Retiro del taller */}
                <div>
                  <span className="block text-xs font-semibold text-[#141118] mb-1.5">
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
                      <span>¿Agregar factura legal? (opcional)</span>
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
                    <div className="mt-2.5 p-3.5 rounded-xl bg-[#F6F0FA]/70 border border-[#DFCFF0] space-y-2.5">
                      <div>
                        <label
                          htmlFor="order-invoice-name"
                          className="block text-[11px] font-semibold text-[#2F104B] mb-1"
                        >
                          Nombre o Razón Social
                        </label>
                        <input
                          id="order-invoice-name"
                          type="text"
                          value={invoiceName}
                          onChange={(e) => setInvoiceName(e.target.value)}
                          placeholder="Ej: Sofía González / Empresa S.A."
                          className="w-full px-3 py-2 rounded-lg border border-[#D4BFEA] bg-white text-xs text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="order-invoice-ruc"
                          className="block text-[11px] font-semibold text-[#2F104B] mb-1"
                        >
                          RUC o C.I.
                        </label>
                        <input
                          id="order-invoice-ruc"
                          type="text"
                          value={invoiceRuc}
                          onChange={(e) => setInvoiceRuc(e.target.value)}
                          placeholder="Ej: 4567890-1"
                          className="w-full px-3 py-2 rounded-lg border border-[#D4BFEA] bg-white text-xs text-[#141118] placeholder:text-[#8E8494] focus:outline-none focus:border-[#4B1D74]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#E6DDD3] bg-[#F6F1EB]/75 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#5A5260]">
                {hasConsultItems ? 'Subtotal estimado' : 'Total del pedido'}
              </span>
              <span className="text-xl font-bold text-[#141118] tabular-nums">
                {formatGs(subtotal)}
              </span>
            </div>

            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => onWhatsappSent?.(e)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-[#2F104B] text-white text-sm font-semibold hover:bg-[#1E0A33] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Enviar Pedido por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#D7C8B8] bg-white text-[#141118] text-xs font-semibold hover:border-[#7242A6] hover:text-[#4B1D74] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#4B1D74]" aria-hidden="true" />
                  <span>Resumen copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar resumen del pedido</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
