import AppBrand from "@/components/branding/AppBrand";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { AppRow } from "@/components/ui";

export default function AuthHeader() {
  return (
    <AppRow justify="space-between">
      <AppBrand />

      <LanguageSwitcher className="py-2" />
    </AppRow>
  );
}
