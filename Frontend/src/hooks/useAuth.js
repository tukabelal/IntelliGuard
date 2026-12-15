import { useMutation, useQueryClient } from "@tanstack/react-query";

import { changePassword, deleteAccount, login } from "../api/auth";

// Signing in and out: both start a new session, so both drop the cache rather
// than leaving one officer's records behind for the next one.
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ governmentOfficerId, password }) =>
      login(governmentOfficerId, password),
    onSuccess: () => queryClient.clear(),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: ({ oldPassword, newPassword }) =>
      changePassword(oldPassword, newPassword),
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteAccount(),
    onSuccess: () => queryClient.clear(),
  });
}
