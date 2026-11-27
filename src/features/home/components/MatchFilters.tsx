import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { AppText } from "@/components/ui";
import { colors } from "@/theme";

export type MatchFilter = "all" | "today" | "tomorrow";

interface MatchFiltersProps {
  selected: MatchFilter;
  onSelect: (filter: MatchFilter) => void;
}

const filters: MatchFilter[] = ["all", "today", "tomorrow"];

export default function MatchFilters({
  selected,
  onSelect,
}: MatchFiltersProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row gap-2">
      {filters.map((filter) => {
        const isSelected = selected === filter;

        return (
          <Pressable
            key={filter}
            onPress={() => onSelect(filter)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            className={`rounded-full border px-4 py-2 ${
              isSelected
                ? "border-primary bg-primary"
                : "border-border bg-white"
            }`}
          >
            <AppText
              variant="label-md"
              color={isSelected ? "#FFFFFF" : colors.text.secondary}
            >
              {t(`home.filters.${filter}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
