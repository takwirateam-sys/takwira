import { Ionicons } from "@expo/vector-icons";
import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  type TabTriggerSlotProps,
} from "expo-router/ui";
import { useTranslation } from "react-i18next";
import { Pressable, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/ui";
import { colors } from "@/theme";

const tabs = [
  {
    name: "home",
    href: "/(tabs)/home",
    icon: "home-outline",
    activeIcon: "home",
  },
  {
    name: "matches",
    href: "/(tabs)/matches",
    icon: "football-outline",
    activeIcon: "football",
  },
  {
    name: "profile",
    href: "/(tabs)/profile",
    icon: "person-outline",
    activeIcon: "person",
  },
] as const;

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot />

      <TabList
        style={{
          paddingTop: insets.bottom / 4,
          paddingBottom: insets.bottom,
          backgroundColor: colors.background.surface,
          borderTopColor: colors.background.DEFAULT,
          borderTopWidth: 1,
        }}
      >
        {tabs.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
            <TabButton
              label={t(`common.tabs.${tab.name}`)}
              icon={tab.icon}
              activeIcon={tab.activeIcon}
            />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
};

function TabButton({
  label,
  icon,
  activeIcon,
  isFocused,
  ...props
}: TabButtonProps) {
  const { ref: _ref, style, ...pressableProps } = props;

  return (
    <Pressable
      {...pressableProps}
      style={[style as ViewStyle, { flexDirection: "column" }]}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      className="min-h-12 flex-1 flex-col items-center justify-center gap-1"
    >
      <Ionicons
        name={isFocused ? activeIcon : icon}
        size={23}
        color={isFocused ? colors.primary.DEFAULT : colors.text.secondary}
      />

      <AppText
        variant="label-sm"
        color={isFocused ? colors.primary.DEFAULT : colors.text.secondary}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
