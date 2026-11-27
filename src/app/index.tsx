import { Redirect } from "expo-router";

import { APP_ENTRY_ROUTE } from "@/config/app-entry";

export default function Index() {
  return <Redirect href={APP_ENTRY_ROUTE} />;
}
