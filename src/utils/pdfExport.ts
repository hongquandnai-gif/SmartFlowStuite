import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { ProjectState } from '../types/mep';

function sanitizeAscii(raw: string): string {
  return (
    raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^\x20-\x7E]+/g, '')
      .trim() || 'MEP-CTN'
  );
}

function sanitizeFileSlug(raw: string): string {
  return (
    sanitizeAscii(raw)
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'DuAn_MEP'
  );
}

function loadImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
    img.onerror = () => reject(new Error('Không thể đọc dữ liệu ảnh tạm khi xuất PDF.'));
    img.src = dataUrl;
  });
}

async function capturePagePng(element: HTMLElement): Promise<string> {
  try {
    return await toPng(element, {
      pixelRatio: 2.2,
      backgroundColor: '#ffffff',
      skipFonts: true,
      cacheBust: true,
    });
  } catch {
    return await toPng(element, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      skipFonts: true,
    });
  }
}

export async function exportComprehensivePdf(
  containerEl: HTMLElement,
  project: ProjectState
): Promise<string> {
  const pages = Array.from(containerEl.querySelectorAll<HTMLElement>('[data-pdf-page]'));
  if (pages.length === 0) {
    throw new Error('Không tìm thấy trang nội dung báo cáo để xuất PDF.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 11;
  const marginTop = 10;
  const marginBottom = 14;
  const contentWidth = pageWidth - marginX * 2; // 188 mm
  const usableHeight = pageHeight - marginTop - marginBottom; // 273 mm

  for (let i = 0; i < pages.length; i++) {
    if (i > 0) {
      pdf.addPage();
    }

    const dataUrl = await capturePagePng(pages[i]);
    const { width, height } = await loadImageDimensions(dataUrl);
    if (width <= 0 || height <= 0) continue;

    let renderW = contentWidth;
    let renderH = (height / width) * renderW;

    // Fit cleanly within usable A4 height while preserving exact aspect ratio
    if (renderH > usableHeight) {
      const scale = usableHeight / renderH;
      renderH = usableHeight;
      renderW = renderW * scale;
    }

    const offsetX = marginX + (contentWidth - renderW) / 2;
    pdf.addImage(dataUrl, 'PNG', offsetX, marginTop, renderW, renderH, undefined, 'FAST');
  }

  // Draw crisp engineering page header/footer rule on every page
  const totalPages = pdf.getNumberOfPages();
  const codeAscii = sanitizeAscii(project.metadata.projectCode || 'MEP-CTN');
  const dateAscii = sanitizeAscii(project.metadata.date || new Date().toISOString().slice(0, 10));

  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    // Subtle Prussian cobalt top accent strip
    pdf.setFillColor(17, 82, 184);
    pdf.rect(0, 0, pageWidth, 2.2, 'F');

    // Bottom engineering footer line & text
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.25);
    pdf.line(marginX, pageHeight - 10.5, pageWidth - marginX, pageHeight - 10.5);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`MEP Water Master Pro  |  ${codeAscii}  |  ${dateAscii}`, marginX, pageHeight - 6.5);
    pdf.text(`Trang ${p} / ${totalPages}`, pageWidth - marginX, pageHeight - 6.5, {
      align: 'right',
    });
  }

  const slug = sanitizeFileSlug(project.metadata.projectName);
  const filename = `MEP_BaoCao_TongHop_${slug}_${dateAscii}.pdf`;
  pdf.save(filename);
  return filename;
}
