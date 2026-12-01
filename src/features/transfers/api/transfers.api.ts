import { createApiInstance, normalizeApiError } from '@core/api/instance';

export interface InitiateTransferRequest {
  beneficiaryId: string;
  amount: number;
  currency: 'INR';
  remarks?: string;
}

export interface InitiateTransferResponse {
  transactionId?: string;
  status?: string;
  message?: string;
  [key: string]: unknown;
}

export type UUID = `${string}-${string}-${string}-${string}-${string}`;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const createIdempotencyKey = (): UUID => {
  const cryptoObject = (
    globalThis as typeof globalThis & {
      crypto?: {
        randomUUID?: () => string;
      };
    }
  ).crypto;

  if (cryptoObject?.randomUUID) {
    return cryptoObject.randomUUID() as UUID;
  }

  const hex = (length: number): string =>
    Array.from({ length }, () => Math.floor(Math.random() * 16).toString(16)).join('');

  return `${hex(8)}-${hex(4)}-4${hex(3)}-${(Math.floor(Math.random() * 4) + 8).toString(16)}${hex(
    3
  )}-${hex(12)}` as UUID;
};

export const initiateTransfer = async (
  request: InitiateTransferRequest,
  idempotencyKey: UUID
): Promise<InitiateTransferResponse> => {
  if (!UUID_PATTERN.test(idempotencyKey)) {
    throw new Error('A valid UUID v4 idempotency key is required');
  }

  try {
    const api = createApiInstance();
    const response = await api.post<InitiateTransferResponse>('/v1/transfers/initiate', request, {
      headers: {
        'X-Idempotency-Key': idempotencyKey,
      },
    });

    return response as unknown as InitiateTransferResponse;
  } catch (error) {
    throw normalizeApiError(error);
  }
};
