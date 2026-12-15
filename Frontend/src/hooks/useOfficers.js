import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "../api/queryKeys";
import {
  createOfficer,
  deleteOfficer,
  listOfficers,
  updateOfficer,
} from "../api/officers";

// The officers and admins table.
export function useOfficers() {
  return useQuery({
    queryKey: queryKeys.officers,
    queryFn: listOfficers,
  });
}

export function useCreateOfficer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => createOfficer(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.officers }),
  });
}

export function useUpdateOfficer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => updateOfficer(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.officers }),
  });
}

export function useDeleteOfficer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteOfficer(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.officers }),
  });
}
