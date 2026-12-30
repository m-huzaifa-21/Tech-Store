import { formatCurrency } from '../components/PriceDisplay';

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const printOrderInvoice = (order) => {
  if (!order) return;

  const addr = order.shippingAddress || {};
  const formattedDate = new Date(order.createdAt).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const rowsHtml = (order.items || [])
    .map(
      (item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>
          <strong>${escapeHtml(item.name)}</strong><br/>
          <span style="color:#64748b;font-size:12px;">SKU: ${escapeHtml(item.SKU)}</span>
        </td>
        <td style="text-align:right;">${escapeHtml(formatCurrency(item.unitPrice))}</td>
        <td style="text-align:center;">${item.quantity}</td>
        <td style="text-align:right;font-weight:600;">${escapeHtml(formatCurrency(item.lineTotal))}</td>
      </tr>
    `
    )
    .join('');

  const invoiceHtml = `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>Invoice ${escapeHtml(order.orderNumber)} - TechStore Pakistan</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #fff; }
          .invoice-box { max-width: 800px; margin: 0 auto; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 18px; margin-bottom: 24px; }
          .brand { font-size: 26px; font-weight: 800; color: #0f172a; }
          .brand span { color: #2563eb; }
          .meta { text-align: right; font-size: 13px; color: #475569; }
          .meta h2 { margin: 0 0 6px; font-size: 18px; color: #0f172a; }
          .grid { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 24px; font-size: 13px; }
          .box { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; }
          .box h4 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
          th { background: #0f172a; color: #fff; text-align: left; padding: 10px; font-weight: 600; }
          td { padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
          .totals { width: 320px; margin-left: auto; font-size: 13px; }
          .totals-row { display: flex; justify-content: space-between; padding: 6px 0; }
          .totals-row.grand { border-top: 2px solid #0f172a; margin-top: 6px; padding-top: 10px; font-size: 16px; font-weight: 700; color: #2563eb; }
          .footer { margin-top: 36px; border-top: 1px solid #e2e8f0; padding-top: 14px; font-size: 12px; color: #64748b; text-align: center; }
          .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; background: #eff6ff; color: #1d4ed8; font-weight: 600; font-size: 12px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="invoice-box">
          <div class="header">
            <div>
              <div class="brand">Tech<span>Store</span></div>
              <div style="font-size:12px;color:#475569;margin-top:4px;">
                Main Boulevard, Gulberg III, Lahore, Pakistan<br/>
                +92 42 111-832-478 &bull; support@techstore.pk
              </div>
            </div>
            <div class="meta">
              <h2>TAX / COD INVOICE</h2>
              <div><strong>Order #:</strong> ${escapeHtml(order.orderNumber)}</div>
              <div><strong>Date:</strong> ${escapeHtml(formattedDate)}</div>
              <div><strong>Status:</strong> <span class="badge">${escapeHtml(order.orderStatus)}</span></div>
            </div>
          </div>

          <div class="grid">
            <div class="box">
              <h4>Deliver To</h4>
              <div><strong>${escapeHtml(addr.fullName)}</strong></div>
              <div>${escapeHtml(addr.phone)}</div>
              <div>${escapeHtml(addr.email)}</div>
              <div style="margin-top:6px;">
                ${escapeHtml(addr.address)}${addr.area ? `, ${escapeHtml(addr.area)}` : ''}<br/>
                ${escapeHtml(addr.city)}, ${escapeHtml(addr.postalCode)}, Pakistan
              </div>
              ${
                addr.deliveryInstructions
                  ? `<div style="margin-top:6px;color:#64748b;"><em>Note: ${escapeHtml(addr.deliveryInstructions)}</em></div>`
                  : ''
              }
            </div>
            <div class="box">
              <h4>Payment Information</h4>
              <div><strong>Method:</strong> Cash on Delivery (${escapeHtml(order.paymentMethod)})</div>
              <div><strong>Payment Status:</strong> ${escapeHtml(order.paymentStatus)}</div>
              <div><strong>Currency:</strong> Pakistani Rupee (PKR)</div>
              ${order.couponCode ? `<div><strong>Coupon Applied:</strong> ${escapeHtml(order.couponCode)}</div>` : ''}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width:40px;">#</th>
                <th>Product Description</th>
                <th style="text-align:right;width:130px;">Unit Price</th>
                <th style="text-align:center;width:60px;">Qty</th>
                <th style="text-align:right;width:140px;">Line Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="totals">
            <div class="totals-row">
              <span>Subtotal</span>
              <span>${escapeHtml(formatCurrency(order.subtotal))}</span>
            </div>
            ${
              order.discount > 0
                ? `<div class="totals-row" style="color:#16a34a;">
                     <span>Discount ${order.couponCode ? `(${escapeHtml(order.couponCode)})` : ''}</span>
                     <span>-${escapeHtml(formatCurrency(order.discount))}</span>
                   </div>`
                : ''
            }
            <div class="totals-row">
              <span>Nationwide Shipping</span>
              <span>${order.shippingCost === 0 ? 'FREE' : escapeHtml(formatCurrency(order.shippingCost))}</span>
            </div>
            <div class="totals-row grand">
              <span>Total Payable (COD)</span>
              <span>${escapeHtml(formatCurrency(order.totalAmount))}</span>
            </div>
          </div>

          <div class="footer">
            Thank you for shopping with TechStore Pakistan. For warranty or support inquiries, email support@techstore.pk with your Order #.
          </div>
        </div>
        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (win) {
    win.document.open();
    win.document.write(invoiceHtml);
    win.document.close();
  }
};
