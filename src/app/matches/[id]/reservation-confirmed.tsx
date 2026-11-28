import { useLocalSearchParams } from "expo-router";

import ReservationConfirmationScreen from "@/features/reservations/screens/ReservationConfirmationScreen";

export default function ReservationConfirmedRoute() {
  const { id, showBackButton } = useLocalSearchParams<{
    id: string;
    showBackButton?: string;
  }>();

  return (
    <ReservationConfirmationScreen
      matchId={id}
      showBackButton={showBackButton === "true"}
    />
  );
}
