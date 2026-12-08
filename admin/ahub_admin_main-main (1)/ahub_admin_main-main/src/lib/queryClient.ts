import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Always refetch when a component mounts to ensure fresh data after login
      refetchOnMount: true,
      // Don't refetch on window focus - prevents aggressive re-fetching
      refetchOnWindowFocus: false,
      // Reconnect should refetch to handle internet reconnection scenarios
      refetchOnReconnect: true,
      // Data is considered fresh for 5 minutes
      staleTime: 5 * 60 * 1000,
      // Retry once on failure before showing error
      retry: 1,
      // Retry after 2 seconds
      retryDelay: 2000,
    },
  },
});
