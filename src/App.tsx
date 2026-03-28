import { useState, useEffect } from "react";
import { useIsMobile } from "./lib/device";
import { initPostHog } from "./lib/posthog";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { FeedPage } from "./pages/FeedPage";

type Tab = "scanner" | "feed";

export default function App() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<Tab>(isMobile ? "feed" : "scanner");

  useEffect(() => {
    initPostHog();
  }, []);

  useEffect(() => {
    if (isMobile) setActiveTab("feed");
  }, [isMobile]);

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} showTabs={!isMobile}>
      {activeTab === "scanner" && !isMobile ? <HomePage /> : <FeedPage />}
    </Layout>
  );
}
