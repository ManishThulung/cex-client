import { api } from "./config";

export async function getSpots() {
  const { data } = await api.get("/api/v1/markets/spots");
  return data;
}
