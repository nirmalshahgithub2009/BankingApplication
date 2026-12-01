# Internal Mobile Banking SDK (`@bank/core-sdk`)

- Storage: Do not use AsyncStorage or SharedPreferences. Use `BankSecureEnclave.setItem(key, value)` (biometric-backed).
- Networking: Use `BankHttpClient.post(endpoint, body, { requirePinning: true })` instead of raw `fetch` or `axios`.
