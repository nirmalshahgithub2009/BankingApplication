# Tier-1 Bank Mobile Security Standards

- NEVER use `console.log` or `print` for API payloads or user data. Always import and use `BankAuditLogger.logSafe(event, maskedPayload)`.
- Account numbers and PAN/Card numbers MUST be masked using `MaskingUtil.maskCard(number)` showing only the last 4 digits.
- All financial mutation endpoints (transfers, bill pay) MUST include a UUIDv4 `X-Idempotency-Key` header generated via `CryptoVault.generateIdempotencyKey()`.
