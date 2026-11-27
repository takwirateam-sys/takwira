import { Tabs, TabSlot } from "expo-router/ui";

import TakwiraTabBar from "@/components/layout/TakwiraTabBar";

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot />
      <TakwiraTabBar />
    </Tabs>
  );
}
