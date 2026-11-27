import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  CategoryIconId,
  CategoryId,
  CategoryOption,
  CategoryToneId,
  ProductItem,
} from './data/catalog';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'melaniesofiavazquezgaona@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export interface CloudProductDoc {
  id: string;
  name: string;
  category: CategoryId;
  subcategory: string;
  price: number;
  priceNote?: string;
  minQty?: number;
  isWholesale: boolean;
  isConsultPrice: boolean;
  sizeInfo?: string;
  description: string;
  image: string;
  images?: string[];
  colorPalette: 'hilo' | 'prenda' | 'general';
  customPlaceholder?: string;
  variantPrices?: number[];
  variantImages?: string[];
  sizeDeltas?: Record<string, number>;
  active: boolean;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CloudCategoryDoc {
  id: string;
  label: string;
  icon?: CategoryIconId;
  tone?: CategoryToneId;
  active: boolean;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function mergeCategories(
  baseCategories: CategoryOption[],
  cloudCategories: CloudCategoryDoc[]
): CategoryOption[] {
  const baseIds = new Set(baseCategories.map((c) => c.id));
  const customActive: CategoryOption[] = cloudCategories
    .filter((c) => c.active && !baseIds.has(c.id) && c.id !== 'todas')
    .map((c) => ({
      id: c.id,
      label: c.label,
      icon: c.icon ?? 'combos',
      tone: c.tone ?? 'orquidea',
    }));

  const [allTab, ...restBase] = baseCategories;
  return allTab
    ? [allTab, ...customActive, ...restBase]
    : [...customActive, ...baseCategories];
}

export function mergeCatalogProducts(
  baseProducts: ProductItem[],
  cloudDocs: CloudProductDoc[]
): ProductItem[] {
  const cloudById = new Map<string, CloudProductDoc>();
  cloudDocs.forEach((d) => cloudById.set(d.id, d));

  const baseIds = new Set(baseProducts.map((p) => p.id));

  // New products added by owner (not in base catalog) shown first
  const newCustomProducts: ProductItem[] = cloudDocs
    .filter((d) => !baseIds.has(d.id) && d.active)
    .map((d) => ({
      id: d.id,
      name: d.name,
      category: d.category,
      subcategory: d.subcategory,
      price: d.price,
      priceNote: d.priceNote,
      minQty: d.minQty,
      isWholesale: d.isWholesale,
      isConsultPrice: d.isConsultPrice,
      sizeInfo: d.sizeInfo,
      description: d.description,
      image: d.image,
      images:
        Array.isArray(d.images) && d.images.length > 0 ? d.images : undefined,
      colorPalette: d.colorPalette,
      customPlaceholder: d.customPlaceholder ?? 'Especificar colores y diseño',
    }));

  // Base catalog items, overridden or hidden if present in Firestore
  const mergedBase: ProductItem[] = [];
  for (const base of baseProducts) {
    const override = cloudById.get(base.id);
    if (!override) {
      mergedBase.push(base);
    } else if (override.active) {
      const mergedVariants = base.variants
        ? base.variants.map((v, idx) => ({
            ...v,
            price:
              Array.isArray(override.variantPrices) &&
              typeof override.variantPrices[idx] === 'number'
                ? override.variantPrices[idx]
                : v.price,
            image:
              Array.isArray(override.variantImages) &&
              typeof override.variantImages[idx] === 'string' &&
              override.variantImages[idx].trim().length > 0
                ? override.variantImages[idx].trim()
                : v.image,
          }))
        : base.variants;

      const mergedSizeGroups =
        base.sizeGroups && override.sizeDeltas
          ? base.sizeGroups.map((grp) => ({
              ...grp,
              sizes: grp.sizes.map((s) => ({
                ...s,
                priceDelta:
                  typeof override.sizeDeltas?.[s.label] === 'number'
                    ? override.sizeDeltas[s.label]
                    : s.priceDelta,
              })),
            }))
          : base.sizeGroups;

      mergedBase.push({
        ...base,
        name: override.name,
        category: override.category,
        subcategory: override.subcategory,
        price: override.price,
        priceNote: override.priceNote,
        minQty: override.minQty,
        isWholesale: override.isWholesale,
        isConsultPrice: override.isConsultPrice,
        sizeInfo: override.sizeInfo,
        description: override.description,
        image: override.image,
        images:
          Array.isArray(override.images) && override.images.length > 0
            ? override.images
            : base.images,
        variants: mergedVariants,
        sizeGroups: mergedSizeGroups,
        colorPalette: override.colorPalette,
        customPlaceholder:
          override.customPlaceholder ?? base.customPlaceholder,
      });
    }
  }

  return [...newCustomProducts, ...mergedBase];
}
