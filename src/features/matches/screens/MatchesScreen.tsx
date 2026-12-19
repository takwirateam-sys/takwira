import { Ionicons } from "@expo/vector-icons";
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
import { getDelegationsByGovernorate, TUNISIA_GOVERNORATES } from "@/constants/tunisia-regions";
import GeoFilterModal from "@/features/matches/components/GeoFilterModal";
import MatchCard from "@/features/matches/components/MatchCard";
import { useMatches } from "@/features/matches/hooks/useMatches";
import { useMyMatches } from "@/features/matches/hooks/useMyMatches";
import type { Match } from "@/features/matches/types/match.types";
import { ALL_TUNISIA, filterMatchesByLocation, type GeoFilter } from "@/features/matches/utils/geo-filter";
import { localizedField } from "@/i18n/localized-field";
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
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

  const matchesQuery = useMatches();
  const myMatchesQuery = useMyMatches(user?.id);

  const [activeTab, setActiveTab] = useState<MatchTab>("available");
  const [selectedFilter, setSelectedFilter] = useState<AvailableFilter>("all");
  const [myMatchFilter, setMyMatchFilter] = useState<MyMatchFilter>("upcoming");
  const [geoFilter, setGeoFilter] = useState<GeoFilter>(ALL_TUNISIA);
  const [draftGeoFilter, setDraftGeoFilter] = useState<GeoFilter>(ALL_TUNISIA);
  const [geoModalOpen, setGeoModalOpen] = useState(false);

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

  const upcomingMatches = myMatchesQuery.data?.upcoming ?? [];
  const historyMatches = myMatchesQuery.data?.history ?? [];
  const reservedMatchIds = useMemo(
    () => new Set(upcomingMatches.map((match) => match.id)),
    [upcomingMatches],
  );
  // Un match avec une réservation active (confirmée ou en attente)
  // appartient à « Mes matchs », jamais à « Disponible ».
  const availableMatches = useMemo(
    () => (matchesQuery.data ?? []).filter((match) => !reservedMatchIds.has(match.id)),
    [matchesQuery.data, reservedMatchIds],
  );

  const dateFilteredMatches = useMemo(() => {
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

  const filteredMatches = useMemo(
    () => filterMatchesByLocation(dateFilteredMatches, geoFilter),
    [dateFilteredMatches, geoFilter],
  );
  const draftCount = useMemo(
    () => filterMatchesByLocation(dateFilteredMatches, draftGeoFilter).length,
    [dateFilteredMatches, draftGeoFilter],
  );
  const language = i18n.resolvedLanguage || i18n.language;
  const governorate = TUNISIA_GOVERNORATES.find((item) => item.code === geoFilter.governorateId);
  const delegation = geoFilter.governorateId
    ? getDelegationsByGovernorate(geoFilter.governorateId).find((item) => item.code === geoFilter.delegationId)
    : undefined;
  const geoLabel = [governorate, delegation]
    .filter((item) => item !== undefined)
    .map((item) => localizedField(item.name_fr, item.name_ar, language))
    .join(" • ");
  const resetGeoFilter = () => {
    setGeoFilter(ALL_TUNISIA);
    setDraftGeoFilter(ALL_TUNISIA);
    setGeoModalOpen(false);
  };
  const openGeoFilter = () => {
    setDraftGeoFilter(geoFilter);
    setGeoModalOpen(true);
  };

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

        {activeTab === "available" && (
          geoFilter.governorateId ? (
            <View className="flex-row items-center gap-3 rounded-2xl bg-background-accent p-4">
              <Ionicons name="location" size={23} color={colors.primary.DEFAULT} />
              <Pressable onPress={openGeoFilter} accessibilityRole="button" className="flex-1 gap-1">
                <AppText variant="label-sm" color={colors.secondary.dark}>
                  {t("matches.geo.active")}
                </AppText>
                <AppText variant="label-lg" color={colors.primary.DEFAULT}>{geoLabel}</AppText>
                {!matchesQuery.isLoading && !matchesQuery.isError && (
                  <AppText variant="label-sm" color={colors.secondary.dark}>
                    {t("matches.geo.results", { count: filteredMatches.length })}
                  </AppText>
                )}
              </Pressable>
              <Pressable accessibilityRole="button" onPress={resetGeoFilter} className="rounded-full bg-white px-3 py-2">
                <AppText variant="label-md" color={colors.status.error}>✕ {t("matches.geo.clear")}</AppText>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={openGeoFilter}
              accessibilityRole="button"
              className="flex-row items-center gap-3 rounded-2xl border border-border bg-white p-4"
            >
              <Ionicons name="location" size={23} color={colors.primary.DEFAULT} />
              <View className="flex-1">
                <AppText variant="label-lg" color={colors.primary.DEFAULT}>
                  {t("matches.geo.allTunisia")} ▾
                </AppText>
                <AppText variant="body-sm" color={colors.text.secondary}>
                  {t("matches.geo.chooseLocation")}
                </AppText>
              </View>
              <View className="flex-row items-center gap-1 rounded-full bg-background-subtle px-3 py-2">
                <Ionicons name="options-outline" size={14} color={colors.primary.DEFAULT} />
                <AppText variant="label-sm" color={colors.primary.DEFAULT}>{t("matches.geo.all")}</AppText>
              </View>
            </Pressable>
          )
        )}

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
                    onPress={openMatch}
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
                    myMatchFilter === "upcoming"
                      ? match.reservationStatus === "waitlisted"
                        ? openMatch
                        : openTicket
                      : undefined
                  }
                />
              ))}
            </View>
          )}
        </View>
        {activeTab === "available" && geoFilter.governorateId && (
          <Pressable accessibilityRole="button" onPress={resetGeoFilter} className="items-center py-2">
            <AppText variant="label-md" color={colors.status.error}>
              ✕ {t("matches.geo.resetFilter")}
            </AppText>
          </Pressable>
        )}
      </View>
      <GeoFilterModal
        visible={geoModalOpen}
        selection={draftGeoFilter}
        count={draftCount}
        resultsReady={!matchesQuery.isLoading && !matchesQuery.isError}
        onChange={setDraftGeoFilter}
        onClose={() => setGeoModalOpen(false)}
        onApply={() => {
          setGeoFilter(draftGeoFilter);
          setGeoModalOpen(false);
        }}
      />
    </AppScreen>
  );
}
