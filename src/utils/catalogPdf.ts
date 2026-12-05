import { jsPDF } from 'jspdf';
import {
  CategoryOption,
  ProductItem,
  SOCIAL_HANDLE,
  WHATSAPP_DISPLAY,
  formatGs,
  getVariantSizePrice,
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

export interface PdfImageAsset {
  dataUrl: string;
  format: 'PNG' | 'JPEG';
  width: number;
  height: number;
}

async function fetchLogoAsDataUrl(url: string): Promise<PdfImageAsset | null> {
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
          resolve({
            width: img.naturalWidth || 1,
            height: img.naturalHeight || 1,
          });
        img.onerror = () => reject(new Error('Image decode failed'));
        img.src = dataUrl;
      }
    );
    return { dataUrl, format: 'PNG', ...dims };
  } catch {
    return null;
  }
}

async function loadBrowserThumbJpeg(src: string): Promise<PdfImageAsset | null> {
  if (typeof window === 'undefined' || !src) return null;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) {
        el.crossOrigin = 'anonymous';
      }
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load product image'));
      el.src = src;
    });

    const side = 190;
    const canvas = document.createElement('canvas');
    canvas.width = side;
    canvas.height = side;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FAF5FF';
    ctx.fillRect(0, 0, side, side);

    const iw = img.naturalWidth || side;
    const ih = img.naturalHeight || side;
    const scale = Math.max(side / iw, side / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (side - dw) / 2;
    const dy = (side - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    return { dataUrl, format: 'JPEG', width: side, height: side };
  } catch {
    return null;
  }
}

async function preloadImageMap(
  urls: string[],
  customResolver?: (src: string) => Promise<PdfImageAsset | null>
): Promise<Map<string, PdfImageAsset>> {
  const unique = Array.from(new Set(urls.filter((u) => u && u.trim().length > 0)));
  const result = new Map<string, PdfImageAsset>();
  const resolver = customResolver ?? loadBrowserThumbJpeg;

  const batchSize = 10;
  for (let i = 0; i < unique.length; i += batchSize) {
    const chunk = unique.slice(i, i + batchSize);
    const loaded = await Promise.all(
      chunk.map(async (src) => {
        const asset = await resolver(src);
        return { src, asset };
      })
    );
    loaded.forEach(({ src, asset }) => {
      if (asset) result.set(src, asset);
    });
  }
  return result;
}

