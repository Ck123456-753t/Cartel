import { config } from '../config.js';

export async function sendOrderPaidEmail({ to, name, orderNumber, total, receipt }) {
  if (!config.email.resendApiKey || !config.email.from || !to) return { sent: false, reason: 'email_not_configured' };
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.email.resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.email.from,
      to: [to],
      subject: `Payment received for order ${orderNumber}`,
      text: `Hello ${name},\n\nWe received your payment of KES ${Number(total).toLocaleString('en-KE')} for order ${orderNumber}. Safaricom receipt: ${receipt}. We will update you when your delivery is dispatched.\n\nShallom Shops`
    })
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
  return { sent: true };
}