import { BankAuditLogger, BankSecureEnclave, MaskingUtil } from '@bank/core-sdk';

import type { CreditCardDetails, SecureCardToken } from '../models/cardDetails';
import type { CardDetailsRepository } from '../repositories/cardDetailsRepository';

export class CardDetailsService {
  constructor(private readonly repository: CardDetailsRepository) {}

  async fetchAndSecureCard(cardId: string): Promise<CreditCardDetails> {
    if (!cardId.trim()) {
      throw new Error('A card ID is required');
    }

    try {
      const card = await this.repository.fetchCardDetails({ cardId: cardId.trim() });

      if (!card.token) {
        throw new Error('Card details response did not contain a secure token');
      }

      const maskedPan = card.pan ? MaskingUtil.maskCard(card.pan) : card.maskedPan;

      const secureToken: SecureCardToken = {
        token: card.token,
        cardId: card.cardId,
        maskedPan,
      };

      await BankSecureEnclave.setItem(
        `card-token:${secureToken.cardId}`,
        JSON.stringify(secureToken)
      );

      BankAuditLogger.logSafe('card.details.fetched', {
        cardId: secureToken.cardId,
        maskedPan,
        network: card.network,
        outcome: 'success',
      });

      return {
        ...card,
        maskedPan,
        pan: undefined,
      };
    } catch (error) {
      const safeError = error instanceof Error ? error.message : 'Unknown card details error';

      BankAuditLogger.logSafe('card.details.failed', {
        cardId,
        outcome: 'failure',
        reason: safeError,
      });

      throw error;
    }
  }
}
