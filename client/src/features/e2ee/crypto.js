async function deriveKey(passphrase, salt) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: typeof salt === 'string' ? new TextEncoder().encode(salt) : salt, iterations: 100_000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

function bytesToB64(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function encrypt(plaintext, passphrase) {
  if (!passphrase) throw new Error('passphrase required');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  return `${bytesToB64(salt)}.${bytesToB64(iv)}.${bytesToB64(new Uint8Array(ct))}`;
}

export async function decrypt(payload, passphrase) {
  if (!passphrase) throw new Error('passphrase required');
  const [saltB, ivB, ctB] = String(payload).split('.');
  if (!saltB || !ivB || !ctB) throw new Error('malformed ciphertext');
  const key = await deriveKey(passphrase, b64ToBytes(saltB));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(ivB) }, key, b64ToBytes(ctB));
  return new TextDecoder().decode(pt);
}

export function isEncrypted(value) {
  return typeof value === 'string' && /^[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+$/.test(value);
}