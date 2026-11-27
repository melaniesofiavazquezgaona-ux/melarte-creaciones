import { jsPDF } from 'jspdf';
import {
  CategoryOption,
  ProductItem,
  SOCIAL_HANDLE,
  WHATSAPP_DISPLAY,
  formatGs,
} from '../data/catalog';

function cleanPdfText(input: string): string {
  return input
    .replace(/×/g, 'x')
    .replace(/•/g, '-')
    .replace(/[♥❤💜✨🎁🎄⭐🏷️🎨💎👕]/g, '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/—/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchImageAsDataUrl(url: string): Promise<{
  dataUrl: string;
  width: number;
  height: number;
} | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return null;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Image read failed'));
      reader.readAsDataURL(blob);
    });
    const dims = await new Promise<{ width: number; height: number }>(
      (resolve, reject) => {
        const img = new Image();
        img.onload = () =>
          resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
        img.onerror = () => reject(new Error('Image decode failed'));
        img.src = dataUrl;
      }
    );
    return { dataUrl, ...dims };
  } catch {
    return null;
  }
}

export async function generateCatalogPdf(
  products: ProductItem[],
  categories: CategoryOption[],
  options?: { logoDataUrl?: { dataUrl: string; width: number; height: number } | null; saveFile?: boolean }
): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 16;

  const logo =
    options?.logoDataUrl !== undefined
      ? options.logoDataUrl
      : await fetchImageAsDataUrl('/assets/aistudio/Creaciones__11__ca761598.png');

  let y = 14;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 16;
    }
  };

  // --- Cover Header Banner ---
  doc.setFillColor(243, 233, 252); // Soft lavender
  doc.roundedRect(marginX, y, contentWidth, 34, 3, 3, 'F');
  doc.setFillColor(75, 29, 116); // Plum left accent
  doc.rect(marginX, y, 3.2, 34, 'F');

  let textStartX = marginX + 8;
  if (logo?.dataUrl) {
    const targetH = 22;
    const ratio = logo.width / Math.max(1, logo.height);
    const targetW = Math.min(46, targetH * ratio);
    try {
      doc.addImage(
        logo.dataUrl,
        'PNG',
        marginX + 7,
        y + (34 - targetH) / 2,
        targetW,
        targetH
      );
      textStartX = marginX + 7 + targetW + 6;
    } catch {
      textStartX = marginX + 8;
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(47, 16, 75);
  doc.text('Catalogo 2026 - Productos y Precios', textStartX, y + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(75, 61, 92);
  doc.text(
    'Creaciones 100% hechas a mano y personalizadas - Paraguay',
    textStartX,
    y + 17.5
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(75, 29, 116);
  doc.text(
    `WhatsApp: ${WHATSAPP_DISPLAY}   |   Redes: ${SOCIAL_HANDLE}`,
    textStartX,
    y + 24
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(90, 75, 108);
  doc.text(
    'Envios por delivery o retiro del taller - Factura legal opcional',
    textStartX,
    y + 29.5
  );

  y += 40;

  const categoryLabelMap = new Map<string, string>();
  categories.forEach((c) => {
    if (c.id !== 'todas') {
      categoryLabelMap.set(c.id, cleanPdfText(c.label));
    }
  });

  const renderSection = (
    sectionTitle: string,
    sectionNote: string,
    sectionProducts: ProductItem[],
    isWholesaleSection: boolean
  ) => {
    if (sectionProducts.length === 0) return;

    ensureSpace(22);

    // Section Banner
    doc.setFillColor(47, 16, 75);
    doc.roundedRect(marginX, y, contentWidth, 10, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    doc.text(cleanPdfText(sectionTitle), marginX + 4, y + 6.6);
    y += 12.5;

    if (sectionNote) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(75, 61, 92);
      const noteLines = doc.splitTextToSize(
        cleanPdfText(sectionNote),
        contentWidth - 4
      ) as string[];
      doc.text(noteLines, marginX + 2, y + 2);
      y += noteLines.length * 4 + 3;
    }

    // Group products preserving category order
    const orderedIds: string[] = [];
    categories.forEach((c) => {
      if (c.id !== 'todas' && sectionProducts.some((p) => p.category === c.id)) {
        orderedIds.push(c.id);
      }
    });
    sectionProducts.forEach((p) => {
      if (!orderedIds.includes(p.category)) {
        orderedIds.push(p.category);
      }
    });

    orderedIds.forEach((catId) => {
      const items = sectionProducts.filter((p) => p.category === catId);
      if (items.length === 0) return;

      const catTitle = categoryLabelMap.get(catId) ?? cleanPdfText(catId);
      ensureSpace(36);

      // Category Sub-Header Band
      doc.setFillColor(233, 214, 252);
      doc.roundedRect(marginX, y, contentWidth, 7.5, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(47, 16, 75);
      doc.text(
        `${catTitle} (${items.length} ${items.length === 1 ? 'producto' : 'productos'})`,
        marginX + 3.5,
        y + 5.1
      );
      y += 9;

      items.forEach((product, idx) => {
        const leftColWidth = contentWidth - 46;
        const cleanName = cleanPdfText(product.name);
        const metaParts = [cleanPdfText(product.subcategory)];
        if (isWholesaleSection) {
          metaParts.push(`Minimo ${product.minQty ?? 12} u.`);
        } else if (product.sizeInfo) {
          metaParts.push(cleanPdfText(product.sizeInfo));
        }
        const metaLine = metaParts.filter(Boolean).join(' - ');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        const nameLines = doc.splitTextToSize(cleanName, leftColWidth) as string[];

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        const descLines = doc.splitTextToSize(
          cleanPdfText(product.description),
          leftColWidth
        ) as string[];

        // Extra lines for variants and sizes (remeras, hoodies, tazas, etc.)
        const extraDetailLines: string[] = [];
        if (product.variants && product.variants.length > 0) {
          const variantSummary = product.variants
            .map((v) => `${cleanPdfText(v.label)}: ${formatGs(v.price)}`)
            .join(' | ');
          const wrappedVars = doc.splitTextToSize(
            `Opciones: ${variantSummary}`,
            leftColWidth
          ) as string[];
          extraDetailLines.push(...wrappedVars);
        }
        if (product.sizeGroups && product.sizeGroups.length > 0) {
          const baseAnchor = product.variants?.[0]?.price ?? product.price;
          const sizeSummary = product.sizeGroups
            .map((g) => {
              const itemsStr = g.sizes
                .map(
                  (s) =>
                    `${cleanPdfText(s.label)} (${formatGs(
                      Math.max(0, baseAnchor + s.priceDelta)
                    )})`
                )
                .join(', ');
              return `${cleanPdfText(g.group)}: ${itemsStr}`;
            })
            .join(' | ');
          const wrappedSizes = doc.splitTextToSize(
            `Talles: ${sizeSummary}`,
            leftColWidth
          ) as string[];
          extraDetailLines.push(...wrappedSizes);
        }

        const blockHeight =
          4 +
          nameLines.length * 4.2 +
          3.6 +
          descLines.length * 3.6 +
          (extraDetailLines.length > 0 ? extraDetailLines.length * 3.5 + 1.5 : 0) +
          3;

        ensureSpace(blockHeight + 2);

        if (idx % 2 === 1) {
          doc.setFillColor(250, 245, 255);
          doc.rect(marginX, y, contentWidth, blockHeight, 'F');
        }

        let cursorY = y + 4.5;

        // Product Title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(30, 10, 51);
        doc.text(nameLines, marginX + 3, cursorY);

        // Right Column Price
        const priceMain = product.isConsultPrice
          ? 'Precio a consultar'
          : product.variants && product.variants.length > 0
            ? `Desde ${formatGs(product.price)}`
            : formatGs(product.price);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(75, 29, 116);
        doc.text(priceMain, marginX + contentWidth - 3, cursorY, {
          align: 'right',
        });

        const rawPriceSub = isWholesaleSection
          ? cleanPdfText(product.priceNote ?? `c/u (min. ${product.minQty ?? 12} u.)`)
          : cleanPdfText(product.priceNote ?? '');
        const priceSub =
          rawPriceSub &&
          rawPriceSub !== priceMain &&
          !(priceMain.startsWith('Desde ') && rawPriceSub.startsWith('Desde '))
            ? rawPriceSub
            : '';
        if (priceSub && !product.isConsultPrice) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.8);
          doc.setTextColor(102, 72, 138);
          doc.text(priceSub, marginX + contentWidth - 3, cursorY + 4.2, {
            align: 'right',
          });
        }

        cursorY += nameLines.length * 4.2;

        // Metadata line
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.8);
        doc.setTextColor(114, 66, 166);
        doc.text(metaLine, marginX + 3, cursorY);
        cursorY += 3.8;

        // Description
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(75, 61, 92);
        doc.text(descLines, marginX + 3, cursorY);
        cursorY += descLines.length * 3.6;

        // Variant / Size breakdown
        if (extraDetailLines.length > 0) {
          cursorY += 1;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.8);
          doc.setTextColor(47, 16, 75);
          doc.text(extraDetailLines, marginX + 3, cursorY);
        }

        // Bottom hairline divider
        doc.setDrawColor(227, 212, 243);
        doc.setLineWidth(0.25);
        doc.line(marginX, y + blockHeight, marginX + contentWidth, y + blockHeight);

        y += blockHeight;
      });

      y += 4;
    });
  };

  const retailItems = products.filter((p) => !p.isWholesale);
  const wholesaleItems = products.filter((p) => Boolean(p.isWholesale));

  renderSection(
    'PEDIDOS AL POR MENOR (POR UNIDAD)',
    'Personalizamos colores, iniciales, dijes, frases y tematicas a tu gusto.',
    retailItems,
    false
  );

  if (wholesaleItems.length > 0) {
    doc.addPage();
    y = 16;
    renderSection(
      'PEDIDOS AL POR MAYOR (DESDE 12 UNIDADES)',
      'Especial para eventos, souvenirs y emprendimientos. Incluye tarjeta personalizada en pulseras y souvenirs.',
      wholesaleItems,
      true
    );
  }

  // Add running page footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 196, 236);
    doc.setLineWidth(0.3);
    doc.line(marginX, pageHeight - 12, marginX + contentWidth, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(95, 78, 118);
    doc.text(
      `MelArte Creaciones - WhatsApp: ${WHATSAPP_DISPLAY} - ${SOCIAL_HANDLE}`,
      marginX,
      pageHeight - 7.5
    );
    doc.text(
      `Pagina ${p} de ${totalPages}`,
      marginX + contentWidth,
      pageHeight - 7.5,
      { align: 'right' }
    );
  }

  if (options?.saveFile !== false && typeof window !== 'undefined') {
    doc.save('Catalogo_MelArte_Creaciones_2026.pdf');
  }

  return doc;
}
