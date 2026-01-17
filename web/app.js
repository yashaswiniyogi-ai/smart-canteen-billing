// Simple frontend app that mirrors the Java project's menu/pricing logic on the client.

const menuListEl = document.getElementById('menu-list');
const cartListEl = document.getElementById('cart-list');
const subtotalEl = document.getElementById('subtotal');
const gstAmountEl = document.getElementById('gst-amount');
const grandTotalEl = document.getElementById('grand-total');
const gstPercentEl = document.getElementById('gst-percent');
const clearCartBtn = document.getElementById('clear-cart');

let cart = [];

function init(){
  gstPercentEl.textContent = GST_PERCENT;
  renderMenu();
  renderCart();
  clearCartBtn.addEventListener('click', ()=>{ cart = []; renderCart(); });

  const downloadBtn = document.getElementById('download-pdf');
  if(downloadBtn){
    downloadBtn.addEventListener('click', ()=>{
      if(cart.length === 0){
        alert('Cart is empty. Add items before downloading the bill.');
        return;
      }
      generatePDF();
    });
  }
}

function renderMenu(){
  menuListEl.innerHTML = '';
  MENU.forEach(item =>{
    const div = document.createElement('div');
    div.className = 'menu-item';

    div.innerHTML = `
      <div class="item-info" style="display:flex;gap:0.8rem;align-items:center">
        <img src="${item.img}" alt="${escapeHtml(item.name)}" width="84" height="56" style="border-radius:8px;object-fit:cover;border:1px solid rgba(0,0,0,0.04)" />
        <div>
          <div class="name">${escapeHtml(item.name)}</div>
          <div class="desc" style="margin-top:0.25rem;color:#475569;font-size:0.92rem">${escapeHtml(item.desc)}</div>
          <div class="price" style="margin-top:0.35rem">₹${item.price.toFixed(2)}</div>
        </div>
      </div>
      <div class="item-actions">
        <input type="number" min="1" value="1" aria-label="qty-${escapeHtml(item.name)}" />
        <button data-name="${escapeHtml(item.name)}">Add</button>
      </div>
    `;

    const input = div.querySelector('input');
    const btn = div.querySelector('button');
    btn.addEventListener('click', ()=>{
      const qty = parseInt(input.value,10);
      if(!Number.isInteger(qty) || qty < 1){
        alert('Quantity must be an integer >= 1');
        return;
      }
      addToCart(item.name, item.price, qty);
    });

    menuListEl.appendChild(div);
  });
}

function addToCart(name, price, qty){
  const existing = cart.find(it => it.name.toLowerCase() === name.toLowerCase());
  if(existing){
    existing.qty += qty;
  } else {
    cart.push({ name, price, qty });
  }
  renderCart();
}

function renderCart(){
  cartListEl.innerHTML = '';
  if(cart.length === 0){
    cartListEl.innerHTML = '<div><em>Cart is empty</em></div>';
  }

  cart.forEach((it, idx) =>{
    const row = document.createElement('div');
    row.className = 'cart-row';
    const itemTotal = calculateItemTotal(it.price, it.qty);
    row.innerHTML = `
      <div style="flex:1">
        <div><strong>${escapeHtml(it.name)}</strong></div>
        <div>₹${it.price.toFixed(2)} x <input data-idx="${idx}" type="number" min="1" value="${it.qty}" style="width:60px" /></div>
      </div>
      <div style="text-align:right;min-width:100px">
        <div>₹${itemTotal.toFixed(2)}</div>
        <div><button class="secondary" data-remove="${idx}">Remove</button></div>
      </div>
    `;

    const qtyInput = row.querySelector('input');
    qtyInput.addEventListener('change', (e)=>{
      const v = parseInt(e.target.value,10);
      if(!Number.isInteger(v) || v < 1){
        alert('Quantity must be integer >= 1');
        e.target.value = it.qty;
        return;
      }
      it.qty = v;
      renderCart();
    });

    const removeBtn = row.querySelector('button.secondary');
    removeBtn.addEventListener('click', ()=>{
      cart.splice(idx,1);
      renderCart();
    });

    cartListEl.appendChild(row);
  });

  const totals = calculateTotals(cart);
  subtotalEl.textContent = `₹${totals.subtotal.toFixed(2)}`;
  gstAmountEl.textContent = `₹${totals.gst.toFixed(2)}`;
  grandTotalEl.textContent = `₹${totals.grand.toFixed(2)}`;
}

