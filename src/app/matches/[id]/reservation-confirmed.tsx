import { useLocalSearchParams } from "expo-router";

import ReservationConfirmationScreen from "@/features/reservations/screens/ReservationConfirmationScreen";

export default function ReservationConfirmedRoute() {
  const { id, source } = useLocalSearchParams<{
    id: string;
    source?: string;
  }>();

  return (
    <ReservationConfirmationScreen
      matchId={id}
      showBackButton={source === "my-matches"}
    />
  );
}
