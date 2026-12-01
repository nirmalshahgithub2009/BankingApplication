import { BankHttpClient } from '@bank/core-sdk';

import type { CreditCardDetails, FetchCardDetailsRequest } from '../models/cardDetails';

export interface CardDetailsRepository {
  fetchCardDetails(request: FetchCardDetailsRequest): Promise<CreditCardDetails>;
}

export class BankCardDetailsRepository implements CardDetailsRepository {
  async fetchCardDetails(request: FetchCardDetailsRequest): Promise<CreditCardDetails> {
    return BankHttpClient.post<CreditCardDetails>('/v1/cards/details', request, {
      requirePinning: true,
    });
  }
}