export async function generateCatalogPdf(
  products: ProductItem[],
  categories: CategoryOption[],
  options?: {
    logoDataUrl?: PdfImageAsset | null;
    imageResolver?: (src: string) => Promise<PdfImageAsset | null>;
    saveFile?: boolean;
  }
): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 13;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 16;

  // Gather all main images + variant reference images upfront
  const allImgSrcs: string[] = [];
  products.forEach((p) => {
    if (p.image) allImgSrcs.push(p.image);
    p.variants?.forEach((v) => {
      if (v.image) allImgSrcs.push(v.image);
    });
  });

  const [logo, imageMap] = await Promise.all([
    options?.logoDataUrl !== undefined
      ? Promise.resolve(options.logoDataUrl)
      : fetchLogoAsDataUrl('/assets/aistudio/Creaciones__11__ca761598.png'),
    preloadImageMap(allImgSrcs, options?.imageResolver),
  ]);

  let y = 13;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 15;
    }
  };

  // --- Cover Header Banner ---
  doc.setFillColor(243, 233, 252);
  doc.roundedRect(marginX, y, contentWidth, 34, 3, 3, 'F');
  doc.setFillColor(75, 29, 116);
  doc.rect(marginX, y, 3.2, 34, 'F');

  let textStartX = marginX + 8;
  if (logo?.dataUrl) {
    const targetH = 22;
    const ratio = logo.width / Math.max(1, logo.height);
    const targetW = Math.min(46, targetH * ratio);
    try {
      doc.addImage(
        logo.dataUrl,
        logo.format,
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
  doc.text('Catalogo 2026 - Productos, Fotos y Precios', textStartX, y + 10.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(75, 61, 92);
  doc.text(
    'Creaciones 100% hechas a mano y personalizadas - Paraguay',
    textStartX,
    y + 17
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(75, 29, 116);
  doc.text(
    `WhatsApp: ${WHATSAPP_DISPLAY}   |   Redes: ${SOCIAL_HANDLE}`,
    textStartX,
    y + 23.5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  doc.setTextColor(90, 75, 108);
  doc.text(
    'Envios por delivery o retiro del taller - Factura legal opcional - Imagenes referenciales',
    textStartX,
    y + 29.2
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

    ensureSpace(26);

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
      doc.setFontSize(8.4);
      doc.setTextColor(75, 61, 92);
      const noteLines = doc.splitTextToSize(
        cleanPdfText(sectionNote),
        contentWidth - 4
      ) as string[];
      doc.text(noteLines, marginX + 2, y + 2);
      y += noteLines.length * 4 + 3;
    }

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
      ensureSpace(44);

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
      y += 9.5;

      items.forEach((product, idx) => {
        const thumbSize = 24;
        const thumbPadX = 3;
        const textX = marginX + thumbPadX + thumbSize + 4;
        const priceColWidth = 36;
        const midColWidth = contentWidth - (thumbPadX + thumbSize + 4 + priceColWidth + 4);

        const cleanName = cleanPdfText(product.name);
        const metaParts = [cleanPdfText(product.subcategory)];
        if (isWholesaleSection) {
          metaParts.push(`Minimo ${product.minQty ?? 12} u.`);
        } else if (product.sizeInfo) {
          metaParts.push(cleanPdfText(product.sizeInfo));
        }
        if (product.colorPalette === 'hilo') {
          metaParts.push('14 colores de hilo disponibles');
        } else if (product.colorPalette === 'prenda') {
          metaParts.push('17 colores de prenda disponibles');
        }
        const metaLine = metaParts.filter(Boolean).join(' - ');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.8);
        const nameLines = doc.splitTextToSize(cleanName, midColWidth) as string[];

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.6);
        const metaLines = doc.splitTextToSize(metaLine, midColWidth) as string[];

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        const descLines = doc.splitTextToSize(
          cleanPdfText(product.description),
          midColWidth
        ) as string[];

        const variants = product.variants ?? [];
        const hasVariantThumbs = variants.some((v) => v.image && imageMap.has(v.image));

        const variantTextLines: string[] = [];
        if (variants.length > 0 && !hasVariantThumbs) {
          const variantSummary = variants
            .map((v) =>
              product.isConsultPrice
                ? `${cleanPdfText(v.label)} (a consultar)`
                : `${cleanPdfText(v.label)}: ${formatGs(v.price)}`
            )
            .join(' | ');
          const wrapped = doc.splitTextToSize(
            `Opciones: ${variantSummary}`,
            midColWidth
          ) as string[];
          variantTextLines.push(...wrapped);
        }

        interface SizeTableRow {
          labelLines: string[];
          prices: string[];
          rowHeight: number;
        }
        interface SizeTableSpec {
          title: string;
          labelColW: number;
          sizeColW: number;
          sizeHeaders: string[];
          rows: SizeTableRow[];
          totalHeight: number;
        }

        const sizeTableSpecs: SizeTableSpec[] = [];
        const tableW = contentWidth - 7;
        if (product.sizeGroups && product.sizeGroups.length > 0) {
          const tableRowsSource: Array<{
            label: string;
            price: number;
            sizePrices?: Record<string, number>;
          }> =
            variants.length > 0
              ? variants.map((v) => ({
                  label: v.label,
                  price: v.price,
                  sizePrices: v.sizePrices,
                }))
              : [{ label: product.name, price: product.price }];

          product.sizeGroups.forEach((grp) => {
            if (grp.sizes.length === 0) return;
            const colCount = grp.sizes.length;
            const labelColW = colCount >= 8 ? 44 : colCount === 7 ? 47 : 52;
            const sizeColW = (tableW - labelColW) / colCount;

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.0);

            const rows: SizeTableRow[] = tableRowsSource.map((src) => {
              const labelLines = doc.splitTextToSize(
                cleanPdfText(src.label),
                labelColW - 3
              ) as string[];
              const clampedLines = labelLines.slice(0, 2);
              const rowHeight = clampedLines.length >= 2 ? 7.6 : 5.6;
              const prices = grp.sizes.map((s) =>
                formatGs(
                  getVariantSizePrice(product.price, s.priceDelta, src, s.label)
                )
              );
              return { labelLines: clampedLines, prices, rowHeight };
            });

            const rowsHeight = rows.reduce((acc, r) => acc + r.rowHeight, 0);
            const headerH = 5.6;
            const titleH = 5.0;
            const totalHeight = titleH + headerH + rowsHeight + 2.5;

            sizeTableSpecs.push({
              title: `${cleanPdfText(grp.group)} - Precios detallados por talle (en Gs.):`,
              labelColW,
              sizeColW,
              sizeHeaders: grp.sizes.map((s) => cleanPdfText(s.label)),
              rows,
              totalHeight,
            });
          });
        }

        // Visual variant grid layout (2 columns across full card width below main text)
        const variantCols = 2;
        const variantRowHeight = 14.5;
        const variantRowsCount = hasVariantThumbs
          ? Math.ceil(variants.length / variantCols)
          : 0;
        const variantGridHeight =
          variantRowsCount > 0 ? 5 + variantRowsCount * variantRowHeight + 1.5 : 0;

        const topTextHeight =
          3.5 +
          nameLines.length * 4.2 +
          metaLines.length * 3.5 +
          0.6 +
          descLines.length * 3.6 +
          (variantTextLines.length > 0 ? variantTextLines.length * 3.5 + 1.5 : 0);

        const topContentHeight = Math.max(thumbSize + 6, topTextHeight + 3);
        const sizeBlockHeight =
          sizeTableSpecs.length > 0
            ? sizeTableSpecs.reduce((sum, t) => sum + t.totalHeight, 0) + 1.5
            : 0;
        const blockHeight = topContentHeight + variantGridHeight + sizeBlockHeight + 2;

        ensureSpace(blockHeight + 2);

        // Card Container Background
        if (idx % 2 === 1) {
          doc.setFillColor(250, 245, 255);
          doc.roundedRect(marginX, y, contentWidth, blockHeight, 2, 2, 'F');
        } else {
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(marginX, y, contentWidth, blockHeight, 2, 2, 'F');
        }
        doc.setDrawColor(227, 212, 243);
        doc.setLineWidth(0.25);
        doc.roundedRect(marginX, y, contentWidth, blockHeight, 2, 2, 'S');

        // Left Thumbnail Frame
        const thumbX = marginX + thumbPadX;
        const thumbY = y + 3;
        doc.setFillColor(246, 238, 253);
        doc.roundedRect(thumbX, thumbY, thumbSize, thumbSize, 1.8, 1.8, 'F');
        const mainAsset = imageMap.get(product.image);
        if (mainAsset) {
          try {
            doc.addImage(
              mainAsset.dataUrl,
              mainAsset.format,
              thumbX + 0.4,
              thumbY + 0.4,
              thumbSize - 0.8,
              thumbSize - 0.8
            );
          } catch {
            // fallback already painted
          }
        } else {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(114, 66, 166);
          doc.text('MelArte', thumbX + thumbSize / 2, thumbY + thumbSize / 2 + 1, {
            align: 'center',
          });
        }
        doc.setDrawColor(210, 186, 238);
        doc.setLineWidth(0.3);
        doc.roundedRect(thumbX, thumbY, thumbSize, thumbSize, 1.8, 1.8, 'S');

        if (product.isUnavailable) {
          // Diagonal crimson ribbon across the 24x24 thumbnail from bottom-left to top-right
          const s = thumbSize;
          const band = 7.4;
          doc.setFillColor(216, 32, 32);
          doc.lines(
            [
              [0, band],
              [band, 0],
              [s - band, -(s - band)],
              [0, -band],
              [-band, 0],
            ],
            thumbX,
            thumbY + s - band,
            [1, 1],
            'F',
            true
          );
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.5);
          doc.setTextColor(255, 255, 255);
          doc.text('NO DISPONIBLE', thumbX + s / 2 + 0.8, thumbY + s / 2 + 1.0, {
            align: 'center',
            angle: 45,
          });
        }

        // Middle Text Block
        let cursorY = y + 5.5;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.8);
        doc.setTextColor(30, 10, 51);
        doc.text(nameLines, textX, cursorY);

        // Right Column Price
        const priceMain = product.isConsultPrice
          ? 'A consultar'
          : variants.length > 0
            ? `Desde ${formatGs(product.price)}`
            : formatGs(product.price);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        if (product.isUnavailable) {
          doc.setTextColor(125, 112, 138);
        } else {
          doc.setTextColor(75, 29, 116);
        }
        doc.text(priceMain, marginX + contentWidth - 3.5, cursorY, {
          align: 'right',
        });

        if (product.isUnavailable) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.4);
          doc.setTextColor(185, 28, 28);
          doc.text('(NO DISPONIBLE)', marginX + contentWidth - 3.5, cursorY + 4.1, {
            align: 'right',
          });
        } else {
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
            doc.setFontSize(7.6);
            doc.setTextColor(102, 72, 138);
            doc.text(priceSub, marginX + contentWidth - 3.5, cursorY + 4.1, {
              align: 'right',
            });
          }
        }

        cursorY += nameLines.length * 4.2;

        // Metadata line
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.6);
        doc.setTextColor(114, 66, 166);
        doc.text(metaLines, textX, cursorY);
        cursorY += metaLines.length * 3.5 + 0.6;

        // Description
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(75, 61, 92);
        doc.text(descLines, textX, cursorY);
        cursorY += descLines.length * 3.6;

        if (variantTextLines.length > 0) {
          cursorY += 1.2;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.8);
          doc.setTextColor(47, 16, 75);
          doc.text(variantTextLines, textX, cursorY);
        }

        // Visual Variant Mini-Grid (with individual reference photos for shirts/hoodies/etc.)
        let extraY = y + topContentHeight;
        if (hasVariantThumbs && variants.length > 0) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.8);
          doc.setTextColor(75, 29, 116);
          doc.text('Opciones y referencias visuales:', marginX + 3.5, extraY + 2.8);
          extraY += 4.5;

          const colW = (contentWidth - 10) / variantCols;
          variants.forEach((v, vIdx) => {
            const col = vIdx % variantCols;
            const row = Math.floor(vIdx / variantCols);
            const vx = marginX + 3.5 + col * (colW + 3);
            const vy = extraY + row * variantRowHeight;

            doc.setFillColor(248, 242, 254);
            doc.roundedRect(vx, vy, colW, 12.5, 1.5, 1.5, 'F');
            doc.setDrawColor(218, 198, 240);
            doc.setLineWidth(0.2);
            doc.roundedRect(vx, vy, colW, 12.5, 1.5, 1.5, 'S');

            const vAsset = v.image ? imageMap.get(v.image) : undefined;
            if (vAsset) {
              try {
                doc.addImage(
                  vAsset.dataUrl,
                  vAsset.format,
                  vx + 1,
                  vy + 1,
                  10.5,
                  10.5
                );
              } catch {
                // ignore
              }
            }

            const vTextX = vx + 13;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.6);
            doc.setTextColor(30, 10, 51);
            const vLabel = cleanPdfText(v.label);
            const vWrapped = doc.splitTextToSize(vLabel, colW - 15) as string[];
            doc.text(vWrapped.slice(0, 2), vTextX, vy + 4.4);

            let variantPriceText = product.isConsultPrice
              ? 'A consultar'
              : formatGs(v.price);
            if (
              !product.isConsultPrice &&
              product.sizeGroups &&
              product.sizeGroups.length > 0
            ) {
              const allVariantSizePrices = product.sizeGroups.flatMap((g) =>
                g.sizes.map((s) =>
                  getVariantSizePrice(product.price, s.priceDelta, v, s.label)
                )
              );
              const minForVariant =
                allVariantSizePrices.length > 0
                  ? Math.min(...allVariantSizePrices)
                  : v.price;
              variantPriceText = `Desde ${formatGs(minForVariant)}`;
            }

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.8);
            doc.setTextColor(75, 29, 116);
            doc.text(variantPriceText, vTextX, vy + 10.6);
          });

          extraY += variantRowsCount * variantRowHeight + 1.5;
        }

        if (sizeTableSpecs.length > 0) {
          const tableX = marginX + 3.5;
          let tableY = extraY + 1.0;

          sizeTableSpecs.forEach((spec) => {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.8);
            doc.setTextColor(75, 29, 116);
            doc.text(spec.title, tableX, tableY + 3.0);
            tableY += 5.0;

            const headerH = 5.6;
            const colCount = spec.sizeHeaders.length;
            const cellFontSize = colCount >= 8 ? 6.2 : colCount === 7 ? 6.5 : 6.9;

            // Table Header Row
            doc.setFillColor(234, 220, 248);
            doc.rect(tableX, tableY, tableW, headerH, 'F');
            doc.setDrawColor(204, 182, 232);
            doc.setLineWidth(0.2);
            doc.rect(tableX, tableY, tableW, headerH, 'S');

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(colCount >= 8 ? 6.4 : 6.9);
            doc.setTextColor(47, 16, 75);
            doc.text('Diseno / Opcion', tableX + 1.6, tableY + 3.8);

            spec.sizeHeaders.forEach((hdr, cIdx) => {
              const colCenterX =
                tableX + spec.labelColW + cIdx * spec.sizeColW + spec.sizeColW / 2;
              doc.text(hdr, colCenterX, tableY + 3.8, { align: 'center' });
            });
            tableY += headerH;

            // Table Data Rows
            spec.rows.forEach((row, rIdx) => {
              if (rIdx % 2 === 1) {
                doc.setFillColor(248, 243, 254);
              } else {
                doc.setFillColor(255, 255, 255);
              }
              doc.rect(tableX, tableY, tableW, row.rowHeight, 'F');
              doc.setDrawColor(223, 207, 240);
              doc.setLineWidth(0.18);
              doc.rect(tableX, tableY, tableW, row.rowHeight, 'S');

              // Column dividers
              for (let cIdx = 0; cIdx < colCount; cIdx++) {
                const vx = tableX + spec.labelColW + cIdx * spec.sizeColW;
                doc.line(vx, tableY, vx, tableY + row.rowHeight);
              }

              // Design label
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(6.9);
              doc.setTextColor(30, 10, 51);
              const labelBaseY = row.labelLines.length >= 2 ? tableY + 3.1 : tableY + 3.8;
              doc.text(row.labelLines, tableX + 1.6, labelBaseY);

              // Prices per size
              doc.setFont('helvetica', 'normal');
              doc.setFontSize(cellFontSize);
              doc.setTextColor(47, 16, 75);
              const priceY = tableY + row.rowHeight / 2 + 1.1;
              row.prices.forEach((priceText, cIdx) => {
                const colCenterX =
                  tableX + spec.labelColW + cIdx * spec.sizeColW + spec.sizeColW / 2;
                doc.text(priceText, colCenterX, priceY, { align: 'center' });
              });

              tableY += row.rowHeight;
            });

            tableY += 2.5;
          });
        }

        y += blockHeight + 2.5;
      });

      y += 3;
    });
  };

  const retailItems = products.filter((p) => !p.isWholesale);
  const wholesaleItems = products.filter((p) => Boolean(p.isWholesale));

  renderSection(
    'PEDIDOS AL POR MENOR (POR UNIDAD)',
    'Cada producto incluye su foto de referencia, descripcion, opciones disponibles y precio en Gs.',
    retailItems,
    false
  );

  if (wholesaleItems.length > 0) {
    doc.addPage();
    y = 15;
    renderSection(
      'PEDIDOS AL POR MAYOR (DESDE 12 UNIDADES)',
      'Especial para eventos, souvenirs y emprendimientos. Incluye tarjeta personalizada en pulseras y souvenirs.',
      wholesaleItems,
      true
    );
  }

  // Running Footer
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
