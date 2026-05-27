import api from "./axios";
import type { BillboardImage } from "@/types";

export async function getActiveBillboards(): Promise<BillboardImage[]> {
  const response = await api.get<BillboardImage[]>("/billboard-images/active");
  return response.data;
}