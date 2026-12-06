import type { PDFDocumentProxy } from 'pdfjs-dist';

/** The PDF reader is large, so it loads the first time a PDF is shown. */
export async function openPdf(url: string): Promise<PDFDocumentProxy> {
    const [pdf, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);

    pdf.GlobalWorkerOptions.workerSrc = worker.default;

    return pdf.getDocument({ url }).promise;
}

/** Draws a page to fit a box. Sharp on high-resolution screens. */
export async function drawPdfPage(document: PDFDocumentProxy, number: number, canvas: HTMLCanvasElement, box: { width: number; height: number }): Promise<void> {
    const page = await document.getPage(number);
    const natural = page.getViewport({ scale: 1 });
    const scale = Math.min(box.width / natural.width, box.height / natural.height);
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const viewport = page.getViewport({ scale: scale * density });

    // Drawn elsewhere first, so a fast page change never shows two pages mixed.
    const buffer = canvas.ownerDocument.createElement('canvas');

    buffer.width = Math.floor(viewport.width);
    buffer.height = Math.floor(viewport.height);
    await page.render({ canvas: buffer, viewport }).promise;

    canvas.width = buffer.width;
    canvas.height = buffer.height;
    canvas.style.width = `${viewport.width / density}px`;
    canvas.style.height = `${viewport.height / density}px`;
    canvas.getContext('2d')!.drawImage(buffer, 0, 0);
}
