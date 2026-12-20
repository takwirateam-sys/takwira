import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getPushNotificationsEnabled,
  setPushNotificationsEnabled,
} from "@/features/notifications/services/notification-preferences.service";

export const pushPreferenceKeys = {
  detail: (userId: string) => ["notification-preferences", "push", userId] as const,
};

export function usePushNotificationPreference(userId?: string) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: pushPreferenceKeys.detail(userId ?? "anonymous"),
    queryFn: () => getPushNotificationsEnabled(userId!),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });

  const mutation = useMutation({
    mutationFn: (enabled: boolean) =>
      setPushNotificationsEnabled(userId!, enabled),
    onSuccess: async (_data, enabled) => {
      queryClient.setQueryData(
        pushPreferenceKeys.detail(userId!),
        enabled,
      );
    },
  });

  return {
    enabled: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    isPending: mutation.isPending,
    setEnabled: mutation.mutateAsync,
  };
}
