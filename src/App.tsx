import { useState, useEffect, useCallback } from "react";
import { useIsMobile } from "./lib/device";
import { initPostHog } from "./lib/posthog";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { FeedPage } from "./pages/FeedPage";

type Tab = "scanner" | "roasts";

function tabFromPath(path: string): Tab {
  if (path === "/roasts") return "roasts";
  return "scanner";
}

function pathFromTab(tab: Tab): string {
  if (tab === "roasts") return "/roasts";
  return "/";
}

export default function App() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<Tab>(() =>
    isMobile ? "roasts" : tabFromPath(window.location.pathname)
  );

  useEffect(() => {
    initPostHog();
  }, []);

  useEffect(() => {
    if (isMobile) setActiveTab("roasts");
  }, [isMobile]);

  const handleTabChange = useCallback((tab: Tab) => {
    setActiveTab(tab);
    const path = pathFromTab(tab);
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setActiveTab(tabFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return (
    <Layout activeTab={activeTab} onTabChange={handleTabChange} showTabs={!isMobile}>
      {activeTab === "scanner" && !isMobile ? <HomePage /> : <FeedPage />}
    </Layout>
  );
}
