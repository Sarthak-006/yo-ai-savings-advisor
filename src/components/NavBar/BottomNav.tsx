import { useUiStore, type TabId } from "../../store/uiStore";

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "jar", label: "Jar", icon: "🫙" },
  { id: "deposit", label: "Deposit", icon: "➕" },
  { id: "redeem", label: "Redeem", icon: "➖" },
  { id: "ai", label: "AI", icon: "✨" }
];

export function BottomNav() {
  const activeTab = useUiStore((s) => s.activeTab);
  const setActiveTab = useUiStore((s) => s.setActiveTab);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-yo-border bg-yo-surface/95 px-2 py-2 backdrop-blur md:hidden">
      <div className="grid grid-cols-4 gap-1">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-2 py-2 text-xs transition ${
                active
                  ? "bg-yo-green text-black"
                  : "text-zinc-300 hover:bg-zinc-900"
              }`}
            >
              <span className="mr-1">{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

