// =====================================================
// client/src/utils/printBill.js — print ONLY the bill (1 page)
// Copies the bill into a hidden iframe with the site's styles, prints it, then removes it.
// =====================================================
export function printBill(billElement) {
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    document.body.appendChild(iframe);

    const styles = [...document.querySelectorAll('style, link[rel="stylesheet"]')]
        .map(s => s.outerHTML).join('');
    const doc = iframe.contentDocument;
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><base href="${location.origin}/">${styles}
        <style>
            @page { size: A4; margin: 12mm; }
            body { background: #fff; margin: 0; }
            .bill-card { box-shadow: none; border: none; margin: 0 auto; max-width: 100%; }
            .bill-actions, .bill-foot { display: none !important; }
        </style></head><body>${billElement.outerHTML}</body></html>`);
    doc.close();

    // wait for the styles to load, then print
    setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => iframe.remove(), 1000);
    }, 300);
}
