import api from "./axios";

export type AdminPartnershipRequest = {
  id: number;
  company_name: string;
  contact_name: string;
  email: string;
  phone?: string | null;
  website_url?: string | null;
  partner_type: "gym" | "course" | "company" | "other";
  message: string;
  status: "pending" | "contacted" | "approved" | "rejected";
  reviewed_by?: number | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
  admin_note?: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminPartner = {
  id: number;
  name: string;
  partner_type: "gym" | "course" | "company" | "other";
  email: string;
  phone?: string | null;
  website_url?: string | null;
  logo_url?: string | null;
  description?: string | null;
  status: "pending" | "active" | "suspended" | "rejected";
  created_at: string;
  updated_at: string;
};

export type AdminPartnerManagementResponse = {
  stats: {
    pending_requests: number;
    total_requests: number;
    active_partners: number;
    total_partners: number;
  };
  requests: AdminPartnershipRequest[];
  partners: AdminPartner[];
};

export async function getAdminPartnerManagement(): Promise<AdminPartnerManagementResponse> {
  const response = await api.get<AdminPartnerManagementResponse>(
    "/admin/partner-management"
  );

  return response.data;
}
export async function deleteAdminPartner(
  partnerId: number
): Promise<{ message: string; partner_id: number }> {
  const response = await api.delete(
    `/admin/partner-management/partners/${partnerId}`
  );

  return response.data;
}