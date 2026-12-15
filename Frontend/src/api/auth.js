import client from "./client";

export async function login(governmentOfficerId, password) {
  const { data } = await client.post("/auth/login", {
    government_officer_id: governmentOfficerId,
    password,
  });
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await client.get("/auth/me");
  return data;
}

export async function changePassword(oldPassword, newPassword) {
  const { data } = await client.post("/auth/change-password", {
    old_password: oldPassword,
    new_password: newPassword,
  });
  return data;
}

export async function deleteAccount() {
  const { data } = await client.delete("/auth/delete-account");
  return data;
}
