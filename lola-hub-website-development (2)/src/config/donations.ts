export type Supporter = {
  /** Identificador único do registro de doação. */
  id: string;
  /** Nome exibido na lista. Use "Apoiador anônimo" quando a pessoa preferir. */
  name: string;
  /** Valor doado, em reais. */
  amount: number;
  /** Data da confirmação, no formato AAAA-MM-DD. */
  date: string;
  /** Recado opcional deixado pela pessoa. */
  message?: string;
};

export type DonationSettings = {
  /**
   * Ative somente quando o fluxo de pagamento via Pix estiver disponível.
   * Enquanto for "false", o site não gera cobranças e o botão de doação fica desativado.
   */
  pixEnabled: boolean;
  /** Chave Pix exibida ao apoiador quando a integração estiver ativa. */
  pixKey: string | null;
  /** Meta de arrecadação exibida no painel. Use 0 para ocultar a barra de progresso. */
  goal: number;
  /**
   * Doações confirmadas. Começa vazia de propósito: nenhum valor ou apoiador
   * é inventado. Adicione registros apenas depois de confirmar uma doação real.
   */
  supporters: Supporter[];
};

export const donationSettings: DonationSettings = {
  pixEnabled: false,
  pixKey: null,
  goal: 1500,
  supporters: [
    // Exemplo de registro confirmado (descomente somente com uma doação real):
    // { id: "2026-001", name: "Maria Silva", amount: 25, date: "2026-12-10", message: "Obrigada pelo hub!" },
  ],
};

/** Lista de apoiadores ordenada por valor (maior primeiro) e depois por data. */
export function getSupporters(settings: DonationSettings): Supporter[] {
  return [...settings.supporters]
    .filter((item) => Number.isFinite(item.amount) && item.amount > 0)
    .sort((a, b) => b.amount - a.amount || a.date.localeCompare(b.date));
}

/** Total arrecadado: soma dos registros confirmados. */
export function getTotalRaised(settings: DonationSettings): number {
  return getSupporters(settings).reduce((total, item) => total + item.amount, 0);
}
