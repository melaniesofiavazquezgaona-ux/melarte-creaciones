import {
  Gift,
  Heart,
  Palette,
  Shirt,
  Snowflake,
  Sparkles,
  Star,
  Tag,
  Gem,
  LayoutGrid,
} from 'lucide-react';
import { CategoryIconId, CategoryId, CategoryToneId } from '../data/catalog';

export interface GlobitoToneStyle {
  id: CategoryToneId;
  label: string;
  swatchHex: string;
  cardClass: string;
  iconWrapClass: string;
  titleClass: string;
  subtitleClass: string;
  countClass: string;
}

export const CATEGORY_TONE_STYLES: Record<CategoryToneId, GlobitoToneStyle> = {
  lavanda: {
    id: 'lavanda',
    label: 'Lavanda Cristal',
    swatchHex: '#F1E6FC',
    cardClass: 'melarte-glass-globito melarte-glass-lavanda',
    iconWrapClass:
      'melarte-glass-icon bg-white/65 border-white/85 text-[#4B1D74]',
    titleClass: 'text-[#1E0A33] drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]',
    subtitleClass: 'text-[#4B2D6E]',
    countClass:
      'bg-white/75 text-[#3B1460] border border-white/90 shadow-xs',
  },
  lila: {
    id: 'lila',
    label: 'Lila Cristal',
    swatchHex: '#E5CEF9',
    cardClass: 'melarte-glass-globito melarte-glass-lila',
    iconWrapClass:
      'melarte-glass-icon bg-[#FAF5FF]/65 border-white/80 text-[#3B1460]',
    titleClass: 'text-[#1A082C] drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]',
    subtitleClass: 'text-[#3F1F62]',
    countClass:
      'bg-white/75 text-[#2F104B] border border-white/85 shadow-xs',
  },
  orquidea: {
    id: 'orquidea',
    label: 'Orquídea Cristal',
    swatchHex: '#D7B4F4',
    cardClass: 'melarte-glass-globito melarte-glass-orquidea',
    iconWrapClass:
      'melarte-glass-icon bg-[#FAF2FF]/60 border-white/80 text-[#2F104B]',
    titleClass: 'text-[#160626] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]',
    subtitleClass: 'text-[#31124F]',
    countClass:
      'bg-white/75 text-[#2F104B] border border-white/85 shadow-xs',
  },
  violeta: {
    id: 'violeta',
    label: 'Violeta Cristal',
    swatchHex: '#7242A6',
    cardClass: 'melarte-glass-globito melarte-glass-violeta',
    iconWrapClass:
      'melarte-glass-icon bg-[#8E58C8]/45 border-[#E8D2FF]/65 text-white',
    titleClass: 'text-white drop-shadow-[0_1px_2px_rgba(26,8,48,0.45)]',
    subtitleClass: 'text-[#F5EBFF]',
    countClass:
      'bg-[#2A0E46]/45 text-[#FAF5FF] border border-white/35 backdrop-blur-xs',
  },
  amatista: {
    id: 'amatista',
    label: 'Amatista Cristal',
    swatchHex: '#562583',
    cardClass: 'melarte-glass-globito melarte-glass-amatista',
    iconWrapClass:
      'melarte-glass-icon bg-[#7942B3]/45 border-[#DFC4FA]/60 text-white',
    titleClass: 'text-white drop-shadow-[0_1px_2px_rgba(20,6,36,0.5)]',
    subtitleClass: 'text-[#EFE4FC]',
    countClass:
      'bg-[#1E0A33]/50 text-[#FAF5FF] border border-white/30 backdrop-blur-xs',
  },
  ciruela: {
    id: 'ciruela',
    label: 'Ciruela Cristal',
    swatchHex: '#361456',
    cardClass: 'melarte-glass-globito melarte-glass-ciruela',
    iconWrapClass:
      'melarte-glass-icon bg-[#632D9B]/50 border-[#D9BDF6]/55 text-white',
    titleClass: 'text-white drop-shadow-[0_1px_2px_rgba(16,4,30,0.55)]',
    subtitleClass: 'text-[#EADCF8]',
    countClass:
      'bg-white/15 text-white border border-white/30 backdrop-blur-xs',
  },
};

const DEFAULT_CATEGORY_TONE_MAP: Record<string, CategoryToneId> = {
  pulseras: 'lavanda',
  llaveros: 'lila',
  'tobilleras-colgantes': 'orquidea',
  collares: 'violeta',
  'resina-acrilico': 'amatista',
  'polaroid-cuadros': 'lila',
  'papeleria-vinil': 'lavanda',
  sublimacion: 'ciruela',
  todas: 'orquidea',
};

const TONE_CYCLE: CategoryToneId[] = [
  'lavanda',
  'orquidea',
  'violeta',
  'lila',
  'amatista',
  'ciruela',
];

export function getCategoryToneStyle(
  categoryId: CategoryId,
  index: number,
  customTone?: CategoryToneId
): GlobitoToneStyle {
  if (customTone && CATEGORY_TONE_STYLES[customTone]) {
    return CATEGORY_TONE_STYLES[customTone];
  }
  const mapped = DEFAULT_CATEGORY_TONE_MAP[categoryId];
  if (mapped) {
    return CATEGORY_TONE_STYLES[mapped];
  }
  return CATEGORY_TONE_STYLES[TONE_CYCLE[index % TONE_CYCLE.length]];
}

