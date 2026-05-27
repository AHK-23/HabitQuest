import api from "./axios";
import type {
  ClaimCouponResponse,
  CreatePartnershipRequest,
  Partner,
  PartnerOffer,
  PartnershipRequest,
  UserCoupon,
} from "@/types/partner";

export async function getPartners(): Promise<Partner[]> {
  const response = await api.get<Partner[]>("/partners");
  return response.data;
}

export async function getPartnerOffers(): Promise<PartnerOffer[]> {
  const response = await api.get<PartnerOffer[]>("/partner-offers");
  return response.data;
}

export async function getPartnerOffer(offerId: number): Promise<PartnerOffer> {
  const response = await api.get<PartnerOffer>(`/partner-offers/${offerId}`);
  return response.data;
}

export async function claimPartnerOffer(
  offerId: number
): Promise<ClaimCouponResponse> {
  const response = await api.post<ClaimCouponResponse>(
    `/partner-offers/${offerId}/claim`
  );

  return response.data;
}

export async function getMyCoupons(): Promise<UserCoupon[]> {
  const response = await api.get<UserCoupon[]>("/user-coupons");
  return response.data;
}


export type PartnershipRequestPayload = {
  company_name: string;
  contact_name: string;
  email: string;
  phone?: string | null;
  website_url?: string | null;
  partner_type: "gym" | "course" | "company" | "other";
  message: string;
};

export type PartnershipRequestResponse = {
  message: string;
  request_id: number;
};

export async function submitPartnershipRequest(
  data: PartnershipRequestPayload
): Promise<PartnershipRequestResponse> {
  const response = await api.post<PartnershipRequestResponse>(
    "/partnership-requests",
    data
  );

  return response.data;
}