import { useLocalSearchParams } from "expo-router";

import MatchDetailsScreen from "@/features/matches/screens/MatchDetailsScreen";

export default function MatchDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <MatchDetailsScreen matchId={id} />;
}
