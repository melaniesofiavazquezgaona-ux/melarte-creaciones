import { useEffect, useMemo, useRef, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { Check, ShoppingBag } from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { WholesaleSection } from './components/WholesaleSection';
import { ContactFooter } from './components/ContactFooter';
import { CustomOrderPayload, ProductModal } from './components/ProductModal';
import { CartEntry, OrderDrawer } from './components/OrderDrawer';
import { AdminPanelModal } from './components/AdminPanelModal';
import {
  HeartParticle,
  PurpleHeartBurstLayer,
  createPurpleHeartBurst,
} from './components/PurpleHeartBurst';
import {
  CATEGORIES,
  CategoryId,
  PRODUCTS,
  ProductItem,
  getVariantSizePrice,
} from './data/catalog';
import {
  CloudCategoryDoc,
  CloudProductDoc,
  OperationType,
  db,
  handleFirestoreError,
  mergeCatalogProducts,
  mergeCategories,
} from './firebase';

const STORAGE_KEY = 'melarte_pedido_2026_v1';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(
    'todas'
  );
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(
    () => window.location.hash === '#admin'
  );
  const [toastProduct, setToastProduct] = useState<string | null>(null);
  const [heartParticles, setHeartParticles] = useState<HeartParticle[]>([]);
  const heartIdRef = useRef(1);
  const [cloudProducts, setCloudProducts] = useState<CloudProductDoc[]>([]);
  const [cloudCategories, setCloudCategories] = useState<CloudCategoryDoc[]>([]);

  const [cartItems, setCartItems] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Subscribe to published products in Firestore
  useEffect(() => {
    const path = 'products';
    const q = query(collection(db, path), where('active', '==', true));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docs: CloudProductDoc[] = [];
        snapshot.forEach((docSnap) => {
          docs.push(docSnap.data() as CloudProductDoc);
        });
        setCloudProducts(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to published custom seasonal/combo categories in Firestore
  useEffect(() => {
    const path = 'categories';
    const q = query(collection(db, path), where('active', '==', true));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docs: CloudCategoryDoc[] = [];
        snapshot.forEach((docSnap) => {
          docs.push(docSnap.data() as CloudCategoryDoc);
        });
        setCloudCategories(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return () => unsub();
  }, []);

  const mergedProducts = useMemo(
    () => mergeCatalogProducts(PRODUCTS, cloudProducts),
    [cloudProducts]
  );

  const mergedCategories = useMemo(
    () => mergeCategories(CATEGORIES, cloudCategories),
    [cloudCategories]
  );

  useEffect(() => {
    if (
      selectedCategory !== null &&
      selectedCategory !== 'todas' &&
      !mergedCategories.some((c) => c.id === selectedCategory)
    ) {
      setSelectedCategory('todas');
    }
  }, [mergedCategories, selectedCategory]);

  const showToast = (productName: string) => {
    setToastProduct(productName);
    window.setTimeout(() => {
      setToastProduct((prev) => (prev === productName ? null : prev));
    }, 3200);
  };

  const triggerThankYouHeart = (event?: React.MouseEvent<HTMLElement>) => {
    let originX = window.innerWidth / 2;
    let originY = window.innerHeight * 0.72;

    if (event?.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
    } else if (event && (event.clientX || event.clientY)) {
      originX = event.clientX;
      originY = event.clientY;
    }

    const baseId = heartIdRef.current;
    heartIdRef.current += 20;
    const burst = createPurpleHeartBurst(originX, originY, baseId);
    const burstIds = new Set(burst.map((b) => b.id));

    setHeartParticles((prev) => [...prev, ...burst]);
    window.setTimeout(() => {
      setHeartParticles((prev) => prev.filter((p) => !burstIds.has(p.id)));
    }, 1400);
  };

  const addOrderEntry = (payload: CustomOrderPayload) => {
    const key = [
      payload.product.id,
      payload.variantLabel ?? '',
      payload.selectedSize ?? '',
      payload.selectedColor,
      payload.customNote,
    ].join('::');

    setCartItems((prev) => {
      const idx = prev.findIndex((entry) => entry.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + payload.quantity,
        };
        return next;
      }
      return [
        ...prev,
        {
          key,
          product: payload.product,
          variantLabel: payload.variantLabel,
          selectedSize: payload.selectedSize,
          unitPrice: payload.unitPrice,
          quantity: payload.quantity,
          selectedColor: payload.selectedColor,
          customNote: payload.customNote,
        },
      ];
    });

    showToast(payload.product.name);
  };

  const handleQuickAdd = (product: ProductItem) => {
    if (product.isUnavailable) return;
    const firstVariant = product.variants?.[0];
    const firstSize = product.sizeGroups?.[0]?.sizes[0];
    addOrderEntry({
      product,
      variantLabel: firstVariant?.label,
      selectedSize: firstSize?.label,
      unitPrice: getVariantSizePrice(
        product.price,
        firstSize?.priceDelta ?? 0,
        firstVariant,
        firstSize?.label
      ),
      quantity: product.minQty ?? 1,
      selectedColor:
        product.colorPalette === 'hilo'
          ? 'Lila / Violeta'
          : product.colorPalette === 'prenda'
            ? 'Negro'
            : '',
      customNote: '',
    });
  };

  const handleUpdateQty = (key: string, nextQty: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: nextQty } : item
      )
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const scrollToCatalog = (cat?: CategoryId | null) => {
    if (cat !== undefined) {
      setSelectedCategory(cat);
    }
    const el = document.getElementById('catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openAdmin = () => {
    setAdminOpen(true);
    if (window.location.hash !== '#admin') {
      window.history.replaceState(null, '', '#admin');
    }
  };

  const closeAdmin = () => {
    setAdminOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', ' ');
    }
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7FD] text-[#141118]">
      <Header
        cartCount={totalCount}
        onOpenCart={() => setCartOpen(true)}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      <main className="flex-1">
        <Hero
          onExploreCatalog={() => scrollToCatalog('todas')}
          onExploreWholesale={() => {
            const el = document.getElementById('mayoristas');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onWhatsappSent={triggerThankYouHeart}
        />

        <CatalogSection
          products={mergedProducts}
          categories={mergedCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectProduct={(product) => setActiveProduct(product)}
          onQuickAdd={handleQuickAdd}
          onGoToWholesale={() => {
            const el =
              document.getElementById('catalogo-mayorista') ??
              document.getElementById('mayoristas');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onWhatsappSent={triggerThankYouHeart}
        />

        <WholesaleSection
          products={mergedProducts}
          categories={mergedCategories}
          onSelectProduct={(product) => setActiveProduct(product)}
          onQuickAdd={handleQuickAdd}
          onWhatsappSent={triggerThankYouHeart}
        />
      </main>

      <ContactFooter
        onOpenAdmin={openAdmin}
        onWhatsappSent={triggerThankYouHeart}
      />

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToOrder={addOrderEntry}
        onWhatsappSent={triggerThankYouHeart}
      />

      <OrderDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onWhatsappSent={triggerThankYouHeart}
      />

      <AdminPanelModal isOpen={adminOpen} onClose={closeAdmin} />

      {/* Fleeting Purple Hearts Bursting from Clicked WhatsApp Button */}
      <PurpleHeartBurstLayer particles={heartParticles} />

      {/* Non-intrusive Feedback Toast when adding an item */}
      {toastProduct && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm rounded-xl bg-[#141118] text-white px-4 py-3 shadow-xl border border-white/10 flex items-center gap-3"
        >
          <span className="w-7 h-7 rounded-lg bg-[#4B1D74] flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 text-[#E6D6F5]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#C8AEE8] font-medium">
              Agregado a tu pedido
            </p>
            <p className="text-sm font-semibold truncate">{toastProduct}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setToastProduct(null);
              setCartOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6D6F5] text-[#141118] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ver</span>
          </button>
        </div>
      )}
    </div>
  );
}
