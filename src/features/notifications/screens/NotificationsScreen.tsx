import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  View,
} from "react-native";

import { AppScreen, AppText, Button } from "@/components/ui";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import type {
  NotificationItem,
  NotificationSectionKey,
  NotificationType,
} from "@/features/notifications/types/notification.types";
import { colors, spacing } from "@/theme";

const sectionOrder: NotificationSectionKey[] = [
  "today",
  "yesterday",
  "thisWeek",
  "older",
];

function getSectionKey(dateValue: string): NotificationSectionKey {
  const date = new Date(dateValue);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const days = Math.floor(
    (startToday.getTime() - startDate.getTime()) / 86400000,
  );
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return "thisWeek";
  return "older";
}

function formatRelativeDate(
  dateValue: string,
  t: ReturnType<typeof useTranslation>["t"],
) {
  const date = new Date(dateValue);
  const diff = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60)
    return t("notifications.time.minutes", { count: Math.max(1, minutes) });
  const hours = Math.floor(minutes / 60);
  if (hours < 24 && getSectionKey(dateValue) === "today") {
    return t("notifications.time.hours", { count: hours });
  }
  const time = date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (getSectionKey(dateValue) === "yesterday")
    return t("notifications.time.yesterdayAt", { time });
  if (getSectionKey(dateValue) === "today") return time;
  return (
    date.toLocaleDateString(undefined, { day: "numeric", month: "short" }) +
    ", " +
    time
  );
}

const notificationIcons: Record<
  NotificationType,
  keyof typeof Ionicons.glyphMap
