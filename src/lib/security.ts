// security.ts - Клиентская часть защиты от прокси

import CryptoJS from 'crypto-js';

// Генерируем fingerprint браузера
export function generateBrowserFingerprint(): string {
  if (typeof window === 'undefined') return '';

  const components = [
    navigator.userAgent,
    navigator.language,
    screen.colorDepth,
    screen.width,
    screen.height,
    new Date().getTimezoneOffset(),
    !!window.sessionStorage,
    !!window.localStorage,
  ];

  const fingerprint = components.join('|');
  return CryptoJS.SHA256(fingerprint).toString();
}

// Генерируем подпись запроса
export function generateRequestSignature(timestamp: string, nonce: string): string {
  const secret = process.env.NEXT_PUBLIC_APP_SECRET || 'default-secret-change-in-production';
  const message = `${timestamp}:${nonce}:${secret}`;
  return CryptoJS.HmacSHA256(message, secret).toString();
}



// Генерируем nonce (одноразовый случайный токен)
export function generateNonce(): string {
  return CryptoJS.lib.WordArray.random(16).toString();
}

// Получаем текущий timestamp
export function getTimestamp(): string {
  return Math.floor(Date.now() / 1000).toString();
}

// Создаем заголовки безопасности для запроса
export function getSecurityHeaders(): Record<string, string> {
  const timestamp = getTimestamp();
  const nonce = generateNonce();
  const signature = generateRequestSignature(timestamp, nonce);
  const fingerprint = generateBrowserFingerprint();

  return {
    'X-Request-Timestamp': timestamp,
    'X-Request-Nonce': nonce,
    'X-Request-Signature': signature,
    'X-Browser-Fingerprint': fingerprint,
    'X-Requested-With': 'MiPago-Client',
  };
}
