// Currency utilities
export const CURRENCY = {
  symbol: '€',
  code: 'EUR',
  locale: 'es-ES',
};

export function formatAmount(amount: number): string {
  return amount.toLocaleString(CURRENCY.locale, {
    style: 'currency',
    currency: CURRENCY.code,
  });
}

export function formatAmountShort(amount: number): string {
  return `${amount.toLocaleString(CURRENCY.locale)} ${CURRENCY.symbol}`;
}
