import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/ui";
import {
  getDelegationsByGovernorate,
  TUNISIA_GOVERNORATES,
} from "@/constants/tunisia-regions";
import { ALL_TUNISIA, type GeoFilter } from "@/features/matches/utils/geo-filter";
import { localizedField } from "@/i18n/localized-field";
import { colors } from "@/theme";

type Props = {
  visible: boolean;
  selection: GeoFilter;
  count: number;
  resultsReady: boolean;
  onChange: (selection: GeoFilter) => void;
  onClose: () => void;
  onApply: () => void;
};

export default function GeoFilterModal({
  visible,
  selection,
  count,
  resultsReady,
  onChange,
  onClose,
  onApply,
}: Props) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  const insets = useSafeAreaInsets();
  const delegations = selection.governorateId
    ? getDelegationsByGovernorate(selection.governorateId)
    : [];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(9, 42, 34, 0.6)" }}>
        <Pressable
          className="flex-1"
          accessibilityRole="button"
          accessibilityLabel={t("matches.geo.close")}
          onPress={onClose}
        />
        <View
          className="rounded-t-3xl bg-white"
          style={{ maxHeight: "85%", paddingBottom: Math.max(insets.bottom, 16) }}
          accessibilityViewIsModal
        >
          <View className="flex-row items-center gap-2 px-5 pb-3 pt-5">
            <Ionicons name="location-outline" size={22} color={colors.primary.DEFAULT} />
            <AppText variant="headline-sm" color={colors.primary.DEFAULT} style={{ flex: 1 }}>
              {t("matches.geo.title")}
            </AppText>
            <Pressable accessibilityRole="button" onPress={() => onChange(ALL_TUNISIA)} hitSlop={8}>
              <AppText variant="label-sm" color={colors.secondary.dark}>
                {t("matches.geo.reset")}
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("matches.geo.close")}
              onPress={onClose}
              hitSlop={8}
              className="rounded-full bg-background-subtle p-2"
            >
              <Ionicons name="close" size={18} color={colors.primary.DEFAULT} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16, gap: 16 }}>
            <View className="gap-2">
              <AppText variant="label-md" color={colors.text.secondary}>
                1  {t("matches.geo.governorate").toUpperCase()}
              </AppText>
              <View className="flex-row flex-wrap gap-2">
                {TUNISIA_GOVERNORATES.map((governorate) => {
                  const active = selection.governorateId === governorate.code;
                  return (
                    <Pressable
                      key={governorate.code}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => onChange({ governorateId: governorate.code, delegationId: null })}
                      className={`flex-row items-center gap-1 rounded-xl px-4 py-3 ${active ? "bg-primary" : "bg-background"}`}
                    >
                      <AppText variant="label-md" color={active ? colors.text.inverse : colors.text.primary}>
                        {localizedField(governorate.name_fr, governorate.name_ar, language)}
                      </AppText>
                      {active && <Ionicons name="checkmark-circle-outline" size={15} color={colors.text.inverse} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {selection.governorateId && (
              <View className="gap-2">
                <View className="flex-row items-center justify-between">
                  <AppText variant="label-md" color={colors.text.secondary}>
                    2  {t("matches.geo.delegation").toUpperCase()}
                  </AppText>
                  <AppText variant="label-sm" color={colors.secondary.dark}>
                    {t("matches.geo.optional")}
                  </AppText>
                </View>
                <View className="flex-row flex-wrap gap-2">
                  {[{ code: null, label: t("matches.geo.allDelegations") }, ...delegations.map((delegation) => ({
                    code: delegation.code,
                    label: localizedField(delegation.name_fr, delegation.name_ar, language),
                  }))].map((delegation) => {
                    const active = selection.delegationId === delegation.code;
                    return (
                      <Pressable
                        key={delegation.code ?? "all"}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => onChange({ ...selection, delegationId: delegation.code })}
                        className={`flex-row items-center gap-1 rounded-full px-3 py-2 ${active ? "bg-background-accent" : "bg-background"}`}
                      >
                        {active && <Ionicons name="checkmark" size={14} color={colors.secondary.dark} />}
                        <AppText variant="label-md" color={active ? colors.secondary.dark : colors.text.primary}>
                          {delegation.label}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>

          <View className="px-5 pt-2">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !resultsReady }}
              disabled={!resultsReady}
              onPress={onApply}
              className="flex-row items-center justify-center gap-2 rounded-full bg-primary px-4 py-4"
              style={{ opacity: resultsReady ? 1 : 0.6 }}
            >
              <AppText variant="label-lg" color={colors.text.inverse}>
                {resultsReady ? t("matches.geo.show", { count }) : "…"}
              </AppText>
              <Ionicons name="arrow-forward" size={18} color={colors.text.inverse} />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
