import AIChat from "../components/AIChat/AIChat";
import { useState } from "react";
import { WaveButton } from "../components/PixelWave/WaveButton";

export default function AIAdvisorTab() {
  const [openMobileSheet, setOpenMobileSheet] = useState(false);

  return (
    <>
      <div className="hidden h-[70vh] md:block">
        <AIChat />
      </div>
      <div className="md:hidden">
        <WaveButton
          type="button"
          onClick={() => setOpenMobileSheet(true)}
          className="w-full bg-yo-green text-black"
        >
          Open AI Advisor
        </WaveButton>
        {openMobileSheet && (
          <div className="fixed inset-0 z-50 bg-black/60">
            <div className="absolute inset-x-0 bottom-0 h-[85vh] rounded-t-2xl border border-yo-border bg-yo-surface p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold">AI Advisor</p>
                <button
                  type="button"
                  onClick={() => setOpenMobileSheet(false)}
                  className="rounded-full border border-yo-border px-3 py-1 text-xs"
                >
                  Close
                </button>
              </div>
              <div className="h-[calc(85vh-48px)]">
                <AIChat />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

