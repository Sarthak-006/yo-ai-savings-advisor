import { FormEvent, useMemo, useState } from "react";
import { useNIM } from "../../hooks/useNIM";
import { WaveButton } from "../PixelWave/WaveButton";

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      const content = part.slice(2, -2);
      return (
        <strong key={idx} className="font-semibold text-zinc-100">
          {content}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderAssistantMessage(content: string): React.ReactNode {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  const lines = normalized.split("\n").filter((line) => line.length > 0);
  const hasBullets = lines.some((line) => /^\s*[-*]\s+/.test(line));

  if (hasBullets) {
    return (
      <div className="space-y-2">
        {lines.map((line, idx) => {
          const bulletMatch = line.match(/^\s*[-*]\s+(.+)$/);
          if (bulletMatch) {
            return (
              <div key={idx} className="flex gap-2">
                <span className="mt-1 text-yo-green">•</span>
                <span>{renderInlineMarkdown(bulletMatch[1])}</span>
              </div>
            );
          }
          return <p key={idx}>{renderInlineMarkdown(line)}</p>;
        })}
      </div>
    );
  }

  return (
    <div className="whitespace-pre-wrap leading-relaxed">
      {renderInlineMarkdown(normalized)}
    </div>
  );
}

export default function AIChat() {
  const { messages, currentStreamBuffer, isStreaming, error, sendPrompt, cancel } =
    useNIM();
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"coach" | "risk">("coach");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");
    void sendPrompt(text, mode);
  };

  const renderedMessages = useMemo(
    () =>
      currentStreamBuffer
        ? [
            ...messages,
            {
              id: "stream",
              role: "assistant" as const,
              content: currentStreamBuffer
            }
          ]
        : messages,
    [messages, currentStreamBuffer]
  );

  return (
    <div className="flex h-full flex-col rounded-2xl border border-yo-border bg-yo-surface">
      <div className="px-4 py-3 border-b border-yo-border flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">AI Savings Advisor</p>
          <p className="text-xs text-zinc-500">
            Ask about your savings, risk, and goals.
          </p>
        </div>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as "coach" | "risk")}
          className="rounded-full border border-yo-border bg-black/30 px-3 py-1 text-[11px]"
        >
          <option value="coach">Savings Coach</option>
          <option value="risk">Risk Explainer</option>
        </select>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm">
        {renderedMessages.length === 0 && (
          <p className="text-xs text-zinc-500">
            Start by asking something like "Am I on track to reach $10k by
            December?"
          </p>
        )}
        {renderedMessages.map((m: any, i: number) => (
          <div
            key={m.id ?? i}
            className={`max-w-[75%] rounded-2xl px-3 py-2 ${
              m.role === "user"
                ? "ml-auto bg-yo-green text-black"
                : "mr-auto bg-zinc-900 text-zinc-100"
            }`}
          >
            {m.role === "assistant"
              ? renderAssistantMessage(m.content)
              : m.content}
          </div>
        ))}
        {error && (
          <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}
      </div>
      <form
        onSubmit={onSubmit}
        className="border-t border-yo-border px-3 py-2 flex items-center gap-2"
      >
        <input
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-500"
          placeholder="Ask about your YO savings..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        {isStreaming ? (
          <WaveButton
            type="button"
            variant="warning"
            onClick={cancel}
            className="bg-amber-400 text-black text-xs"
          >
            Stop
          </WaveButton>
        ) : (
          <WaveButton
            type="submit"
            className="bg-yo-green text-black text-xs disabled:opacity-40"
            disabled={!input.trim()}
          >
            Send
          </WaveButton>
        )}
      </form>
    </div>
  );
}

