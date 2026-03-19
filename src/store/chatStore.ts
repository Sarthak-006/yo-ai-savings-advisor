import { create } from "zustand";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

interface ChatState {
  messages: ChatMessage[];
  currentStreamBuffer: string;
  isStreaming: boolean;
  appendMessage: (message: ChatMessage) => void;
  setStreamBuffer: (buffer: string) => void;
  setStreaming: (streaming: boolean) => void;
  clearStreamBuffer: () => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  currentStreamBuffer: "",
  isStreaming: false,
  appendMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setStreamBuffer: (currentStreamBuffer) => set({ currentStreamBuffer }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  clearStreamBuffer: () => set({ currentStreamBuffer: "" }),
  reset: () => set({ messages: [], currentStreamBuffer: "", isStreaming: false })
}));