function escapeHtml(s){
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}

function generatePDF(){
  // Robust detection for jsPDF, supporting both UMD and named exports
  const jsPDFModule = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf : (window.jsPDF ? { jsPDF: window.jsPDF } : null);
  const hasHtml2Canvas = typeof html2canvas !== 'undefined';

  const totals = calculateTotals(cart);

  // Strategy: if html2canvas + jsPDF available -> render a bill DOM node to canvas, embed into PDF
  // Fallbacks: jsPDF text-based fallback (existing), iframe print, text download
  const cartContainer = buildBillDOM();

  if(jsPDFModule && hasHtml2Canvas){
    const { jsPDF } = jsPDFModule;
    // Render DOM node to canvas
    html2canvas(cartContainer, { scale: 1.5 }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const imgProps = { width: canvas.width, height: canvas.height };
      const ratio = Math.min((pageWidth - margin*2) / imgProps.width, (pageHeight - margin*2) / imgProps.height);
      const imgWidth = imgProps.width * ratio;
      const imgHeight = imgProps.height * ratio;
      pdf.addImage(imgData, 'PNG', margin, margin, imgWidth, imgHeight);
      const fileName = 'smart_canteen_bill_' + (new Date()).toISOString().slice(0,19).replace(/[:T]/g,'-') + '.pdf';
      pdf.save(fileName);
    }).catch(err => {
      console.error('html2canvas -> jsPDF failed:', err);
      // try plain jsPDF text fallback
      generatePDFWithJsPDFText(jsPDFModule);
    }).finally(()=>{
      // remove temporary DOM
      if(cartContainer && cartContainer.parentNode) cartContainer.parentNode.removeChild(cartContainer);
    });
    return;
  }

  // If html2canvas not available but jsPDF available, use text-based PDF generator
  if(jsPDFModule){
    generatePDFWithJsPDFText(jsPDFModule);
    return;
  }

  // If no jsPDF, use iframe-print fallback (existing) which opens print dialog and user can save as PDF
  // Build HTML and print
  let html = `<!doctype html><html><head><meta charset="utf-8"><title>Smart Canteen Bill</title>`;
  html += `<style>body{font-family:Arial,Helvetica,sans-serif;padding:20px;color:#111}h2{margin-bottom:4px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{padding:8px;border-bottom:1px solid #ddd;text-align:left}tfoot td{font-weight:700}</style>`;
  html += `</head><body>`;
  html += `<h2>Smart Canteen</h2><div>Bill generated: ${new Date().toLocaleString()}</div>`;
  html += cartContainer.innerHTML;
  html += `<div style="margin-top:18px;font-size:12px;color:#555">Generated by Smart Canteen Billing (static frontend)</div>`;
  html += `</body></html>`;

  // Create a hidden iframe
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow || iframe.contentDocument;
  try{
    iframeDoc.document.open();
    iframeDoc.document.write(html);
    iframeDoc.document.close();
    setTimeout(()=>{
      try{
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }catch(e){
        downloadTextBill(totals);
      }
      setTimeout(()=>document.body.removeChild(iframe), 1000);
    }, 400);
  }catch(err){
    downloadTextBill(totals);
  }
}