> = {
  waitlist_promoted: "arrow-up-circle-outline",
  match_cancelled: "calendar-clear-outline",
  match_postponed: "time-outline",
  match_reminder: "alarm-outline",
  match_updated: "calendar-outline",
  attendance_present: "checkmark-circle-outline",
  attendance_absent: "person-remove-outline",
  reliability_unlocked: "ribbon-outline",
  reliability_updated: "trending-up-outline",
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    notifications,
    unreadCount,
    isLoading,
    isRefreshing,
    isError,
    refetch,
    markAsRead,
    markAllAsRead,
    isMarkingRead,
  } = useNotifications();

  const sections = useMemo<
    { key: NotificationSectionKey; data: NotificationItem[] }[]
  >(() => {
    const grouped = new Map<NotificationSectionKey, NotificationItem[]>();
    for (const key of sectionOrder) grouped.set(key, []);
    for (const item of notifications)
      grouped.get(getSectionKey(item.created_at))?.push(item);
    return sectionOrder
      .map((key) => ({ key, data: grouped.get(key) ?? [] }))
      .filter((section) => section.data.length > 0);
  }, [notifications]);

  const openNotification = async (item: NotificationItem) => {
    if (!item.is_read) await markAsRead(item.id);
    const matchId = item.data?.match_id;
    if (item.data?.type === "match" && typeof matchId === "string") {
      router.push({ pathname: "/matches/[id]", params: { id: matchId } });
    } else {
      router.push("/(tabs)/profile");
    }
  };

  return (
    <AppScreen
      backgroundColor={colors.background.DEFAULT}
      headerBackgroundColor={colors.background.surface}
      edges={["bottom"]}
    >
      <StatusBar style="dark" />
      <View
        className="relative flex-row items-center justify-between border-b px-3"
        style={{
          height: 58,
          backgroundColor: colors.background.surface,
          borderBottomColor: colors.border,
        }}
      >
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
        >
          <Ionicons name="arrow-back" size={23} color={colors.text.primary} />
        </Pressable>

        <View
          pointerEvents="none"
          className="absolute inset-x-0 flex-row items-center justify-center gap-2"
        >
          <AppText variant="headline-sm">{t("notifications.title")}</AppText>
          {unreadCount > 0 ? (
            <View
              className="rounded-full px-2 py-1"
              style={{ backgroundColor: colors.background.accent }}
            >
              <AppText variant="label-sm" color={colors.primary.DEFAULT}>
                {t("notifications.unread", { count: unreadCount })}
              </AppText>
            </View>
          ) : null}
        </View>

        <Pressable
          disabled={unreadCount === 0 || isMarkingRead}
          onPress={() => void markAllAsRead()}
          className="min-h-10 w-[104px] items-end justify-center px-1"
          accessibilityRole="button"
          accessibilityState={{
            disabled: unreadCount === 0 || isMarkingRead,
          }}
        >
          <AppText
            variant="label-sm"
            color={
              unreadCount === 0 ? colors.text.secondary : colors.primary.DEFAULT
            }
            align="right"
          >
            {t("notifications.markAllRead")}
          </AppText>
        </Pressable>
      </View>

      {isLoading ? (
        <View className="flex-1 px-4 pt-5">
          {[0, 1, 2].map((group) => (
            <View key={group} className="mb-5 gap-3">
              <View
                className="h-3 w-24 rounded"
                style={{ backgroundColor: colors.background.subtle }}
              />
              {[0, 1, 2].slice(0, group === 0 ? 3 : 2).map((item) => (
                <View
                  key={item}
                  className="h-24 flex-row items-center gap-3 rounded-xl border px-3"
                  style={{
                    backgroundColor: colors.background.surface,
                    borderColor: colors.border,
                  }}
                >
                  <View
                    className="h-10 w-10 rounded-full"
                    style={{ backgroundColor: colors.background.subtle }}
                  />
                  <View className="flex-1 gap-2">
                    <View
                      className="h-3 w-2/5 rounded"
                      style={{ backgroundColor: colors.background.subtle }}
                    />
                    <View
                      className="h-3 w-full rounded"
                      style={{ backgroundColor: colors.background.subtle }}
                    />
                    <View
                      className="h-3 w-3/5 rounded"
                      style={{ backgroundColor: colors.background.subtle }}
                    />
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : isError ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: spacing.s6,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void refetch()}
              tintColor={colors.primary.DEFAULT}
              colors={[colors.primary.DEFAULT]}
            />
          }
        >
          <View className="items-center gap-3">
            <AppText color={colors.text.secondary} align="center">
              {t("notifications.loadError")}
            </AppText>
            <Button onPress={() => void refetch()} size="sm">
              {t("common.actions.retry")}
            </Button>
          </View>
        </ScrollView>
      ) : notifications.length === 0 ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: spacing.s8,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void refetch()}
              tintColor={colors.primary.DEFAULT}
              colors={[colors.primary.DEFAULT]}
            />
          }
        >
          <View
            className="mb-5 h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.background.surface }}
          >
            <Ionicons
              name="notifications-outline"
              size={30}
              color={colors.text.secondary}
            />
          </View>
          <AppText variant="headline-sm" align="center">
            {t("notifications.emptyTitle")}
          </AppText>
          <AppText
            variant="body-md"
            color={colors.text.secondary}
            align="center"
            style={{
              marginTop: spacing.s3,
              maxWidth: 300,
              alignSelf: "center",
            }}
          >
            {t("notifications.emptyDescription")}
          </AppText>
          <Button
            variant="outlined"
            onPress={() => router.push("/(tabs)/matches")}
            style={{ marginTop: spacing.s6, alignSelf: "center" }}
          >
            {t("notifications.exploreMatches")}
          </Button>
        </ScrollView>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: spacing.s4,
            paddingBottom: spacing.s10,
          }}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void refetch()}
              tintColor={colors.primary.DEFAULT}
              colors={[colors.primary.DEFAULT]}
            />
          }
          renderSectionHeader={({ section }) => (
            <AppText
              variant="label-sm"
              color={colors.text.secondary}
              style={{
                marginTop: spacing.s5,
                marginBottom: spacing.s2,
                textTransform: "uppercase",
              }}
            >
              {t(`notifications.sections.${section.key}`)}
            </AppText>
          )}
          renderItem={({ item, index, section }) => {
            const isUnread = !item.is_read;
            return (
              <Pressable
                onPress={() => void openNotification(item)}
                className="min-h-24 flex-row items-start gap-3 border-b px-3 py-3"
                style={{
                  backgroundColor: isUnread
                    ? colors.background.accent
                    : colors.background.surface,
                  borderBottomColor: colors.border,
                  borderTopLeftRadius: index === 0 ? 12 : 0,
                  borderTopRightRadius: index === 0 ? 12 : 0,
                  borderBottomLeftRadius:
                    index === section.data.length - 1 ? 12 : 0,
                  borderBottomRightRadius:
                    index === section.data.length - 1 ? 12 : 0,
                }}
                accessibilityRole="button"
              >
                <View
                  className="mt-1 h-9 w-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: colors.background.subtle }}
                >
                  <Ionicons
                    name={notificationIcons[item.type]}
                    size={19}
                    color={
                      item.type === "match_cancelled"
                        ? colors.status.error
                        : colors.primary.DEFAULT
                    }
                  />
                </View>
                <View className="flex-1 gap-1">
                  <AppText variant="label-md" color={colors.text.primary}>
                    {item.title}
                  </AppText>
                  <AppText variant="body-sm" color={colors.text.primary}>
                    {item.body}
                  </AppText>
                  <AppText variant="body-sm" color={colors.text.secondary}>
                    {formatRelativeDate(item.created_at, t)}
                  </AppText>
                </View>
                {isUnread ? (
                  <View
                    className="mt-2 h-2 w-2 rounded-full"
                    style={{ backgroundColor: colors.secondary.DEFAULT }}
                  />
                ) : null}
              </Pressable>
            );
          }}
        />
      )}
    </AppScreen>
  );
}
