import { useRef, useState } from "react";
import { usePortfolio } from "./usePortfolio";
import { streamNIMChat } from "../lib/nimClient";
import { buildContext } from "../lib/nimContext";
import { useChatStore } from "../store/chatStore";

export function useNIM() {
  const { totals, positions } = usePortfolio();
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const {
    messages,
    currentStreamBuffer,
    isStreaming,
    appendMessage,
    setStreamBuffer,
    clearStreamBuffer,
    setStreaming
  } = useChatStore();

  const sendPrompt = async (prompt: string, mode: "coach" | "risk" = "coach") => {
    const trimmed = prompt.trim();
    if (!trimmed || isStreaming) return;

    setError(null);
    clearStreamBuffer();
    setStreaming(true);

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user" as const,
      content: trimmed,
      createdAt: Date.now()
    };
    appendMessage(userMessage);

    const systemPrompt = buildContext({
      mode,
      totals,
      positions
    });

    abortRef.current = new AbortController();
    let aggregate = "";

    try {
      await streamNIMChat({
        signal: abortRef.current.signal,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content: trimmed }
        ],
        onToken: (token) => {
          aggregate += token;
          setStreamBuffer(aggregate);
        },
        onDone: () => {
          if (aggregate.trim()) {
            appendMessage({
              id: `assistant-${Date.now()}`,
              role: "assistant",
              content: aggregate.trim(),
              createdAt: Date.now()
            });
          }
          clearStreamBuffer();
          setStreaming(false);
        }
      });
    } catch (e: any) {
      const rawMessage = e?.message ?? "NIM request failed";
      const friendly =
        /failed to fetch/i.test(rawMessage) || /cors/i.test(rawMessage)
          ? "Could not reach NVIDIA NIM from the browser. In local dev, restart Vite so the /nimproxy route is active, then try again."
          : rawMessage;
      setError(friendly);
      setStreaming(false);
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  return {
    messages,
    currentStreamBuffer,
    isStreaming,
    error,
    sendPrompt,
    cancel
  };
}

