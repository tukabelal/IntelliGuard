import client from "./client";

export async function detectFace(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await client.post("/detect", formData);
  return data;
}
