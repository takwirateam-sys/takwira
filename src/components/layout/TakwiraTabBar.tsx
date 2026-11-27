import { Ionicons } from "@expo/vector-icons";
import { TabList, TabTrigger, type TabTriggerSlotProps } from "expo-router/ui";
import { useTranslation } from "react-i18next";
import { Pressable, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/ui";
import { colors, spacing } from "@/theme";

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

export default function TakwiraTabBar() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <TabList
      style={{
        backgroundColor: "#FFFFFF",
        borderTopColor: colors.border,
        borderTopWidth: 1,
        height: 65 + insets.bottom,
        paddingBottom: insets.bottom,
        flexDirection: "row",
        alignItems: "stretch",
        justifyContent: "space-around",
        paddingHorizontal: spacing.s9,
        paddingTop: spacing.s7,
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
      style={[
        style as ViewStyle,
        {
          flex: 1,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.s4,
        },
      ]}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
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
