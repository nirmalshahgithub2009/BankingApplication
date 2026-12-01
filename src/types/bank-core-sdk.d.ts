declare module '@bank/core-sdk' {
  export class BankHttpClient {
    static post<T>(endpoint: string, body: unknown, options: { requirePinning: true }): Promise<T>;
  }

  export class BankSecureEnclave {
    static setItem(key: string, value: string): Promise<void>;
    static getItem(key: string): Promise<string | null>;
    static removeItem(key: string): Promise<void>;
  }

  export class BankAuditLogger {
    static logSafe(event: string, maskedPayload: Record<string, unknown>): void;
  }

  export class MaskingUtil {
    static maskCard(cardNumber: string): string;
  }
}
