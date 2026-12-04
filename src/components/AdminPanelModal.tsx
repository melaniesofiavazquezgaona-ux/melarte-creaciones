import { useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  X,
  Lock,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Search,
  Check,
  AlertCircle,
  Star,
  Link2,
  FolderPlus,
  Download,
  Ban,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryIconId,
  CategoryId,
  CategoryToneId,
  PRODUCTS,
  ProductItem,
  formatGs,
  getProductImages,
} from '../data/catalog';
import {
  CATEGORY_TONE_STYLES,
  ICON_PICKER_OPTIONS,
  renderCategoryIcon,
} from './CategoryGlobitoMeta';
import {
  ADMIN_EMAIL,
  CloudCategoryDoc,
  CloudProductDoc,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  mergeCatalogProducts,
  mergeCategories,
  normalizeCloudProduct,
} from '../firebase';
import { generateCatalogPdf } from '../utils/catalogPdf';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface VariantEditRow {
  label: string;
  price: string;
  image: string;
  defaultImage: string;
}

interface SizeEditRow {
  group: string;
  label: string;
  effectivePrice: string;
}

interface ProductFormState {
  editingId: string | null;
  isBaseOverride: boolean;
  name: string;
  category: CategoryId;
  subcategory: string;
  price: string;
  priceNote: string;
  minQty: string;
  isWholesale: boolean;
  isConsultPrice: boolean;
  sizeInfo: string;
  description: string;
  images: string[];
  imageUrlInput: string;
  colorPalette: 'hilo' | 'prenda' | 'general';
  customPlaceholder: string;
  variantEdits: VariantEditRow[];
  sizeEdits: SizeEditRow[];
  active: boolean;
  isUnavailable: boolean;
}

const MAX_PRODUCT_PHOTOS = 6;

const EMPTY_FORM: ProductFormState = {
  editingId: null,
  isBaseOverride: false,
  name: '',
  category: 'pulseras',
  subcategory: 'Personalizado',
  price: '',
  priceNote: '',
  minQty: '12',
  isWholesale: false,
  isConsultPrice: false,
  sizeInfo: '',
  description: '',
  images: [],
  imageUrlInput: '',
  colorPalette: 'hilo',
  customPlaceholder: 'Ej: Colores e iniciales a elección',
  variantEdits: [],
  sizeEdits: [],
  active: true,
  isUnavailable: false,
};

function slugifyId(text: string): string {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Date.now().toString(36).slice(-5);
  return `${base || 'producto'}-${suffix}`;
}

