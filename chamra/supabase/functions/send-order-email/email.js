// Builds the "your order is confirmed" email (HTML plus a plain-text version).
// Emails need old-style tables and inline styles to look right in Gmail and Outlook.

const STORE = {
  name: 'Hide-N-Stitch',
  url: 'https://chamra-green.vercel.app',
  whatsapp: '+92 330 6182197',
  whatsappLink: 'https://wa.me/923306182197',
  instagram: 'https://www.instagram.com/hide_n_stitch',
}
const METHODS = { cod: 'Cash on delivery', easypaisa: 'Easypaisa', nayapay: 'NayaPay' }

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const pkr = (n) => `PKR ${Number(n).toLocaleString('en-US')}`
const photo = (path) => `${STORE.url}/images/${path.replace(/^.*\//, '').replace(/\.\w+$/, '')}-sq-640.jpg`

// `delivery` is the expected delivery window as text, for example "Wed, 16 Dec to Fri, 18 Dec".
export function confirmationEmail(order, delivery) {
  const firstName = order.customer_name.trim().split(/\s+/)[0]
  const paid = order.payment_status === 'paid'
  const method = METHODS[order.payment_method]
  const payment = paid
    ? `We’ve received your payment of ${pkr(order.total)} by ${method}.`
    : `Please keep ${pkr(order.total)} in cash ready for the courier.`
  const subject = `Your order ${order.id} is confirmed`

  const totals = [
    ['Subtotal', pkr(order.subtotal)],
    ...(order.discount > 0 ? [['Online payment discount', `-${pkr(order.discount)}`]] : []),
    ['Delivery', order.delivery ? pkr(order.delivery) : 'Free'],
  ]

  const font = "font-family:'Segoe UI',Helvetica,Arial,sans-serif;"
  const items = order.items.map((i) => `
          <tr>
            <td width="64" style="padding:10px 14px 10px 0;"><img src="${esc(photo(i.image))}" width="64" height="64" alt="" style="display:block;border-radius:10px;"></td>
            <td style="${font}padding:10px 0;font-size:15px;line-height:21px;color:#1A1A17;"><strong>${esc(i.name)}</strong> × ${i.qty}<br><span style="color:#5F5E57;font-size:13px;">${esc(i.sku)}${i.engraving ? `, engraved “${esc(i.engraving)}”` : ''}</span></td>
            <td align="right" style="${font}padding:10px 0;font-size:15px;color:#1A1A17;white-space:nowrap;">${pkr(i.lineTotal)}</td>
          </tr>`).join('')
  const totalRows = totals.map(([k, v]) => `
          <tr><td style="${font}padding:4px 0;font-size:15px;color:#5F5E57;">${k}</td><td align="right" style="${font}padding:4px 0;font-size:15px;color:#1A1A17;">${v}</td></tr>`).join('')

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#EFEEE8;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(payment)} Expected delivery: ${esc(delivery)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFEEE8;"><tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FAFAF7;border-radius:16px;overflow:hidden;">
    <tr><td style="background:#1F3A2C;padding:22px 28px;border-bottom:2px dashed #D9AE45;${font}font-size:22px;font-weight:700;color:#FAFAF7;">${STORE.name}</td></tr>
    <tr><td style="padding:28px;">
      <h1 style="${font}margin:0;font-size:26px;line-height:32px;color:#1F3A2C;">Your order is confirmed, ${esc(firstName)}.</h1>
      <p style="${font}margin:14px 0 0;font-size:16px;line-height:25px;color:#1A1A17;">${esc(payment)} We’re getting your order ready, and we’ll send you the courier’s tracking number when it ships.</p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px;background:#EFEEE8;border-radius:12px;">
        <tr>
          <td style="${font}padding:14px 18px;font-size:13px;line-height:22px;color:#5F5E57;">Order number<br><strong style="font-size:17px;color:#1A1A17;">${esc(order.id)}</strong></td>
          <td style="${font}padding:14px 18px;font-size:13px;line-height:22px;color:#5F5E57;">Expected delivery<br><strong style="font-size:15px;color:#1A1A17;">${esc(delivery)}</strong></td>
        </tr>
      </table>

      <h2 style="${font}margin:28px 0 6px;font-size:18px;color:#1A1A17;">What you ordered</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;border-top:1px solid #DEDBD2;padding-top:10px;">${totalRows}
          <tr><td style="${font}padding:8px 0 0;font-size:18px;font-weight:700;color:#1A1A17;">Total</td><td align="right" style="${font}padding:8px 0 0;font-size:18px;font-weight:700;color:#1A1A17;">${pkr(order.total)}</td></tr>
      </table>

      <h2 style="${font}margin:28px 0 6px;font-size:18px;color:#1A1A17;">Delivering to</h2>
      <p style="${font}margin:0;font-size:15px;line-height:23px;color:#1A1A17;">${esc(order.customer_name)}, ${esc(order.phone)}<br>${esc(order.address)}, ${esc(order.city)}</p>

      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;"><tr><td style="background:#1F3A2C;border-radius:999px;">
        <a href="${STORE.url}/track" style="${font}display:inline-block;padding:13px 26px;font-size:16px;font-weight:600;color:#FAFAF7;text-decoration:none;">Track your order</a>
      </td></tr></table>
      <p style="${font}margin:12px 0 0;font-size:13px;line-height:20px;color:#5F5E57;">You’ll need your order number and the phone number you ordered with.</p>
    </td></tr>
    <tr><td style="padding:20px 28px;border-top:1px solid #DEDBD2;${font}font-size:13px;line-height:21px;color:#5F5E57;">
      Something wrong with your order? Reply to this email or message us on <a href="${STORE.whatsappLink}" style="color:#1F3A2C;">WhatsApp ${STORE.whatsapp}</a>. You can return unused items within 7 days of delivery.<br>
      <a href="${STORE.url}" style="color:#1F3A2C;">Visit the shop</a> &nbsp; <a href="${STORE.instagram}" style="color:#1F3A2C;">Instagram</a>
    </td></tr>
  </table>
</td></tr></table>
</body>
</html>`

  const text = [
    `Your order is confirmed, ${firstName}.`,
    '',
    `${payment} We’ll send you the courier’s tracking number when it ships.`,
    '',
    `Order number: ${order.id}`,
    `Expected delivery: ${delivery}`,
    '',
    ...order.items.map((i) => `${i.qty} x ${i.name} (${i.sku})${i.engraving ? `, engraved "${i.engraving}"` : ''}: ${pkr(i.lineTotal)}`),
    '',
    ...totals.map(([k, v]) => `${k}: ${v}`),
    `Total: ${pkr(order.total)}`,
    '',
    `Delivering to: ${order.customer_name}, ${order.phone}, ${order.address}, ${order.city}`,
    '',
    `Track your order: ${STORE.url}/track`,
    `WhatsApp: ${STORE.whatsapp}`,
  ].join('\n')

  return { subject, html, text }
}
