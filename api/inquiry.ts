import type { VercelRequest, VercelResponse } from '@vercel/node';

const inquiries: any[] = [];

export default async function handler(
  request: VercelRequest,
  response: VercelResponse
) {
  if (request.method === 'POST') {
    const { name, brand, email, message } = request.body;
    const newInquiry = { id: Date.now(), name, brand, email, message, timestamp: new Date() };
    inquiries.push(newInquiry);
    
    const webhookUrl = process.env.INQUIRY_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbyQ42_sS5ARwbbNJ1KuJaCnVGan1qYhcGrD6NTEt10HISrudHWec7WoR27-zcMYBfubKA/exec";
    
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newInquiry)
        });
      } catch (e) {
        console.error("Failed to forward inquiry to webhook:", e);
      }
    }

    return response.status(200).json({ success: true, message: "Inquiry received" });
  }

  if (request.method === 'GET') {
    return response.status(200).json(inquiries);
  }

  return response.status(405).json({ error: 'Method not allowed' });
}
