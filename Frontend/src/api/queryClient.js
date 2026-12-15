import { QueryClient } from "@tanstack/react-query";

// One cache for the whole app.
//
// Screens read through useQuery and write through useMutation, so a saved or
// deleted record invalidates its key and every table built from that key
// refetches. No screen keeps its own copy of the data.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // One retry covers a dropped request without turning a 401 or a 403 into
      // three of them.
      retry: 1,
    },
    mutations: {
      // A write that fails should say so, not retry behind the user's back.
      retry: 0,
    },
  },
});
