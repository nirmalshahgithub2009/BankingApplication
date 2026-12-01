# Mandatory Architecture & RAG Policy

- Before writing or modifying any service, networking, storage, or logging code, you MUST first query the `banking-rag` MCP server to retrieve our internal bank security standards, compliance rules, and proprietary SDK methods.
- Never rely on generic third-party libraries (like AsyncStorage or raw console.log) without checking `banking-rag` first.
