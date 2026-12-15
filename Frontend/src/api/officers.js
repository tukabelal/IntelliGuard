import client from "./client";

export async function listOfficers() {
  const { data } = await client.get("/officers");
  return data;
}

export async function createOfficer(payload) {
  const { data } = await client.post("/officers", payload);
  return data;
}

export async function updateOfficer(id, payload) {
  const { data } = await client.put(`/officers/${id}`, payload);
  return data;
}

export async function deleteOfficer(id) {
  const { data } = await client.delete(`/officers/${id}`);
  return data;
}
