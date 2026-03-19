export interface NIMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface StreamNIMChatArgs {
  messages: NIMMessage[];
  signal?: AbortSignal;
  onToken: (token: string) => void;
  onDone?: () => void;
}

export async function streamNIMChat({
  messages,
  signal,
  onToken,
  onDone
}: StreamNIMChatArgs): Promise<void> {
  const apiKey = import.meta.env.VITE_NIM_API_KEY;
  const model = import.meta.env.VITE_NIM_MODEL ?? "qwen/qwen3.5-122b-a10b";
  const configuredBaseUrl =
    import.meta.env.VITE_NIM_BASE_URL ?? "https://integrate.api.nvidia.com/v1";
  const isLocalDev = window.location.hostname === "localhost";
  const baseUrl =
    isLocalDev && configuredBaseUrl.startsWith("http")
      ? "/nimproxy/v1"
      : configuredBaseUrl;

  if (!apiKey || !model) {
    throw new Error(
      "Missing NIM configuration. Set VITE_NIM_API_KEY and VITE_NIM_MODEL."
    );
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "text/event-stream",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages,
      max_tokens: 16384,
      temperature: 0.6,
      top_p: 0.95,
      chat_template_kwargs: { enable_thinking: true }
    }),
    signal
  });

  if (!response.ok || !response.body) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `NIM request failed (${response.status})${
        errorBody ? `: ${errorBody.slice(0, 240)}` : ""
      }`
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;
      const payload = line.replace(/^data:\s*/, "");

      if (payload === "[DONE]") {
        onDone?.();
        return;
      }

      try {
        const parsed = JSON.parse(payload);
        const token = parsed?.choices?.[0]?.delta?.content;
        if (typeof token === "string" && token.length > 0) {
          onToken(token);
        }
    } catch {
        // Ignore malformed stream chunks.
      }
    }
  }

  onDone?.();
}

