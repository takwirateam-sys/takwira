import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    View,
} from "react-native";

import { AppText } from "@/components/ui";
import type { MatchSide } from "@/features/organizer/services/organizer-match-live.service";
import type {
    OrganizerMatchDetails,
    OrganizerMatchPlayer,
} from "@/features/organizer/types/organizer-match-details.types";
import { colors } from "@/theme";

interface Props {
  match: OrganizerMatchDetails;
  onPause: () => Promise<void>;
  onResume: () => Promise<void>;
  onAddGoal: (params: {
    playerId: string;
    side: MatchSide;
    minute: number;
  }) => Promise<unknown>;
  onDeleteGoal: (goalId: string) => Promise<void>;
  onFinish: () => Promise<void>;
  isBusy?: boolean;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

export default function OrganizerMatchLive({
  match,
  onPause,
  onResume,
  onAddGoal,
  onDeleteGoal,
  onFinish,
  isBusy = false,
}: Props) {
  const [elapsedSeconds, setElapsedSeconds] = useState(
    match.elapsedSeconds ?? 0,
  );
  const [selectedSide, setSelectedSide] = useState<MatchSide | null>(null);
  const [selectedPlayer, setSelectedPlayer] =
    useState<OrganizerMatchPlayer | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isStarted = Boolean(match.startedAt);
  const isFinished = Boolean(match.finishedAt);
  const isPaused = Boolean(match.pausedAt);

  useEffect(() => {
    if (!match.startedAt) return;

    const updateTimer = () => {
      const baseSeconds = match.elapsedSeconds ?? 0;

      if (match.finishedAt || isPaused) {
        setElapsedSeconds(baseSeconds);
        return;
      }

      const segmentStart = match.resumedAt ?? match.startedAt;

      const additionalSeconds = Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(segmentStart as string).getTime()) / 1000,
        ),
      );

      setElapsedSeconds(baseSeconds + additionalSeconds);
    };

    updateTimer();

