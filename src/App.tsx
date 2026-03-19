import { useEffect } from "react";
import JarDashboardTab from "./tabs/JarDashboard";
import DepositTab from "./tabs/DepositTab";
import RedeemTab from "./tabs/RedeemTab";
import AIAdvisorTab from "./tabs/AIAdvisorTab";
import { useUiStore, type TabId } from "./store/uiStore";
import { PageTransition } from "./components/PixelWave/PageTransition";
import { BottomNav } from "./components/NavBar/BottomNav";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function App() {
  const activeTab = useUiStore((s) => s.activeTab);
  const setActiveTab = useUiStore((s) => s.setActiveTab);

  useEffect(() => {
    // ensure a default tab is set on mount
    if (!activeTab) {
      setActiveTab("jar");
    }
  }, [activeTab, setActiveTab]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-yo-border bg-yo-surface/60 backdrop-blur">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
          <div className="text-lg font-semibold tracking-tight">
            YO Savings Jar
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex gap-2 text-sm font-medium">
              <button
                className={`px-3 py-1.5 rounded-full ${
                  activeTab === "jar"
                    ? "bg-yo-green text-black"
                    : "text-zinc-300 hover:bg-zinc-800"
                }`}
                onClick={() => setActiveTab("jar")}
              >
                Jar
              </button>
              <button
                className={`px-3 py-1.5 rounded-full ${
                  activeTab === "deposit"
                    ? "bg-yo-green text-black"
                    : "text-zinc-300 hover:bg-zinc-800"
                }`}
                onClick={() => setActiveTab("deposit")}
              >
                Deposit
              </button>
              <button
                className={`px-3 py-1.5 rounded-full ${
                  activeTab === "redeem"
                    ? "bg-yo-green text-black"
                    : "text-zinc-300 hover:bg-zinc-800"
                }`}
                onClick={() => setActiveTab("redeem")}
              >
                Redeem
              </button>
              <button
                className={`px-3 py-1.5 rounded-full ${
                  activeTab === "ai"
                    ? "bg-yo-green text-black"
                    : "text-zinc-300 hover:bg-zinc-800"
                }`}
                onClick={() => setActiveTab("ai")}
              >
                AI Advisor
              </button>
            </nav>
            <div className="hidden sm:block">
              <ConnectButton showBalance={false} chainStatus="icon" />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 pb-16 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <PageTransition transitionKey={activeTab}>
            {activeTab === "jar" && <JarDashboardTab />}
            {activeTab === "deposit" && <DepositTab />}
            {activeTab === "redeem" && <RedeemTab />}
            {activeTab === "ai" && <AIAdvisorTab />}
          </PageTransition>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}

