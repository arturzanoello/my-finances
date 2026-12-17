// Dinheiro é guardado em centavos (número inteiro) para fugir dos erros de ponto flutuante:
// em JavaScript, 0.1 + 0.2 === 0.30000000000000004. Somar centavos inteiros é sempre exato.

/** 820.5 → 82050 */
export const toCents = (amount: number): number => Math.round(amount * 100);

/** 82050 → 820.5 */
export const fromCents = (cents: number): number => cents / 100;