    if (match.finishedAt || isPaused) return;

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [
    match.startedAt,
    match.finishedAt,
    match.resumedAt,
    match.elapsedSeconds,
    isPaused,
  ]);

  const currentMinute = Math.floor(elapsedSeconds / 60);

  const openGoalModal = (side: MatchSide) => {
    setSelectedSide(side);
    setSelectedPlayer(null);
    setModalVisible(true);
  };

  const confirmGoal = async () => {
    if (!selectedPlayer || !selectedSide) return;

    try {
      setSubmitting(true);

      await onAddGoal({
        playerId: selectedPlayer.id,
        side: selectedSide,
        minute: currentMinute,
      });

      setModalVisible(false);
      setSelectedPlayer(null);
      setSelectedSide(null);
    } catch (error) {
      Alert.alert(
        "Erreur",
        error instanceof Error
          ? error.message
          : "Impossible d'enregistrer ce but.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = (goalId: string) => {
    Alert.alert(
      "Supprimer ce but ?",
      "Le score et les statistiques du joueur seront corrigés.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await onDeleteGoal(goalId);
            } catch (error) {
              Alert.alert(
                "Erreur",
                error instanceof Error
                  ? error.message
                  : "Impossible de supprimer ce but.",
              );
            }
          },
        },
      ],
    );
  };

  const confirmFinish = () => {
    Alert.alert(
      "Terminer le match ?",
      "Le score sera définitif et les statistiques des joueurs seront actualisées.",
      [
        { text: "Continuer le match", style: "cancel" },
        {
          text: "Terminer",
          onPress: async () => {
            try {
              await onFinish();
            } catch (error) {
              Alert.alert(
                "Erreur",
                error instanceof Error
                  ? error.message
                  : "Impossible de terminer le match.",
              );
            }
          },
        },
      ],
    );
  };

  const handleTogglePause = async () => {
    try {
      if (isPaused) {
        await onResume();
      } else {
        await onPause();
      }
    } catch (error) {
      Alert.alert(
        "Erreur",
        error instanceof Error
          ? error.message
          : "Impossible de modifier l'état du match.",
      );
    }
  };

  return (
    <View className="gap-5">
      <View className="rounded-3xl bg-[#101D2C] p-5">
        <View className="flex-row items-center justify-between">
          <AppText variant="label-md" color="#FFFFFF">
            {isFinished
              ? "MATCH TERMINÉ"
              : isPaused
                ? "EN PAUSE"
                : isStarted
                  ? "EN COURS"
                  : "AVANT MATCH"}
          </AppText>

          {isStarted && !isFinished && !isPaused ? (
            <View className="rounded-full bg-[#1D493B] px-3 py-1">
              <AppText variant="body-sm" color="#7DE0A8">
                LIVE
              </AppText>
            </View>
          ) : null}
        </View>

        <View className="mt-6 flex-row items-center justify-center gap-8">
          <View className="flex-1 items-center">
            <AppText variant="body-sm" color="#B5C2CF">
              CÔTÉ A
            </AppText>
            <AppText variant="display-lg" color="#FFFFFF">
              {match.scoreA}
            </AppText>
          </View>

          <AppText variant="headline-lg" color="#8D9AA8">
            -
          </AppText>

          <View className="flex-1 items-center">
            <AppText variant="body-sm" color="#B5C2CF">
              CÔTÉ B
            </AppText>
            <AppText variant="display-lg" color="#FFFFFF">
              {match.scoreB}
            </AppText>
          </View>
        </View>

        <View className="mt-5 items-center">
          <AppText variant="headline-md" color="#7DE0A8">
            {formatTime(elapsedSeconds)}
          </AppText>
          <AppText variant="body-sm" color="#B5C2CF">
            {isFinished
              ? "Durée du match"
              : isPaused
                ? "Chronomètre en pause"
                : "Temps écoulé"}
          </AppText>
        </View>

        {isStarted && !isFinished ? (
          <>
            <View className="mt-6 flex-row gap-3">
              <Pressable
                disabled={isBusy || isPaused}
                onPress={() => openGoalModal("a")}
                className="flex-1 items-center rounded-xl bg-[#24A36B] p-4"
                style={{ opacity: isBusy || isPaused ? 0.5 : 1 }}
              >
                <AppText variant="headline-sm" color="#FFFFFF">
                  + But A
                </AppText>
              </Pressable>

              <Pressable
                disabled={isBusy || isPaused}
                onPress={() => openGoalModal("b")}
                className="flex-1 items-center rounded-xl bg-[#24A36B] p-4"
                style={{ opacity: isBusy || isPaused ? 0.5 : 1 }}
              >
                <AppText variant="headline-sm" color="#FFFFFF">
                  + But B
                </AppText>
              </Pressable>
            </View>

            <Pressable
              disabled={isBusy}
              onPress={() => void handleTogglePause()}
              className="mt-4 items-center rounded-xl bg-[#D99B35] p-4"
              style={{ opacity: isBusy ? 0.5 : 1 }}
            >
              <AppText variant="label-md" color="#FFFFFF">
                {isPaused ? "Reprendre le match" : "Mettre en pause"}
              </AppText>
            </Pressable>

            <Pressable
              disabled={isBusy}
              onPress={confirmFinish}
              className="mt-4 items-center rounded-xl border border-[#526171] p-4"
            >
              <AppText variant="label-md" color="#FFFFFF">
                Terminer le match
              </AppText>
            </Pressable>
          </>
        ) : null}
      </View>

      <View className="gap-3">
        <AppText variant="headline-sm" color={colors.text.primary}>
          Historique des buts
        </AppText>

        {match.goals.length === 0 ? (
          <View className="items-center rounded-2xl bg-background-surface p-6">
            <AppText color={colors.text.secondary}>
              Aucun but enregistré pour le moment.
            </AppText>
          </View>
        ) : (
          match.goals.map((goal) => (
            <View
              key={goal.id}
              className="flex-row items-center justify-between rounded-2xl bg-background-surface p-4"
            >
              <View className="flex-1 gap-1">
                <AppText variant="label-md" color={colors.text.primary}>
                  {goal.playerName}
                </AppText>
                <AppText variant="body-sm" color={colors.text.secondary}>
                  Côté {goal.side.toUpperCase()} · {goal.minute}&apos;
                </AppText>
              </View>

              {!isFinished ? (
                <Pressable
                  disabled={isBusy}
                  onPress={() => confirmDelete(goal.id)}
                  className="rounded-lg px-3 py-2"
                >
                  <AppText color="#DC5555">Supprimer</AppText>
                </Pressable>
              ) : null}
            </View>
          ))
        )}
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="max-h-[80%] rounded-t-3xl bg-background-surface p-5">
            <View className="mb-5 h-1 w-12 self-center rounded-full bg-border" />

            <AppText variant="headline-md" color={colors.text.primary}>
              Sélectionner le buteur
            </AppText>

            <AppText variant="body-sm" color={colors.text.secondary}>
              Côté {selectedSide?.toUpperCase()} · {currentMinute}&apos;
            </AppText>

            <ScrollView className="mt-4">
              {match.players.map((player) => {
                const selected = selectedPlayer?.id === player.id;

                return (
                  <Pressable
                    key={player.id}
                    onPress={() => setSelectedPlayer(player)}
                    className={`mb-2 flex-row items-center rounded-xl border p-4 ${
                      selected
                        ? "border-primary bg-background-accent"
                        : "border-border"
                    }`}
                  >
                    <View className="flex-1">
                      <AppText variant="label-md" color={colors.text.primary}>
                        {player.fullName}
                      </AppText>
                    </View>

                    <AppText
                      color={selected ? colors.primary.DEFAULT : "#8D9AA8"}
                    >
                      {selected ? "✓" : "○"}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              disabled={!selectedPlayer || submitting || isBusy || isPaused}
              onPress={() => void confirmGoal()}
              className="mt-4 items-center rounded-xl bg-[#24A36B] p-4"
              style={{
                opacity:
                  !selectedPlayer || submitting || isBusy || isPaused ? 0.5 : 1,
              }}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <AppText variant="label-md" color="#FFFFFF">
                  Confirmer le but
                </AppText>
              )}
            </Pressable>

            <Pressable
              onPress={() => setModalVisible(false)}
              className="mt-3 items-center p-3"
            >
              <AppText color={colors.text.secondary}>Annuler</AppText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
