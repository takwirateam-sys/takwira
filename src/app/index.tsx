import { Redirect } from "expo-router";

import { APP_ENTRY_ROUTE } from "@/config/app-entry";
import PhoneEntryScreen from "@/features/onboarding/screens/PhoneEntryScreen";

export default function Index() {
  console.log("APP_ENTRY_ROUTE:", APP_ENTRY_ROUTE);
  if (APP_ENTRY_ROUTE === "/") {
    return <PhoneEntryScreen />;
  }

  return <Redirect href={APP_ENTRY_ROUTE} />;
}