const DEFAULT_SUBTITLES: Record<string, string> = {
  pulseras: 'Hilo trenzado, dijes e iniciales',
  llaveros: 'Acrílico, resina y trenzados',
  'tobilleras-colgantes': 'Para tobillos, muñeca y celular',
  collares: 'Cadenas, cordones y dijes',
  'resina-acrilico': 'Eternizaciones, posavasos y cuadros',
  'polaroid-cuadros': 'Portaretratos, fotos y dedicatorias',
  'papeleria-vinil': 'Tarjetería, vinil y boxes',
  sublimacion: 'Remeras adulto/niño, hoodies y tazas',
  todas: 'Explorar cada creación disponible',
};

export function getCategorySubtitle(categoryId: CategoryId): string {
  return DEFAULT_SUBTITLES[categoryId] ?? 'Sección especial personalizada';
}

export const ICON_PICKER_OPTIONS: { id: CategoryIconId; label: string }[] = [
  { id: 'combos', label: 'Combo / Regalo' },
  { id: 'sparkles', label: 'Destellos' },
  { id: 'heart', label: 'Corazón' },
  { id: 'snowflake', label: 'Navidad' },
  { id: 'shirt', label: 'Prendas' },
  { id: 'gift', label: 'Sorpresa' },
  { id: 'star', label: 'Destacado' },
  { id: 'tag', label: 'Promo' },
  { id: 'palette', label: 'Creatividad' },
  { id: 'gem', label: 'Resina / Joya' },
];

/* Bespoke crisp line-art icons for signature MelArte crafts */
function BraceletSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7.5" strokeDasharray="2.4 2.2" />
      <circle cx="12" cy="12" r="5" opacity="0.35" />
      <path d="M12 18.8v2.2" />
      <path d="M10.4 20.6c0-.8.7-1.4 1.6-1.4s1.6.6 1.6 1.4c0 1.1-1.6 2-1.6 2s-1.6-.9-1.6-2z" />
    </svg>
  );
}

function KeychainSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="6.5" r="3.5" />
      <path d="M12 10v2.5" />
      <rect x="8.5" y="12.5" width="7" height="8.5" rx="2" />
      <path d="M11 16.5h2" />
    </svg>
  );
}

function AnkletSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="12" cy="11.5" rx="7.5" ry="4.5" />
      <circle cx="7.5" cy="15.2" r="1.3" fill="currentColor" />
      <circle cx="12" cy="16" r="1.5" />
      <circle cx="16.5" cy="15.2" r="1.3" fill="currentColor" />
      <path d="M12 17.5v2.8" />
    </svg>
  );
}

function NecklaceSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 4.5C6 10.5 8.8 14.5 12 14.5s6-4 6-10" />
      <path d="M12 14.5v2" />
      <path d="M12 16.5l2.3 2.5-2.3 2.5-2.3-2.5 2.3-2.5z" />
    </svg>
  );
}

function PolaroidSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4.5" y="3.5" width="15" height="17" rx="2" />
      <rect x="7" y="6" width="10" height="8.5" rx="0.8" />
      <circle cx="10" cy="9" r="1" fill="currentColor" />
      <path d="M7.5 13.5l2.8-2.5 2.2 2 1.8-1.5 2.2 2" />
    </svg>
  );
}

function PapercraftSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="6" width="16" height="13" rx="2" />
      <path d="M4 9.5l8 4.5 8-4.5" />
      <path d="M9.5 4.5c1-1.2 2-.8 2.5.5.5-1.3 1.5-1.7 2.5-.5" />
    </svg>
  );
}

export function renderCategoryIcon(
  categoryId: CategoryId,
  iconId?: CategoryIconId,
  className = 'w-7 h-7'
) {
  if (!iconId) {
    switch (categoryId) {
      case 'pulseras':
        return <BraceletSvg className={className} />;
      case 'llaveros':
        return <KeychainSvg className={className} />;
      case 'tobilleras-colgantes':
        return <AnkletSvg className={className} />;
      case 'collares':
        return <NecklaceSvg className={className} />;
      case 'resina-acrilico':
        return <Gem className={className} aria-hidden="true" />;
      case 'polaroid-cuadros':
        return <PolaroidSvg className={className} />;
      case 'papeleria-vinil':
        return <PapercraftSvg className={className} />;
      case 'sublimacion':
        return <Shirt className={className} aria-hidden="true" />;
      case 'todas':
        return <LayoutGrid className={className} aria-hidden="true" />;
      default:
        break;
    }
  }

  switch (iconId) {
    case 'combos':
      return <Gift className={className} aria-hidden="true" />;
    case 'heart':
      return <Heart className={className} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake className={className} aria-hidden="true" />;
    case 'shirt':
      return <Shirt className={className} aria-hidden="true" />;
    case 'gift':
      return <Gift className={className} aria-hidden="true" />;
    case 'star':
      return <Star className={className} aria-hidden="true" />;
    case 'tag':
      return <Tag className={className} aria-hidden="true" />;
    case 'palette':
      return <Palette className={className} aria-hidden="true" />;
    case 'gem':
      return <Gem className={className} aria-hidden="true" />;
    case 'sparkles':
    default:
      return <Sparkles className={className} aria-hidden="true" />;
  }
}
