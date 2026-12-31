// endpoints/sendPostcard.js — sends the rendered Polaroid PNG straight into the caller's Telegram chat.

import { api, EndpointError, InputFile } from 'sdk';

function base64ToUint8(b64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '');
  const outLen = Math.floor((clean.length * 3) / 4) - (clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0);
  const bytes = new Uint8Array(outLen);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = chars.indexOf(clean[i]);
    const b = chars.indexOf(clean[i + 1]);
    const c = clean[i + 2] === '=' ? 0 : chars.indexOf(clean[i + 2]);
    const d = clean[i + 3] === '=' ? 0 : chars.indexOf(clean[i + 3]);
    const n = (a << 18) | (b << 12) | (c << 6) | d;
    if (p < outLen) bytes[p++] = (n >> 16) & 255;
    if (p < outLen) bytes[p++] = (n >> 8) & 255;
    if (p < outLen) bytes[p++] = n & 255;
  }
  return bytes;
}

export default async function (input, ctx) {
  const userId = ctx?.initData?.user?.id;
  if (!userId) {
    throw new EndpointError('Open via Telegram bot', { code: 'NO_USER' });
  }

  const dataUrl = String(input?.image || '');
  const match = dataUrl.match(/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new EndpointError('Invalid image', { code: 'BAD_IMAGE' });
  }

  const ext = match[1] === 'jpeg' ? 'jpg' : 'png';
  const mime = match[1] === 'jpeg' ? 'image/jpeg' : 'image/png';
  const bytes = base64ToUint8(match[2]);
  if (bytes.length === 0 || bytes.length > 2_000_000) {
    throw new EndpointError('Image too large', { code: 'TOO_LARGE' });
  }

  const caption = String(input?.caption || '🥗 С наступающим Новым годом!').slice(0, 200);
  await api.sendPhoto({
    chat_id: userId,
    photo: new InputFile(bytes, `olivier-2026.${ext}`, { type: mime }),
    caption,
  });

  return { sent: true };
}