function buildBillDOM(){
  // Build a small DOM node that represents the bill; used by html2canvas or iframe print
  const container = document.createElement('div');
  container.style.width = '760px';
  container.style.padding = '18px';
  container.style.background = '#fff';
  container.style.color = '#111';
  container.style.fontFamily = 'Arial, Helvetica, sans-serif';

  const h = document.createElement('h2');
  h.textContent = 'Smart Canteen';
  container.appendChild(h);

  const gen = document.createElement('div');
  gen.textContent = 'Bill generated: ' + new Date().toLocaleString();
  container.appendChild(gen);

  const table = document.createElement('table');
  table.style.width = '100%';
  table.style.borderCollapse = 'collapse';
  table.style.marginTop = '12px';
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th style="text-align:left">Item</th><th style="text-align:right;width:72px">Qty</th><th style="text-align:right;width:88px">Unit</th><th style="text-align:right;width:100px">Total</th></tr>';
  table.appendChild(thead);
  const tbody = document.createElement('tbody');

  cart.forEach(it =>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(it.name)}</td><td style="text-align:right">${it.qty}</td><td style="text-align:right">₹${it.price.toFixed(2)}</td><td style="text-align:right">₹${(it.price*it.qty).toFixed(2)}</td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  const totals = calculateTotals(cart);
  const tfoot = document.createElement('tfoot');
  tfoot.innerHTML = `<tr><td></td><td></td><td style="text-align:right">Subtotal:</td><td style="text-align:right">₹${totals.subtotal.toFixed(2)}</td></tr><tr><td></td><td></td><td style="text-align:right">GST (${GST_PERCENT}%):</td><td style="text-align:right">₹${totals.gst.toFixed(2)}</td></tr><tr><td></td><td></td><td style="text-align:right;font-weight:700">Grand Total:</td><td style="text-align:right;font-weight:700">₹${totals.grand.toFixed(2)}</td></tr>`;
  table.appendChild(tfoot);
  container.appendChild(table);

  return container;
}

function generatePDFWithJsPDFText(jsPDFModule){
  const { jsPDF } = jsPDFModule;
  const doc = new jsPDF({ unit: 'pt', format: 'A4' });
  const margin = 40;
  let y = margin;

  doc.setFontSize(18);
  doc.text('Smart Canteen', margin, y);
  doc.setFontSize(11);
  doc.text('Bill generated: ' + (new Date()).toLocaleString(), margin, y + 20);

  y += 40;
  doc.setDrawColor(200);
  doc.setLineWidth(0.5);
  doc.line(margin, y, 595 - margin, y);
  y += 14;

  // Table headers
  doc.setFontSize(12);
  doc.text('Item', margin, y);
  doc.text('Qty', margin + 260, y);
  doc.text('Unit', margin + 320, y);
  doc.text('Total', margin + 420, y);
  y += 10;
  doc.line(margin, y, 595 - margin, y);
  y += 16;

  // Items
  const lineHeight = 16;
  cart.forEach(it =>{
    const itemTotal = (it.price * it.qty).toFixed(2);
    doc.text(it.name, margin, y);
    doc.text(String(it.qty), margin + 260, y);
    doc.text('₹' + it.price.toFixed(2), margin + 320, y);
    doc.text('₹' + itemTotal, margin + 420, y);
    y += lineHeight;
    if(y > 750){ doc.addPage(); y = margin; }
  });

  y += 10;
  doc.line(margin, y, 595 - margin, y);
  y += 16;

  const totals2 = calculateTotals(cart);
  doc.text('Subtotal:', margin + 320, y);
  doc.text('₹' + totals2.subtotal.toFixed(2), margin + 420, y);
  y += lineHeight;
  doc.text('GST (' + GST_PERCENT + '%):', margin + 320, y);
  doc.text('₹' + totals2.gst.toFixed(2), margin + 420, y);
  y += lineHeight;
  doc.setFontSize(13);
  doc.text('Grand Total:', margin + 320, y + 6);
  doc.text('₹' + totals2.grand.toFixed(2), margin + 420, y + 6);

  const fileName = 'smart_canteen_bill_' + (new Date()).toISOString().slice(0,19).replace(/[:T]/g,'-') + '.pdf';
  doc.save(fileName);
}

function downloadTextBill(totals){
  let text = 'Smart Canteen - Bill\n';
  text += 'Generated: ' + (new Date()).toLocaleString() + '\n\n';
  cart.forEach(it =>{
    text += `${it.name} x${it.qty} @ ₹${it.price.toFixed(2)} = ₹${(it.price*it.qty).toFixed(2)}\n`;
  });
  text += `\nSubtotal: ₹${totals.subtotal.toFixed(2)}\n`;
  text += `GST (${GST_PERCENT}%): ₹${totals.gst.toFixed(2)}\n`;
  text += `Grand Total: ₹${totals.grand.toFixed(2)}\n`;

  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'smart_canteen_bill.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Init on DOM ready
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
