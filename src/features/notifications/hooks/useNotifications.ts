import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyNotifications,
  getMyUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/features/notifications/services/notifications.service";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: () => [...notificationKeys.all, "list"] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};

export function useNotifications() {
  const queryClient = useQueryClient();
  const listQuery = useQuery({
    queryKey: notificationKeys.list(),
    queryFn: getMyNotifications,
    staleTime: 30_000,
  });
  const unreadQuery = useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: getMyUnreadNotificationCount,
    staleTime: 15_000,
  });

  const markRead = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: notificationKeys.list() }),
        queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() }),
      ]);
    },
  });

  const markAllRead = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: notificationKeys.list() }),
        queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() }),
      ]);
    },
  });

  return {
    notifications: listQuery.data ?? [],
    unreadCount: unreadQuery.data ?? 0,
    isLoading: listQuery.isLoading || unreadQuery.isLoading,
    isRefreshing: listQuery.isRefetching || unreadQuery.isRefetching,
    isError: listQuery.isError || unreadQuery.isError,
    refetch: async () => {
      await Promise.all([listQuery.refetch(), unreadQuery.refetch()]);
    },
    markAsRead: markRead.mutateAsync,
    markAllAsRead: markAllRead.mutateAsync,
    isMarkingRead: markRead.isPending || markAllRead.isPending,
  };
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: getMyUnreadNotificationCount,
    staleTime: 15_000,
  });
}
