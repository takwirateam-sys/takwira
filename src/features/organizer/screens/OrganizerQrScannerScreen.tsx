import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";

import { AppScreen, AppText, Button } from "@/components/ui";
import { useValidatePlayerQr } from "@/features/organizer/hooks/useValidatePlayerQr";
import { colors } from "@/theme";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function OrganizerQrScannerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const matchId = typeof id === "string" ? id : "";
  const { user } = useAuth();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [invalidQr, setInvalidQr] = useState(false);

  const validation = useValidatePlayerQr(matchId);

  const handleScan = async ({ data }: { data: string }) => {
    if (scanned || validation.isPending) return;

    setScanned(true);
    setInvalidQr(false);

    const playerId = data.trim();

    if (!UUID_REGEX.test(playerId) || !matchId) {
      setInvalidQr(true);
      return;
    }

    try {
      await validation.mutateAsync(playerId);
    } catch {
      // L'erreur est affichée dans le résultat ci-dessous.
    }
  };

  const handleReset = () => {
    validation.reset();
    setInvalidQr(false);
    setScanned(false);
  };

  const result = validation.data;
  const hasResult = Boolean(result) || invalidQr || validation.isError;

  return (
    <AppScreen edges={[]} backgroundColor={colors.background.DEFAULT}>
      <View className="flex-1 gap-5 px-5 pt-5 pb-8">
        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={() => router.back()}
            className="h-11 w-11 items-center justify-center rounded-full bg-background-surface"
          >
            <Ionicons name="arrow-back" size={22} color={colors.text.primary} />
          </Pressable>

          <View className="flex-1">
            <AppText variant="headline-md" color={colors.text.primary}>
              {t("organizer.scanner.title")}
            </AppText>
            <AppText variant="body-sm" color={colors.text.secondary}>
              {t("organizer.scanner.description")}
            </AppText>
          </View>
        </View>

        {!permission ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary.DEFAULT} />
          </View>
        ) : !permission.granted ? (
          <View className="flex-1 items-center justify-center gap-4">
            <Ionicons
              name="camera-outline"
              size={56}
              color={colors.primary.DEFAULT}
            />
            <AppText
              variant="body-md"
              color={colors.text.secondary}
              style={{ textAlign: "center" }}
            >
              {t("organizer.scanner.permission")}
            </AppText>
            <Button fullWidth onPress={() => void requestPermission()}>
              {t("organizer.scanner.allowCamera")}
            </Button>
          </View>
        ) : (
          <>
            <View className="flex-1 overflow-hidden rounded-3xl bg-black">
              <CameraView
                style={{ flex: 1 }}
                facing="back"
                barcodeScannerSettings={{
                  barcodeTypes: ["qr"],
                }}
                onBarcodeScanned={scanned ? undefined : handleScan}
              />

              {!scanned && (
                <View
                  pointerEvents="none"
                  className="absolute inset-0 items-center justify-center"
                >
                  <View className="h-64 w-64 rounded-3xl border-2 border-white" />
                  <AppText
                    color={colors.text.inverse}
                    variant="label-md"
                    style={{ marginTop: 24 }}
                  >
                    {t("organizer.scanner.alignQr")}
                  </AppText>
                </View>
              )}

              {validation.isPending && (
                <View className="absolute inset-0 items-center justify-center bg-black/70">
                  <ActivityIndicator size="large" color={colors.text.inverse} />
                  <AppText color={colors.text.inverse}>
                    {t("organizer.scanner.checking")}
                  </AppText>
                </View>
              )}
            </View>

            {hasResult && (
              <View
                className={`gap-4 rounded-2xl p-5 ${
                  result?.isValid
                    ? "bg-green-50"
                    : validation.isError
                      ? "bg-orange-50"
                      : "bg-red-50"
                }`}
              >
                <View className="flex-row items-center gap-3">
                  <Ionicons
                    name={
                      result?.isValid
                        ? "checkmark-circle"
                        : validation.isError
                          ? "alert-circle"
                          : "close-circle"
                    }
                    size={36}
                    color={
                      result?.isValid
                        ? "#15803D"
                        : validation.isError
                          ? "#C2410C"
                          : "#DC2626"
                    }
                  />

                  <View className="flex-1 gap-1">
                    <AppText
                      variant="headline-sm"
                      color={
                        result?.isValid
                          ? "#15803D"
                          : validation.isError
                            ? "#C2410C"
                            : "#DC2626"
                      }
                    >
                      {result?.isValid
                        ? t("organizer.scanner.valid")
                        : validation.isError
                          ? t("organizer.scanner.error")
                          : t("organizer.scanner.invalid")}
                    </AppText>

                    {result?.isValid && result.playerName && (
                      <AppText color={colors.text.primary}>
                        {result.playerName}
                      </AppText>
                    )}

                    {invalidQr && (
                      <AppText color="#991B1B">
                        {t("organizer.scanner.invalidQr")}
                      </AppText>
                    )}

                    {result && !result.isValid && (
                      <AppText color="#991B1B">
                        {t("organizer.scanner.notRegistered")}
                      </AppText>
                    )}
                  </View>
                </View>

                <Button
                  fullWidth
                  size="md"
                  variant={result?.isValid ? "primary" : "error"}
                  onPress={handleReset}
                >
                  {t("organizer.scanner.scanAgain")}
                </Button>
              </View>
            )}
          </>
        )}
      </View>
    </AppScreen>
  );
}
