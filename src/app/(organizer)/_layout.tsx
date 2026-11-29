import { Stack } from "expo-router";

export default function OrganizerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="home" />
      <Stack.Screen name="matches/[id]" />
      <Stack.Screen name="matches/[id]/scanner" />
    </Stack>
  );
}
