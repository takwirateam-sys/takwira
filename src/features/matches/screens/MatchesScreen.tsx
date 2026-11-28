import { router } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  View,
} from "react-native";

import { AppScreen, AppText, EmptyState } from "@/components/ui";
import MatchCard from "@/features/matches/components/MatchCard";
import { useMatches } from "@/features/matches/hooks/useMatches";
import { useMyMatches } from "@/features/matches/hooks/useMyMatches";
import type { Match } from "@/features/matches/types/match.types";
import { useAuth } from "@/providers/AuthProvider";
import { colors } from "@/theme";

type MatchTab = "available" | "mine";
type AvailableFilter = "all" | "today" | "tomorrow" | "week";
type MyMatchFilter = "upcoming" | "history";

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getWeekStart(date: Date) {
  const start = new Date(date);
  const day = start.getDay();

  start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
  start.setHours(0, 0, 0, 0);

  return start;
}

export default function MatchesScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const matchesQuery = useMatches();
  const myMatchesQuery = useMyMatches(user?.id);

  const [activeTab, setActiveTab] = useState<MatchTab>("available");
  const [selectedFilter, setSelectedFilter] = useState<AvailableFilter>("all");
  const [myMatchFilter, setMyMatchFilter] = useState<MyMatchFilter>("upcoming");

  const isRefreshing =
    activeTab === "available"
      ? matchesQuery.isRefetching
      : myMatchesQuery.isRefetching;

  const handleRefresh = () => {
    if (activeTab === "available") {
      void matchesQuery.refetch();
      void myMatchesQuery.refetch();
    } else {
      void myMatchesQuery.refetch();
    }
  };

  const availableMatches = matchesQuery.data ?? [];

  const upcomingMatches = myMatchesQuery.data?.upcoming ?? [];
  const historyMatches = myMatchesQuery.data?.history ?? [];
  const reservedMatchIds = useMemo(
    () => new Set(upcomingMatches.map((match) => match.id)),
    [upcomingMatches],
  );

  const filteredMatches = useMemo(() => {
    if (selectedFilter === "all") return availableMatches;

    const today = new Date();
    const todayString = getLocalDate(today);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const tomorrowString = getLocalDate(tomorrow);

    if (selectedFilter === "today") {
      return availableMatches.filter((match) => match.date === todayString);
    }

    if (selectedFilter === "tomorrow") {
      return availableMatches.filter((match) => match.date === tomorrowString);
    }

    const weekStart = getLocalDate(getWeekStart(today));

    const weekEndDate = getWeekStart(today);
    weekEndDate.setDate(weekEndDate.getDate() + 6);

    const weekEnd = getLocalDate(weekEndDate);

    return availableMatches.filter(
      (match) => match.date >= weekStart && match.date <= weekEnd,
    );
  }, [selectedFilter, availableMatches]);

  const displayedMyMatches =
    myMatchFilter === "upcoming" ? upcomingMatches : historyMatches;

  const openMatch = (match: Match) => {
    router.push({
      pathname: "/matches/[id]",
      params: { id: match.id },
    });
  };

  const openTicket = (match: Match) => {
    router.push({
      pathname: "/matches/[id]/reservation-confirmed",
      params: { id: match.id, showBackButton: "true" },
    });
  };

  const tabs: { key: MatchTab; label: string; count: number }[] = [
    {
      key: "available",
      label: t("matches.availableTab"),
      count: availableMatches.length,
    },
    {
      key: "mine",
      label: t("matches.myMatchesTab"),
      count: upcomingMatches.length + historyMatches.length,
    },
  ];

  const filters: { key: AvailableFilter; label: string }[] = [
    { key: "all", label: t("matches.filters.all") },
    { key: "today", label: t("matches.filters.today") },
    { key: "tomorrow", label: t("matches.filters.tomorrow") },
    { key: "week", label: t("matches.filters.week") },
  ];

  const myFilters: {
    key: MyMatchFilter;
    label: string;
    count: number;
  }[] = [
    {
      key: "upcoming",
      label: t("matches.myFilters.upcoming"),
      count: upcomingMatches.length,
    },
    {
      key: "history",
      label: t("matches.myFilters.history"),
      count: historyMatches.length,
    },
  ];
  const isLoading =
    activeTab === "available"
      ? matchesQuery.isLoading || myMatchesQuery.isLoading
      : myMatchesQuery.isLoading;

  const isError =
    activeTab === "available"
      ? matchesQuery.isError || myMatchesQuery.isError
      : myMatchesQuery.isError;

  const retry = () => {
    if (activeTab === "available") {
      void matchesQuery.refetch();
      void myMatchesQuery.refetch();
    } else {
      void myMatchesQuery.refetch();
    }
  };

  return (
    <AppScreen
      scrollable
      edges={[]}
      headerBackgroundColor={colors.background.surface}
      header={
        <View className="px-5 pb-3 pt-2">
          <AppText variant="headline-lg" color={colors.primary.DEFAULT}>
            {t("matches.screenTitle")}
          </AppText>
        </View>
      }
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary.DEFAULT}
          colors={[colors.primary.DEFAULT]}
        />
      }
    >
      <View className="gap-5 px-5 pb-8 pt-4">
        {/* Onglets */}
        <View className="flex-row rounded-2xl bg-[#E9EDEA] p-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;

            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl py-3 ${
                  active ? "bg-white" : "bg-transparent"
                }`}
              >
                <AppText
                  variant="label-md"
                  color={
                    active ? colors.primary.DEFAULT : colors.text.secondary
                  }
                >
                  {tab.label}
                </AppText>

                <View
                  className={`rounded-full px-2 py-0.5 ${
                    active ? "bg-background-accent" : "bg-[#DDE2DE]"
                  }`}
                >
                  <AppText
                    variant="label-sm"
                    color={
                      active ? colors.primary.DEFAULT : colors.text.secondary
                    }
                  >
                    {tab.count}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Filtres */}
        <View className="flex-row flex-wrap gap-2">
          {activeTab === "available"
            ? filters.map((filter) => {
                const active = selectedFilter === filter.key;

                return (
                  <Pressable
                    key={filter.key}
                    onPress={() => setSelectedFilter(filter.key)}
                    className={`rounded-full border px-3 py-2 ${
                      active
                        ? "border-primary bg-primary"
                        : "border-border bg-white"
                    }`}
                  >
                    <AppText
                      variant="label-sm"
                      color={active ? "#FFFFFF" : colors.text.secondary}
                    >
                      {filter.label}
                    </AppText>
                  </Pressable>
                );
              })
            : myFilters.map((filter) => {
                const active = myMatchFilter === filter.key;

                return (
                  <Pressable
                    key={filter.key}
                    onPress={() => setMyMatchFilter(filter.key)}
                    className={`flex-row items-center gap-2 rounded-full border px-3 py-2 ${
                      active
                        ? "border-primary bg-primary"
                        : "border-border bg-white"
                    }`}
                  >
                    <AppText
                      variant="label-sm"
                      color={active ? "#FFFFFF" : colors.text.secondary}
                    >
                      {filter.label}
                    </AppText>

                    <AppText
                      variant="label-sm"
                      color={active ? "#FFFFFF" : colors.text.secondary}
                    >
                      {filter.count}
                    </AppText>
                  </Pressable>
                );
              })}
        </View>

        {/* Liste des matchs */}
        <View className="gap-4">
          <View className="flex-row items-center justify-between">
            <AppText variant="label-lg" color={colors.primary.DEFAULT}>
              {activeTab === "available"
                ? t("matches.availableTitle")
                : myMatchFilter === "upcoming"
                  ? t("matches.myFilters.upcoming")
                  : t("matches.myFilters.history")}
            </AppText>

            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("matches.slotsCount", {
                count:
                  activeTab === "available"
                    ? filteredMatches.length
                    : displayedMyMatches.length,
              })}
            </AppText>
          </View>

          {isLoading ? (
            <View className="items-center py-10">
              <ActivityIndicator color={colors.primary.DEFAULT} />
            </View>
          ) : isError ? (
            <View className="items-center gap-3 py-8">
              <AppText variant="body-md" color={colors.text.secondary}>
                {t("common.errors.generic")}
              </AppText>

              <Pressable onPress={retry}>
                <AppText variant="label-md" color={colors.primary.DEFAULT}>
                  {t("common.actions.retry")}
                </AppText>
              </Pressable>
            </View>
          ) : activeTab === "available" ? (
            filteredMatches.length === 0 ? (
              <EmptyState
                title={t("matches.emptyTitle")}
                description={t("matches.emptyDescription")}
                icon="football-outline"
              />
            ) : (
              <View className="gap-4">
                {filteredMatches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    mode="available"
                    isReserved={reservedMatchIds.has(match.id)}
                    onPress={
                      reservedMatchIds.has(match.id) ? openTicket : openMatch
                    }
                  />
                ))}
              </View>
            )
          ) : displayedMyMatches.length === 0 ? (
            <EmptyState
              title={
                myMatchFilter === "upcoming"
                  ? t("matches.noUpcomingTitle")
                  : t("matches.noHistoryTitle")
              }
              description={
                myMatchFilter === "upcoming"
                  ? t("matches.noUpcomingDescription")
                  : t("matches.noHistoryDescription")
              }
              icon="football-outline"
            />
          ) : (
            <View className="gap-4">
              {displayedMyMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  mode={myMatchFilter}
                  onPress={
                    myMatchFilter === "upcoming" ? openTicket : undefined
                  }
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </AppScreen>
  );
}
