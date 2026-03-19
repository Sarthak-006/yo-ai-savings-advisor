const ERROR_MAP: Array<{ test: RegExp; message: string }> = [
  {
    test: /insufficient|exceeds balance|not enough/i,
    message: "Insufficient balance for this transaction."
  },
  {
    test: /user rejected|denied|rejected/i,
    message: "Transaction was rejected in your wallet."
  },
  {
    test: /capacity|cap reached|vault full/i,
    message: "This vault is currently at capacity. Try a smaller amount or another vault."
  },
  {
    test: /rpc|network|timeout|failed to fetch|disconnected/i,
    message: "Network is temporarily unavailable. Please retry in a moment."
  }
];

export function mapErrorMessage(raw?: string | null): string {
  if (!raw) return "Something went wrong. Please try again.";
  const match = ERROR_MAP.find((entry) => entry.test.test(raw));
  return match?.message ?? raw;
}

