import { useLocalSearchParams } from "expo-router";

import ReservationConfirmationScreen from "@/features/reservations/screens/ReservationConfirmationScreen";

export default function ReservationConfirmedRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <ReservationConfirmationScreen matchId={id} />;
}
