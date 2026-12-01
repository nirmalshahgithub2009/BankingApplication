export interface CreditCardDetails {
  cardId: string;
  token: string;
  maskedPan: string;
  pan?: string;
  expiryMonth: number;
  expiryYear: number;
  cardholderName: string;
  network: 'VISA' | 'MASTERCARD' | 'RUPAY' | 'AMEX' | 'OTHER';
}

export interface FetchCardDetailsRequest {
  cardId: string;
}

export interface SecureCardToken {
  token: string;
  cardId: string;
  maskedPan: string;
}