async function compressImageFile(
  file: File,
  initialMaxSide = 680,
  maxChars = 145000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no compatible.'));
      img.onload = () => {
        const tryEncode = (maxSide: number): string => {
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            if (width >= height) {
              height = Math.round((height * maxSide) / width);
              width = maxSide;
            } else {
              width = Math.round((width * maxSide) / height);
              height = maxSide;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Error procesando la imagen.');
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          let quality = 0.78;
          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          while (dataUrl.length > maxChars - 10000 && quality > 0.34) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }
          return dataUrl;
        };

        try {
          let dataUrl = tryEncode(initialMaxSide);
          if (dataUrl.length > maxChars) {
            dataUrl = tryEncode(Math.round(initialMaxSide * 0.76));
          }
          if (dataUrl.length > maxChars + 12000) {
            reject(
              new Error(
                'Una imagen sigue siendo muy pesada para guardar varias juntas. Prueba con otra foto.'
              )
            );
            return;
          }
          resolve(dataUrl);
        } catch (err) {
          reject(err);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminPanelModal({ isOpen, onClose }: AdminPanelModalProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [cloudProducts, setCloudProducts] = useState<CloudProductDoc[]>([]);
  const [cloudCategories, setCloudCategories] = useState<CloudCategoryDoc[]>([]);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [adminSearch, setAdminSearch] = useState('');
  const [listTab, setListTab] = useState<'cloud' | 'base' | 'sections'>('cloud');

  const [sectionLabelInput, setSectionLabelInput] = useState('');
  const [sectionIcon, setSectionIcon] = useState<CategoryIconId>('combos');
  const [sectionTone, setSectionTone] = useState<CategoryToneId>('orquidea');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionSaving, setSectionSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [sectionMessage, setSectionMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const isAuthorizedAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL
  );

  useEffect(() => {
    if (!isOpen || !isAuthorizedAdmin) return;
    const path = 'products';
    const unsub = onSnapshot(
      collection(db, path),
      (snapshot) => {
        const docs: CloudProductDoc[] = [];
        snapshot.forEach((docSnap) => {
          docs.push(normalizeCloudProduct(docSnap.data() as CloudProductDoc));
        });
        setCloudProducts(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return () => unsub();
  }, [isOpen, isAuthorizedAdmin]);

  useEffect(() => {
    if (!isOpen || !isAuthorizedAdmin) return;
    const path = 'categories';
    const unsub = onSnapshot(
      collection(db, path),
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
  }, [isOpen, isAuthorizedAdmin]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const cloudById = useMemo(() => {
    const map = new Map<string, CloudProductDoc>();
    cloudProducts.forEach((p) => map.set(p.id, p));
    return map;
  }, [cloudProducts]);

  const filteredCloud = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return cloudProducts.filter((p) => {
      if (!q) return true;
      return `${p.name} ${p.subcategory} ${p.category}`.toLowerCase().includes(q);
    });
  }, [cloudProducts, adminSearch]);

  const filteredBase = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (!q) return true;
      return `${p.name} ${p.subcategory} ${p.category}`.toLowerCase().includes(q);
    });
  }, [adminSearch]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión con Google.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setForm(EMPTY_FORM);
    setFormMessage(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (fileList.length === 0) return;
    setFormMessage(null);

    const remaining = MAX_PRODUCT_PHOTOS - form.images.length;
    if (remaining <= 0) {
      setFormMessage({
        type: 'error',
        text: `Puedes subir hasta ${MAX_PRODUCT_PHOTOS} fotos por producto. Elimina una para agregar otra.`,
      });
      return;
    }

    const toProcess = fileList.slice(0, remaining);
    try {
      const compressedList: string[] = [];
      for (const file of toProcess) {
        const compressed = await compressImageFile(file);
        compressedList.push(compressed);
      }
      setForm((prev) => {
        const merged = [...prev.images];
        for (const img of compressedList) {
          if (merged.length < MAX_PRODUCT_PHOTOS && !merged.includes(img)) {
            merged.push(img);
          }
        }
        return { ...prev, images: merged };
      });
      if (fileList.length > remaining) {
        setFormMessage({
          type: 'success',
          text: `Se agregaron ${compressedList.length} fotos (el máximo es ${MAX_PRODUCT_PHOTOS} por producto).`,
        });
      }
    } catch (err) {
      setFormMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error al cargar las imágenes.',
      });
    }
  };

  const handleAddImageUrl = () => {
    const url = form.imageUrlInput.trim();
    if (!url) return;
    setFormMessage(null);
    if (form.images.length >= MAX_PRODUCT_PHOTOS) {
      setFormMessage({
        type: 'error',
        text: `Máximo ${MAX_PRODUCT_PHOTOS} fotos por producto.`,
      });
      return;
    }
    if (url.length > 350000) {
      setFormMessage({
        type: 'error',
        text: 'El enlace de imagen es demasiado largo.',
      });
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: prev.images.includes(url) ? prev.images : [...prev.images, url],
      imageUrlInput: '',
    }));
  };

  const handleMakeCover = (index: number) => {
    if (index <= 0 || index >= form.images.length) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return { ...prev, images: next };
    });
  };

  const handleRemoveImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleVariantImageUpload = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormMessage(null);
    try {
      const compressed = await compressImageFile(file, 440, 82000);
      setForm((prev) => ({
        ...prev,
        variantEdits: prev.variantEdits.map((row, rIdx) =>
          rIdx === idx ? { ...row, image: compressed } : row
        ),
      }));
    } catch (err) {
      setFormMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo cargar la foto para esta opción.',
      });
    }
  };

  const loadProductIntoForm = (
    p: ProductItem | CloudProductDoc,
    isBaseOverride: boolean
  ) => {
    const baseDef = PRODUCTS.find((b) => b.id === p.id);
    const override = cloudById.get(p.id);

    const variantEdits: VariantEditRow[] = baseDef?.variants
      ? baseDef.variants.map((v, idx) => ({
          label: v.label,
          price: String(
            typeof override?.variantPrices?.[idx] === 'number'
              ? override.variantPrices[idx]
              : v.price
          ),
          image: override?.variantImages?.[idx]?.trim() || v.image || '',
          defaultImage: v.image || '',
        }))
      : [];

    const anchorPrice =
      variantEdits.length > 0
        ? Math.max(0, Number(variantEdits[0].price) || 0)
        : Number(p.price ?? baseDef?.price ?? 0);

    const sizeEdits: SizeEditRow[] = baseDef?.sizeGroups
      ? baseDef.sizeGroups.flatMap((grp) =>
          grp.sizes.map((s) => {
            const delta =
              override?.sizeDeltas &&
              typeof override.sizeDeltas[s.label] === 'number'
                ? override.sizeDeltas[s.label]
                : s.priceDelta;
            return {
              group: grp.group,
              label: s.label,
              effectivePrice: String(Math.max(0, anchorPrice + delta)),
            };
          })
        )
      : [];

    setForm({
      editingId: p.id,
      isBaseOverride,
      name: p.name,
      category: p.category,
      subcategory: p.subcategory,
      price: String(p.price ?? 0),
      priceNote: p.priceNote ?? '',
      minQty: String(p.minQty ?? 12),
      isWholesale: Boolean(p.isWholesale),
      isConsultPrice: Boolean(p.isConsultPrice),
      sizeInfo: p.sizeInfo ?? '',
      description: p.description,
      images: getProductImages(p).slice(0, MAX_PRODUCT_PHOTOS),
      imageUrlInput: '',
      colorPalette: p.colorPalette ?? 'general',
      customPlaceholder: p.customPlaceholder ?? '',
      variantEdits,
      sizeEdits,
      active: 'active' in p ? p.active : true,
      isUnavailable:
        'isUnavailable' in p && typeof p.isUnavailable === 'boolean'
          ? p.isUnavailable
          : Boolean(baseDef?.isUnavailable),
    });
    setFormMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAuthorizedAdmin) return;
    setFormMessage(null);

    const name = form.name.trim().slice(0, 140);
    const subcategory = form.subcategory.trim().slice(0, 80);
    const description = form.description.trim().slice(0, 600);
    const pendingUrl = form.imageUrlInput.trim();
    const combinedImages = [...form.images];
    if (
      pendingUrl &&
      combinedImages.length < MAX_PRODUCT_PHOTOS &&
      !combinedImages.includes(pendingUrl)
    ) {
      combinedImages.push(pendingUrl);
    }
    const cleanImages = combinedImages
      .map((src) => src.trim())
      .filter((src) => src.length >= 1 && src.length <= 350000)
      .slice(0, MAX_PRODUCT_PHOTOS);
    const primaryImage = cleanImages[0] ?? '';

    const cleanVariantPrices = form.variantEdits.map((v) =>
      Math.max(0, Math.min(50000000, Math.round(Number(v.price) || 0)))
    );

    const cleanVariantImages = form.variantEdits.map((v) =>
      v.image.trim().slice(0, 250000)
    );
    const hasVariantImages =
      cleanVariantImages.length > 0 && cleanVariantImages.some(Boolean);

    let numericPrice = form.isConsultPrice
      ? 0
      : Math.max(0, Math.min(50000000, Number(form.price) || 0));

    const anchorPrice =
      cleanVariantPrices.length > 0 ? cleanVariantPrices[0] : numericPrice;

    const cleanSizeDeltas: Record<string, number> = {};
    form.sizeEdits.forEach((s) => {
      const target = Math.max(
        0,
        Math.min(50000000, Math.round(Number(s.effectivePrice) || 0))
      );
      cleanSizeDeltas[s.label] = Math.max(
        -5000000,
        Math.min(5000000, target - anchorPrice)
      );
    });

    if (!form.isConsultPrice) {
      if (form.sizeEdits.length > 0) {
        const minSizePrice = Math.min(
          ...form.sizeEdits.map((s) =>
            Math.max(0, Math.round(Number(s.effectivePrice) || 0))
          )
        );
        numericPrice = Math.max(0, Math.min(50000000, minSizePrice));
      } else if (cleanVariantPrices.length > 0) {
        numericPrice = Math.min(...cleanVariantPrices);
      }
    }

    const numericMinQty = form.isWholesale
      ? Math.max(1, Math.min(10000, Number(form.minQty) || 12))
      : 1;

    if (name.length < 2) {
      setFormMessage({
        type: 'error',
        text: 'Escribe un nombre válido (mínimo 2 caracteres).',
      });
      return;
    }
    if (subcategory.length < 1) {
      setFormMessage({
        type: 'error',
        text: 'Indica una subcategoría (ej. Para compartir, Individual, Resina).',
      });
      return;
    }
    if (description.length < 2) {
      setFormMessage({
        type: 'error',
        text: 'Agrega una breve descripción del producto.',
      });
      return;
    }
    if (!primaryImage) {
      setFormMessage({
        type: 'error',
        text: 'Sube al menos una foto o pega el enlace de una imagen del producto.',
      });
      return;
    }

    const totalImageBytes =
      cleanImages.reduce((acc, s) => acc + s.length, 0) +
      cleanVariantImages.reduce((acc, s) => acc + s.length, 0);
    if (totalImageBytes > 900000) {
      setFormMessage({
        type: 'error',
        text: 'El conjunto de fotos supera el límite de tamaño. Reduce la cantidad de fotos de galería o usa imágenes más livianas.',
      });
      return;
    }

    setSaving(true);
    try {
      const targetId = form.editingId ?? slugifyId(name);
      const existsInCloud = cloudById.has(targetId);
      const docRef = doc(db, 'products', targetId);

      const optionalPricingFields = {
        ...(cleanVariantPrices.length > 0
          ? { variantPrices: cleanVariantPrices }
          : {}),
        ...(hasVariantImages ? { variantImages: cleanVariantImages } : {}),
        ...(Object.keys(cleanSizeDeltas).length > 0
          ? { sizeDeltas: cleanSizeDeltas }
          : {}),
      };

      if (existsInCloud) {
        await updateDoc(docRef, {
          name,
          category: form.category,
          subcategory,
          price: numericPrice,
          priceNote: form.priceNote.trim().slice(0, 60),
          minQty: numericMinQty,
          isWholesale: form.isWholesale,
          isConsultPrice: form.isConsultPrice,
          sizeInfo: form.sizeInfo.trim().slice(0, 80),
          description,
          image: primaryImage,
          images: cleanImages,
          colorPalette: form.colorPalette,
          customPlaceholder: form.customPlaceholder.trim().slice(0, 200),
          ...optionalPricingFields,
          active: form.active,
          isUnavailable: form.isUnavailable,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          id: targetId,
          name,
          category: form.category,
          subcategory,
          price: numericPrice,
          priceNote: form.priceNote.trim().slice(0, 60),
          minQty: numericMinQty,
          isWholesale: form.isWholesale,
          isConsultPrice: form.isConsultPrice,
          sizeInfo: form.sizeInfo.trim().slice(0, 80),
          description,
          image: primaryImage,
          images: cleanImages,
          colorPalette: form.colorPalette,
          customPlaceholder: form.customPlaceholder.trim().slice(0, 200),
          ...optionalPricingFields,
          active: form.active,
          isUnavailable: form.isUnavailable,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setForm(EMPTY_FORM);
      setFormMessage({
        type: 'success',
        text: existsInCloud
          ? 'Producto actualizado y publicado en la tienda.'
          : 'Producto agregado y publicado en el catálogo.',
      });
      setListTab('cloud');
    } catch (err) {
      handleFirestoreError(
        err,
        form.editingId ? OperationType.UPDATE : OperationType.CREATE,
        'products'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBaseVisibility = async (base: ProductItem) => {
    if (!user || !isAuthorizedAdmin) return;
    const existingCloud = cloudById.get(base.id);
    const nextActive = existingCloud ? !existingCloud.active : false;
    const docRef = doc(db, 'products', base.id);

    try {
      if (existingCloud) {
        await updateDoc(docRef, {
          active: nextActive,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          id: base.id,
          name: base.name.slice(0, 140),
          category: base.category,
          subcategory: base.subcategory.slice(0, 80),
          price: base.price,
          priceNote: (base.priceNote ?? '').slice(0, 60),
          minQty: base.minQty ?? 1,
          isWholesale: Boolean(base.isWholesale),
          isConsultPrice: Boolean(base.isConsultPrice),
          sizeInfo: (base.sizeInfo ?? '').slice(0, 80),
          description: base.description.slice(0, 600),
          image: base.image,
          images: getProductImages(base).slice(0, MAX_PRODUCT_PHOTOS),
          colorPalette: base.colorPalette ?? 'general',
          customPlaceholder: (base.customPlaceholder ?? '').slice(0, 200),
          active: nextActive,
          isUnavailable: Boolean(base.isUnavailable),
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${base.id}`);
    }
  };

  const handleToggleBaseAvailability = async (base: ProductItem) => {
    if (!user || !isAuthorizedAdmin) return;
    const existingCloud = cloudById.get(base.id);
    const currentUnavailable =
      typeof existingCloud?.isUnavailable === 'boolean'
        ? existingCloud.isUnavailable
        : Boolean(base.isUnavailable);
    const nextUnavailable = !currentUnavailable;
    const docRef = doc(db, 'products', base.id);

    try {
      if (existingCloud) {
        await updateDoc(docRef, {
          isUnavailable: nextUnavailable,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          id: base.id,
          name: base.name.slice(0, 140),
          category: base.category,
          subcategory: base.subcategory.slice(0, 80),
          price: base.price,
          priceNote: (base.priceNote ?? '').slice(0, 60),
          minQty: base.minQty ?? 1,
          isWholesale: Boolean(base.isWholesale),
          isConsultPrice: Boolean(base.isConsultPrice),
          sizeInfo: (base.sizeInfo ?? '').slice(0, 80),
          description: base.description.slice(0, 600),
          image: base.image,
          images: getProductImages(base).slice(0, MAX_PRODUCT_PHOTOS),
          colorPalette: base.colorPalette ?? 'general',
          customPlaceholder: (base.customPlaceholder ?? '').slice(0, 200),
          active: true,
          isUnavailable: nextUnavailable,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      if (form.editingId === base.id) {
        setForm((prev) => ({ ...prev, isUnavailable: nextUnavailable }));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${base.id}`);
    }
  };

  const handleToggleCloudVisibility = async (item: CloudProductDoc) => {
    if (!isAuthorizedAdmin) return;
    try {
      await updateDoc(doc(db, 'products', item.id), {
        active: !item.active,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${item.id}`);
    }
  };

  const handleToggleCloudAvailability = async (item: CloudProductDoc) => {
    if (!isAuthorizedAdmin) return;
    const nextUnavailable = !Boolean(item.isUnavailable);
    try {
      await updateDoc(doc(db, 'products', item.id), {
        isUnavailable: nextUnavailable,
        updatedAt: serverTimestamp(),
      });
      if (form.editingId === item.id) {
        setForm((prev) => ({ ...prev, isUnavailable: nextUnavailable }));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${item.id}`);
    }
  };

  const handleDeleteCloudProduct = async (item: CloudProductDoc) => {
    if (!isAuthorizedAdmin) return;
    try {
      await deleteDoc(doc(db, 'products', item.id));
      if (form.editingId === item.id) {
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${item.id}`);
    }
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAuthorizedAdmin) return;
    setSectionMessage(null);

    const label = sectionLabelInput.trim().slice(0, 50);
    if (label.length < 2) {
      setSectionMessage({
        type: 'error',
        text: 'Escribe un nombre de al menos 2 letras (ej. Combos, Navidad o Día de la Amistad).',
      });
      return;
    }

    setSectionSaving(true);
    try {
      if (editingSectionId) {
        await updateDoc(doc(db, 'categories', editingSectionId), {
          label,
          icon: sectionIcon,
          tone: sectionTone,
          updatedAt: serverTimestamp(),
        });
        setSectionMessage({
          type: 'success',
          text: `Sección "${label}" actualizada.`,
        });
      } else {
        const newId = slugifyId(label).slice(0, 58);
        const safeId =
          newId === 'todas' ? `sec-${Date.now().toString(36)}` : newId;
        await setDoc(doc(db, 'categories', safeId), {
          id: safeId,
          label,
          icon: sectionIcon,
          tone: sectionTone,
          active: true,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setForm((prev) => ({ ...prev, category: safeId }));
        setSectionMessage({
          type: 'success',
          text: `Sección "${label}" creada en tu catálogo y lista para recibir productos.`,
        });
      }
      setSectionLabelInput('');
      setSectionIcon('combos');
      setSectionTone('orquidea');
      setEditingSectionId(null);
    } catch (err) {
      handleFirestoreError(
        err,
        editingSectionId ? OperationType.UPDATE : OperationType.CREATE,
        'categories'
      );
    } finally {
      setSectionSaving(false);
    }
  };

  const handleToggleSectionVisibility = async (sec: CloudCategoryDoc) => {
    if (!isAuthorizedAdmin) return;
    try {
      await updateDoc(doc(db, 'categories', sec.id), {
        active: !sec.active,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `categories/${sec.id}`);
    }
  };

  const handleDeleteSection = async (sec: CloudCategoryDoc) => {
    if (!isAuthorizedAdmin) return;
    try {
      await deleteDoc(doc(db, 'categories', sec.id));
      if (editingSectionId === sec.id) {
        setEditingSectionId(null);
        setSectionLabelInput('');
      }
      if (form.category === sec.id) {
        setForm((prev) => ({ ...prev, category: 'pulseras' }));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${sec.id}`);
    }
  };

  const handleDownloadAdminPdf = async () => {
    setDownloadingPdf(true);
    try {
      const liveProducts = mergeCatalogProducts(PRODUCTS, cloudProducts);
      const liveCategories = mergeCategories(CATEGORIES, cloudCategories);
      await generateCatalogPdf(liveProducts, liveCategories);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#141118]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-6xl max-h-[94vh] overflow-hidden rounded-2xl bg-[#FAF7FD] border border-[#D4BFEA] shadow-2xl flex flex-col">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-[#2B1045] text-white flex items-center justify-between gap-4 border-b border-[#4B1D74]">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/Creaciones__12__90858d29.png"
              alt="MelArte"
              className="w-7 h-7 object-contain bg-transparent shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <h2
                id="admin-panel-title"
                className="font-serif text-xl sm:text-2xl font-semibold truncate"
              >
                Panel Privado · MelArte Creaciones
              </h2>
              <p className="text-xs text-[#DFC4FA] truncate">
                Agrega, edita o gestiona los productos visibles para tus clientes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthorizedAdmin && (
              <button
                type="button"
                onClick={handleDownloadAdminPdf}
                disabled={downloadingPdf}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFE5FA] hover:bg-white text-[#2F104B] text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {downloadingPdf ? 'Generando PDF...' : 'Descargar Catálogo PDF'}
                </span>
                <span className="sm:hidden">PDF</span>
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Cerrar sesión</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel privado"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {authLoading ? (
            <div className="py-16 text-center text-sm text-[#4B3D5C]">
              Verificando acceso...
            </div>
          ) : !user ? (
            /* Login Gate */
            <div className="max-w-md mx-auto my-8 rounded-2xl bg-white border border-[#DFCFF0] p-7 text-center shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#EFE6FA] text-[#4B1D74] flex items-center justify-center mx-auto mb-4">
                <Lock className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#1E0A33] mb-2">
                Acceso exclusivo de propietaria
              </h3>
              <p className="text-sm text-[#4B3D5C] mb-6 leading-relaxed">
                Inicia sesión con tu cuenta de Google autorizada (
                <strong className="text-[#2F104B]">{ADMIN_EMAIL}</strong>) para
                agregar o modificar productos en vivo.
              </p>
              {authError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[46px] rounded-xl bg-[#4B1D74] text-white text-sm font-semibold hover:bg-[#2F104B] transition-colors cursor-pointer"
              >
                <span>Iniciar sesión con Google</span>
              </button>
            </div>
          ) : !isAuthorizedAdmin ? (
            /* Wrong Account Gate */
            <div className="max-w-md mx-auto my-8 rounded-2xl bg-white border border-[#DFCFF0] p-7 text-center">
              <AlertCircle className="w-9 h-9 text-[#7242A6] mx-auto mb-3" />
              <h3 className="font-serif text-2xl font-semibold text-[#1E0A33] mb-2">
                Cuenta sin permisos de edición
              </h3>
              <p className="text-sm text-[#4B3D5C] mb-5">
                Iniciaste sesión como <strong>{user.email}</strong>. Este panel
                privado solo permite editar con la cuenta{' '}
                <strong>{ADMIN_EMAIL}</strong>.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-5 py-2.5 rounded-xl bg-[#4B1D74] text-white text-sm font-semibold hover:bg-[#2F104B] cursor-pointer"
              >
                Cambiar de cuenta
              </button>
            </div>
          ) : (
            /* Authorized Owner Workspace */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* Left: Product Form */}
              <form
                onSubmit={handleSubmit}
                className="lg:col-span-5 rounded-2xl bg-white border border-[#DFCFF0] p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE6FA]">
                  <h3 className="font-serif text-2xl font-semibold text-[#1E0A33]">
                    {form.editingId ? 'Editar producto' : 'Nuevo producto'}
                  </h3>
                  {form.editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm(EMPTY_FORM);
                        setFormMessage(null);
                      }}
                      className="text-xs font-semibold text-[#7242A6] hover:underline cursor-pointer"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>

                {formMessage && (
                  <div
                    role="status"
                    className={`flex items-start gap-2 rounded-xl p-3 text-xs font-medium border ${
                      formMessage.type === 'success'
                        ? 'bg-[#EFE6FA] border-[#C8AEE8] text-[#2F104B]'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {formMessage.type === 'success' ? (
                      <Check className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{formMessage.text}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                    Nombre del producto *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Ej: Pulsera Lila con Dije Mariposa"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm focus:outline-none focus:border-[#4B1D74]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                      Categoría o Sección *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm focus:outline-none focus:border-[#4B1D74]"
                    >
                      {cloudCategories.length > 0 && (
                        <optgroup label="Secciones de temporada / personalizadas">
                          {cloudCategories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label} {!c.active ? '(oculta)' : ''}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="Categorías principales">
                        {CATEGORIES.filter((c) => c.id !== 'todas').map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                      Subcategoría *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={form.subcategory}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          subcategory: e.target.value,
                        }))
                      }
                      placeholder="Ej: Para compartir"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm focus:outline-none focus:border-[#4B1D74]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                      Precio base en Guaraníes (Gs.)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50000000}
                      disabled={form.isConsultPrice}
                      value={form.isConsultPrice ? '0' : form.price}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, price: e.target.value }))
                      }
                      placeholder="Ej: 25000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm tabular-nums disabled:opacity-50 focus:outline-none focus:border-[#4B1D74]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                      Medida o Talle (opcional)
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={form.sizeInfo}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, sizeInfo: e.target.value }))
                      }
                      placeholder="Ej: 20 × 25 cm / Talles P al XG"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm focus:outline-none focus:border-[#4B1D74]"
                    />
                  </div>
                </div>

                {/* Independent Variant / Design Size Pricing & Photo */}
                {form.variantEdits.length > 0 && (
                  <div className="rounded-xl bg-[#F5EEFC] border border-[#DFCFF0] p-3.5 space-y-2.5">
                    <div>
                      <p className="text-xs font-semibold text-[#2F104B]">
                        Precios y fotos por diseño / opción (Gs.)
                      </p>
                      <p className="text-[11px] text-[#5A4B6C]">
                        Cada opción tiene su precio y su propia foto de referencia independiente.
                      </p>
                    </div>
                    <div className="space-y-2.5">
                      {form.variantEdits.map((v, idx) => (
                        <div
                          key={v.label}
                          className="rounded-lg bg-white/85 border border-[#DFCFF0] p-2.5 space-y-2"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-11 h-11 rounded-lg bg-[#FAF7FD] border border-[#D4BFEA] overflow-hidden shrink-0 flex items-center justify-center">
                              {v.image ? (
                                <img
                                  src={v.image}
                                  alt={`Referencia ${v.label}`}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <span className="text-[10px] text-[#7A6B8C]">
                                  Sin foto
                                </span>
                              )}
                            </div>

                            <span className="text-xs text-[#1E0A33] font-semibold leading-tight flex-1 min-w-0">
                              {v.label}
                            </span>

                            <input
                              type="number"
                              min={0}
                              max={50000000}
                              value={v.price}
                              onChange={(e) => {
                                const nextVal = e.target.value;
                                setForm((prev) => ({
                                  ...prev,
                                  variantEdits: prev.variantEdits.map((row, rIdx) =>
                                    rIdx === idx ? { ...row, price: nextVal } : row
                                  ),
                                }));
                              }}
                              aria-label={`Precio de ${v.label}`}
                              className="w-24 px-2 py-1.5 rounded-lg border border-[#C9A7EB] bg-white text-xs font-semibold tabular-nums text-right focus:outline-none focus:border-[#4B1D74]"
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#EFE6FA] hover:bg-[#DFCFF0] text-[#4B1D74] text-[11px] font-semibold cursor-pointer shrink-0 transition-colors">
                              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Cambiar foto</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleVariantImageUpload(idx, e)}
                                className="sr-only"
                              />
                            </label>
                            <input
                              type="text"
                              value={v.image}
                              onChange={(e) => {
                                const nextImg = e.target.value;
                                setForm((prev) => ({
                                  ...prev,
                                  variantEdits: prev.variantEdits.map((row, rIdx) =>
                                    rIdx === idx ? { ...row, image: nextImg } : row
                                  ),
                                }));
                              }}
                              placeholder="O pega URL de la foto de esta opción"
                              aria-label={`Foto de ${v.label}`}
                              className="flex-1 min-w-0 px-2 py-1 rounded-lg border border-[#DFCFF0] bg-[#FAF7FD] text-[11px] text-[#3E2F4F] focus:outline-none focus:border-[#4B1D74]"
                            />
                            {v.defaultImage && v.image !== v.defaultImage && (
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    variantEdits: prev.variantEdits.map((row, rIdx) =>
                                      rIdx === idx
                                        ? { ...row, image: row.defaultImage }
                                        : row
                                    ),
                                  }))
                                }
                                className="px-2 py-1 rounded-lg text-[10px] font-semibold text-[#5E288A] hover:bg-[#EFE6FA] shrink-0 cursor-pointer"
                              >
                                Restaurar
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Independent Per-Size Pricing (P, M, G, XG, Body, Talle 2...) */}
                {form.sizeEdits.length > 0 && (
                  <div className="rounded-xl bg-[#FAF5FF] border border-[#D4BFEA] p-3.5 space-y-2.5">
                    <div>
                      <p className="text-xs font-semibold text-[#2F104B]">
                        Precios independientes por talle (Gs.)
                      </p>
                      <p className="text-[11px] text-[#5A4B6C]">
                        Precio con el 1.° diseño para cada talle (los demás
                        diseños suman su diferencia).
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {form.sizeEdits.map((s, idx) => (
                        <label
                          key={`${s.group}-${s.label}`}
                          className="flex flex-col gap-1 p-2 rounded-lg bg-white border border-[#DFCFF0]"
                        >
                          <span className="text-[11px] font-semibold text-[#4B1D74] truncate">
                            {s.label}
                          </span>
                          <input
                            type="number"
                            min={0}
                            max={50000000}
                            value={s.effectivePrice}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              setForm((prev) => ({
                                ...prev,
                                sizeEdits: prev.sizeEdits.map((row, rIdx) =>
                                  rIdx === idx
                                    ? { ...row, effectivePrice: nextVal }
                                    : row
                                ),
                              }));
                            }}
                            aria-label={`Precio talle ${s.label}`}
                            className="w-full px-2 py-1 rounded-md border border-[#D4BFEA] bg-[#FAF7FD] text-xs font-semibold tabular-nums focus:outline-none focus:border-[#4B1D74]"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1E0A33] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isWholesale}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isWholesale: e.target.checked,
                        }))
                      }
                      className="accent-[#4B1D74] w-4 h-4"
                    />
                    <span>Al por mayor</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1E0A33] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isConsultPrice}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isConsultPrice: e.target.checked,
                        }))
                      }
                      className="accent-[#4B1D74] w-4 h-4"
                    />
                    <span>Precio a consultar</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1E0A33] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, active: e.target.checked }))
                      }
                      className="accent-[#4B1D74] w-4 h-4"
                    />
                    <span>Visible en tienda</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#991B1B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isUnavailable}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isUnavailable: e.target.checked,
                        }))
                      }
                      className="accent-red-600 w-4 h-4"
                    />
                    <span>No disponible (franja roja)</span>
                  </label>
                </div>

                {form.isUnavailable && (
                  <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-[11px] font-medium text-[#991B1B]">
                    El producto seguirá visible en la tienda y en el PDF con una
                    franja roja en diagonal de <strong>NO DISPONIBLE</strong> y
                    sin botón de compra hasta que lo habilites de nuevo.
                  </p>
                )}

                {form.isWholesale && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                        Cantidad mínima
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10000}
                        value={form.minQty}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, minQty: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                        Nota (ej: c/u desde 12 u.)
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={form.priceNote}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            priceNote: e.target.value,
                          }))
                        }
                        placeholder="c/u desde 12 u."
                        className="w-full px-3.5 py-2 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                    Paleta de colores para elegir
                  </label>
                  <select
                    value={form.colorPalette}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        colorPalette: e.target.value as 'hilo' | 'prenda' | 'general',
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm"
                  >
                    <option value="hilo">Colores de hilo / perlas (14 tonos)</option>
                    <option value="prenda">Colores de prendas / gorras (17 tonos)</option>
                    <option value="general">Campo libre para que escriba el cliente</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E0A33] mb-1">
                    Descripción *
                  </label>
                  <textarea
                    required
                    rows={2}
                    maxLength={600}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Describe materiales, detalles y qué incluye."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm focus:outline-none focus:border-[#4B1D74]"
                  />
                </div>

                {/* Multi-Photo Upload or URL */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-[#1E0A33]">
                      Fotos del producto * (hasta {MAX_PRODUCT_PHOTOS})
                    </label>
                    <span className="text-[11px] font-medium text-[#7242A6] tabular-nums">
                      {form.images.length} / {MAX_PRODUCT_PHOTOS}
                    </span>
                  </div>

                  {form.images.length > 0 && (
                    <div className="grid grid-cols-3 gap-2.5">
                      {form.images.map((imgSrc, idx) => (
                        <div
                          key={`${imgSrc.slice(0, 32)}-${idx}`}
                          className={`relative aspect-square rounded-xl overflow-hidden border bg-[#FAF7FD] ${
                            idx === 0
                              ? 'border-[#4B1D74] ring-2 ring-[#4B1D74]/25'
                              : 'border-[#D4BFEA]'
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt={`Foto ${idx + 1}`}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          {idx === 0 ? (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#4B1D74] text-white text-[10px] font-semibold">
                              Portada
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMakeCover(idx)}
                              title="Usar como portada"
                              aria-label={`Usar foto ${idx + 1} como portada`}
                              className="absolute top-1.5 left-1.5 p-1 rounded-md bg-white/90 text-[#4B1D74] hover:bg-[#EFE6FA] shadow-xs cursor-pointer"
                            >
                              <Star className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            title="Quitar foto"
                            aria-label={`Quitar foto ${idx + 1}`}
                            className="absolute top-1.5 right-1.5 p-1 rounded-md bg-[#141118]/75 text-white hover:bg-red-600 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFE6FA] text-[#4B1D74] text-xs font-semibold transition-colors ${
                        form.images.length >= MAX_PRODUCT_PHOTOS
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:bg-[#E2CCF6] cursor-pointer'
                      }`}
                    >
                      <Upload className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {form.images.length === 0
                          ? 'Subir fotos desde dispositivo'
                          : 'Agregar más fotos'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={form.images.length >= MAX_PRODUCT_PHOTOS}
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={form.imageUrlInput}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, imageUrlInput: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddImageUrl();
                        }
                      }}
                      disabled={form.images.length >= MAX_PRODUCT_PHOTOS}
                      placeholder="O pega el enlace de otra foto (https://...)"
                      className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-xs focus:outline-none focus:border-[#4B1D74] disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      disabled={
                        !form.imageUrlInput.trim() ||
                        form.images.length >= MAX_PRODUCT_PHOTOS
                      }
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#D4BFEA] text-[#4B1D74] text-xs font-semibold hover:bg-[#EFE6FA] disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Agregar</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[46px] rounded-xl bg-[#4B1D74] text-white text-sm font-semibold hover:bg-[#2F104B] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {saving
                      ? 'Guardando...'
                      : form.editingId
                        ? 'Guardar cambios'
                        : 'Publicar en catálogo'}
                  </span>
                </button>
              </form>

              {/* Right: Manage Existing & Added Products */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                  <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#EFE6FA] border border-[#DEC9F2]">
                    <button
                      type="button"
                      onClick={() => setListTab('cloud')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        listTab === 'cloud'
                          ? 'bg-[#4B1D74] text-white'
                          : 'text-[#4B3D5C]'
                      }`}
                    >
                      Agregados / editados ({cloudProducts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setListTab('base')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        listTab === 'base'
                          ? 'bg-[#4B1D74] text-white'
                          : 'text-[#4B3D5C]'
                      }`}
                    >
                      Catálogo Base ({PRODUCTS.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setListTab('sections')}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        listTab === 'sections'
                          ? 'bg-[#4B1D74] text-white'
                          : 'text-[#4B3D5C]'
                      }`}
                    >
                      <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Secciones ({cloudCategories.length})</span>
                    </button>
                  </div>

                  {listTab !== 'sections' && (
                    <div className="relative flex-1 max-w-xs">
                      <Search className="w-4 h-4 text-[#7242A6] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        placeholder="Buscar producto..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D4BFEA] bg-white text-xs focus:outline-none focus:border-[#4B1D74]"
                      />
                    </div>
                  )}
                </div>

                {listTab === 'sections' ? (
                  <div className="space-y-4">
                    <form
                      onSubmit={handleSaveSection}
                      className="rounded-2xl bg-white border border-[#DFCFF0] p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-serif text-xl font-semibold text-[#1E0A33]">
                            {editingSectionId
                              ? 'Editar apartado'
                              : 'Crear nuevo apartado'}
                          </h4>
                          <p className="text-xs text-[#5A4B6C]">
                            Crea apartados propios como «Combos», «Navidad»,
                            «Día de la Amistad» y elige su ícono.
                          </p>
                        </div>
                        {editingSectionId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSectionId(null);
                              setSectionLabelInput('');
                              setSectionIcon('combos');
                              setSectionTone('orquidea');
                              setSectionMessage(null);
                            }}
                            className="text-xs font-semibold text-[#7242A6] hover:underline cursor-pointer shrink-0"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>

                      {!editingSectionId && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-[#5A4B6C] mr-1">
                            Ideas rápidas:
                          </span>
                          {[
                            {
                              label: 'Combos',
                              icon: 'combos' as CategoryIconId,
                              tone: 'violeta' as CategoryToneId,
                            },
                            {
                              label: 'Navidad',
                              icon: 'snowflake' as CategoryIconId,
                              tone: 'amatista' as CategoryToneId,
                            },
                            {
                              label: 'Día de la Amistad',
                              icon: 'heart' as CategoryIconId,
                              tone: 'orquidea' as CategoryToneId,
                            },
                          ].map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => {
                                setSectionLabelInput(preset.label);
                                setSectionIcon(preset.icon);
                                setSectionTone(preset.tone);
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#EFE5FA] border border-[#D4BFEA] text-[11px] font-semibold text-[#2F104B] hover:bg-[#E1CCF8] cursor-pointer"
                            >
                              + {preset.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {sectionMessage && (
                        <div
                          role="status"
                          className={`flex items-start gap-2 rounded-xl p-2.5 text-xs font-medium border ${
                            sectionMessage.type === 'success'
                              ? 'bg-[#EFE6FA] border-[#C8AEE8] text-[#2F104B]'
                              : 'bg-red-50 border-red-200 text-red-800'
                          }`}
                        >
                          <span>{sectionMessage.text}</span>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          required
                          maxLength={50}
                          value={sectionLabelInput}
                          onChange={(e) => setSectionLabelInput(e.target.value)}
                          placeholder="Ej: Combos, Navidad, Día de la Amistad..."
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D4BFEA] bg-[#FAF7FD] text-sm focus:outline-none focus:border-[#4B1D74]"
                        />
                        <button
                          type="submit"
                          disabled={sectionSaving}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4B1D74] text-white text-xs font-semibold hover:bg-[#2F104B] disabled:opacity-50 cursor-pointer shrink-0"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {sectionSaving
                              ? 'Guardando...'
                              : editingSectionId
                                ? 'Guardar cambios'
                                : 'Crear apartado'}
                          </span>
                        </button>
                      </div>

                      {/* Icon Picker */}
                      <div>
                        <span className="block text-[11px] font-semibold text-[#1E0A33] mb-1.5">
                          Ícono de la sección
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {ICON_PICKER_OPTIONS.map((opt) => {
                            const selected = sectionIcon === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setSectionIcon(opt.id)}
                                aria-pressed={selected}
                                title={opt.label}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#2F104B] border-[#2F104B] text-white'
                                    : 'bg-[#FAF7FD] border-[#DFCFF0] text-[#2F104B] hover:bg-[#EFE5FA]'
                                }`}
                              >
                                {renderCategoryIcon('', opt.id, 'w-3.5 h-3.5')}
                                <span>{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Lilac Tone Picker */}
                      <div>
                        <span className="block text-[11px] font-semibold text-[#1E0A33] mb-1.5">
                          Tono lila / morado de la sección
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {Object.values(CATEGORY_TONE_STYLES).map((tone) => {
                            const selected = sectionTone === tone.id;
                            return (
                              <button
                                key={tone.id}
                                type="button"
                                onClick={() => setSectionTone(tone.id)}
                                aria-pressed={selected}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer transition-all ${
                                  selected
                                    ? 'border-[#2F104B] ring-2 ring-[#4B1D74]/25 bg-white text-[#1E0A33]'
                                    : 'border-[#DFCFF0] bg-[#FAF7FD] text-[#4B3D5C] hover:bg-white'
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                                  style={{ backgroundColor: tone.swatchHex }}
                                  aria-hidden="true"
                                />
                                <span>{tone.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </form>

                    {cloudCategories.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-[#DFCFF0] p-7 text-center">
                        <p className="font-serif text-lg font-semibold text-[#1E0A33] mb-1">
                          Aún no creaste apartados propios
                        </p>
                        <p className="text-xs text-[#4B3D5C]">
                          Cuando crees uno arriba (por ejemplo «Combos» o
                          «Navidad»), aparecerá como una nueva pestaña con su
                          ícono en tu tienda.
                        </p>
                      </div>
                    ) : (
                      <ul className="space-y-2.5">
                        {cloudCategories.map((sec, idx) => {
                          const secTone =
                            CATEGORY_TONE_STYLES[sec.tone ?? 'orquidea'] ??
                            CATEGORY_TONE_STYLES.orquidea;
                          return (
                            <li
                              key={`${sec.id}-${idx}`}
                              className="rounded-xl bg-white border border-[#DFCFF0] p-3.5 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${secTone.cardClass} ${secTone.titleClass}`}
                                >
                                  {renderCategoryIcon(
                                    sec.id,
                                    sec.icon,
                                    'w-4 h-4'
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#1E0A33] truncate">
                                    {sec.label}
                                  </p>
                                  <p className="text-xs text-[#5A4B6C]">
                                    {sec.active
                                      ? 'Visible en el catálogo'
                                      : 'Oculta temporalmente'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setForm({
                                      ...EMPTY_FORM,
                                      category: sec.id,
                                    });
                                    setFormMessage({
                                      type: 'success',
                                      text: `Completa los datos para agregar un producto a "${sec.label}".`,
                                    });
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#EFE6FA] text-[#4B1D74] text-xs font-semibold hover:bg-[#E2CCF6] cursor-pointer"
                                >
                                  + Producto
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingSectionId(sec.id);
                                    setSectionLabelInput(sec.label);
                                    setSectionIcon(sec.icon ?? 'combos');
                                    setSectionTone(sec.tone ?? 'orquidea');
                                    setSectionMessage(null);
                                  }}
                                  title="Editar apartado"
                                  aria-label={`Editar ${sec.label}`}
                                  className="p-2 rounded-lg border border-[#D4BFEA] text-[#4B1D74] hover:bg-[#EFE6FA] cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleSectionVisibility(sec)
                                  }
                                  title={
                                    sec.active
                                      ? 'Ocultar sección'
                                      : 'Mostrar sección'
                                  }
                                  aria-label={
                                    sec.active
                                      ? `Ocultar ${sec.label}`
                                      : `Mostrar ${sec.label}`
                                  }
                                  className="p-2 rounded-lg border border-[#D4BFEA] text-[#4B1D74] hover:bg-[#EFE6FA] cursor-pointer"
                                >
                                  {sec.active ? (
                                    <Eye className="w-4 h-4" />
                                  ) : (
                                    <EyeOff className="w-4 h-4" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSection(sec)}
                                  title="Eliminar sección"
                                  aria-label={`Eliminar ${sec.label}`}
                                  className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ) : listTab === 'cloud' ? (
                  filteredCloud.length === 0 ? (
                    <div className="rounded-2xl bg-white border border-[#DFCFF0] p-8 text-center">
                      <p className="font-serif text-xl font-semibold text-[#1E0A33] mb-1">
                        Aún no agregaste ni editaste productos propios
                      </p>
                      <p className="text-xs text-[#4B3D5C]">
                        Usa el formulario de la izquierda para agregar un producto
                        nuevo, o cambia a la pestaña “Catálogo Base” para
                        editar precios u ocultar cualquiera de los existentes.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {filteredCloud.map((item) => {
                        const isUnavailable = Boolean(item.isUnavailable);
                        return (
                          <li
                            key={item.id}
                            className="rounded-xl bg-white border border-[#DFCFF0] p-3.5 flex items-center gap-3.5"
                          >
                            <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[#F5EFE8] border border-[#EFE6FA] shrink-0">
                              <img
                                src={item.image}
                                alt={item.name}
                                className={`w-full h-full object-cover ${
                                  isUnavailable ? 'opacity-65 grayscale-[30%]' : ''
                                }`}
                                referrerPolicy="no-referrer"
                              />
                              {isUnavailable && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[25deg] w-[140%] bg-red-600/95 text-white text-[7px] font-extrabold text-center py-0.5 uppercase tracking-wider"
                                >
                                  Agotado
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <p className="text-sm font-semibold text-[#1E0A33] truncate">
                                  {item.name}
                                </p>
                                {isUnavailable && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#991B1B] text-[10px] font-bold shrink-0">
                                    No disp.
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#5A4B6C] truncate">
                                {item.subcategory} ·{' '}
                                {item.isConsultPrice
                                  ? 'A consultar'
                                  : formatGs(item.price)}{' '}
                                · {getProductImages(item).length}{' '}
                                {getProductImages(item).length === 1 ? 'foto' : 'fotos'} ·{' '}
                                {item.active ? 'Visible' : 'Oculto'}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleCloudAvailability(item)}
                                title={
                                  isUnavailable
                                    ? 'Volver a marcar disponible'
                                    : 'Marcar como no disponible (franja roja)'
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                                  isUnavailable
                                    ? 'bg-red-600 border-red-600 text-white hover:bg-red-700'
                                    : 'border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEF2F2]'
                                }`}
                              >
                                <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                                <span className="hidden sm:inline">
                                  {isUnavailable ? 'Disponible' : 'No disp.'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => loadProductIntoForm(item, false)}
                                title="Editar"
                                aria-label={`Editar ${item.name}`}
                                className="p-2 rounded-lg border border-[#D4BFEA] text-[#4B1D74] hover:bg-[#EFE6FA] cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleCloudVisibility(item)}
                                title={item.active ? 'Ocultar' : 'Mostrar'}
                                aria-label={
                                  item.active
                                    ? `Ocultar ${item.name}`
                                    : `Mostrar ${item.name}`
                                }
                                className="p-2 rounded-lg border border-[#D4BFEA] text-[#4B1D74] hover:bg-[#EFE6FA] cursor-pointer"
                              >
                                {item.active ? (
                                  <Eye className="w-4 h-4" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCloudProduct(item)}
                                title="Eliminar"
                                aria-label={`Eliminar ${item.name}`}
                                className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )
                ) : (
                  <ul className="space-y-2.5 max-h-[62vh] overflow-y-auto pr-1">
                    {filteredBase.map((base) => {
                      const override = cloudById.get(base.id);
                      const isVisible = override ? override.active : true;
                      const isUnavailable =
                        typeof override?.isUnavailable === 'boolean'
                          ? override.isUnavailable
                          : Boolean(base.isUnavailable);
                      const display = override ?? base;
                      return (
                        <li
                          key={base.id}
                          className="rounded-xl bg-white border border-[#DFCFF0] p-3.5 flex items-center gap-3.5"
                        >
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[#F5EFE8] border border-[#EFE6FA] shrink-0">
                            <img
                              src={display.image}
                              alt={display.name}
                              className={`w-full h-full object-cover ${
                                isUnavailable ? 'opacity-65 grayscale-[30%]' : ''
                              }`}
                              referrerPolicy="no-referrer"
                            />
                            {isUnavailable && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[25deg] w-[140%] bg-red-600/95 text-white text-[7px] font-extrabold text-center py-0.5 uppercase tracking-wider"
                              >
                                Agotado
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <p className="text-sm font-semibold text-[#1E0A33] truncate">
                                {display.name}
                              </p>
                              {isUnavailable && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#991B1B] text-[10px] font-bold shrink-0">
                                  No disp.
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#5A4B6C] truncate">
                              {display.subcategory} ·{' '}
                              {display.isConsultPrice
                                ? 'A consultar'
                                : formatGs(display.price)}{' '}
                              · {getProductImages(display).length}{' '}
                              {getProductImages(display).length === 1 ? 'foto' : 'fotos'} ·{' '}
                              {isVisible ? 'Visible' : 'Oculto'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleBaseAvailability(base)}
                              title={
                                isUnavailable
                                  ? 'Volver a marcar disponible'
                                  : 'Marcar como no disponible (franja roja)'
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                                isUnavailable
                                  ? 'bg-red-600 border-red-600 text-white hover:bg-red-700'
                                  : 'border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEF2F2]'
                              }`}
                            >
                              <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">
                                {isUnavailable ? 'Disponible' : 'No disp.'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => loadProductIntoForm(display, true)}
                              className="px-3 py-1.5 rounded-lg bg-[#EFE6FA] text-[#4B1D74] text-xs font-semibold hover:bg-[#E2CCF6] cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleBaseVisibility(base)}
                              title={isVisible ? 'Ocultar de tienda' : 'Mostrar'}
                              aria-label={
                                isVisible
                                  ? `Ocultar ${display.name}`
                                  : `Mostrar ${display.name}`
                              }
                              className="p-2 rounded-lg border border-[#D4BFEA] text-[#4B1D74] hover:bg-[#EFE6FA] cursor-pointer"
                            >
                              {isVisible ? (
                                <Eye className="w-4 h-4" />
                              ) : (
                                <EyeOff className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
