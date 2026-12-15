import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "../api/queryKeys";
import {
  addSuspectMedia,
  createSuspect,
  deleteSuspect,
  getSuspect,
  listSuspects,
  updateSuspect,
} from "../api/suspects";

// The suspect table. Every screen that shows suspects reads this one entry.
export function useSuspects() {
  return useQuery({
    queryKey: queryKeys.suspects,
    queryFn: listSuspects,
  });
}

// One suspect, with its media. The detail dialog passes the id it opened.
export function useSuspect(id) {
  return useQuery({
    queryKey: queryKeys.suspect(id),
    queryFn: () => getSuspect(id),
    enabled: id !== null && id !== undefined,
  });
}

// Create, edit and delete. Each one invalidates the suspect key, which is what
// refreshes the table; nothing has to call a reload function afterwards.
export function useCreateSuspect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => createSuspect(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.suspects }),
  });
}

export function useUpdateSuspect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateSuspect(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.suspects }),
  });
}

export function useDeleteSuspect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteSuspect(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.suspects }),
  });
}

// Extra photos and video on a suspect that already exists.
export function useAddSuspectMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }) => addSuspectMedia(id, formData),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.suspects }),
  });
}
