import client from "./client";

export async function listSuspects() {
  const { data } = await client.get("/suspects");
  return data;
}

export async function getSuspect(id) {
  const { data } = await client.get(`/suspects/${id}`);
  return data;
}

export async function createSuspect(payload) {
  const { data } = await client.post("/suspects", payload);
  return data;
}

export async function updateSuspect(id, payload) {
  const { data } = await client.put(`/suspects/${id}`, payload);
  return data;
}

export async function deleteSuspect(id) {
  const { data } = await client.delete(`/suspects/${id}`);
  return data;
}

export async function addSuspectMedia(id, formData) {
  const { data } = await client.post(`/suspects/${id}/media`, formData);
  return data;
}

// The API stores media under its own file name; build the URL the <img> needs.
export function mediaUrl(baseUrl, storedName) {
  if (!storedName) return "";
  if (/^https?:\/\//.test(storedName)) return storedName;
  return `${baseUrl}/uploads/${encodeURIComponent(storedName)}`;
}
