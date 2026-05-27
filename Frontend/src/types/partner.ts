export type PartnerStatus = "pending" | "approved" | "rejected" | "inactive";

export type OfferStatus = "active" | "inactive" | "expired";

export type CouponStatus = "available" | "claimed" | "used" | "expired";

export interface Partner {
  id: number;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  website_url?: string | null;
  contact_email?: string | null;
  status: PartnerStatus;
  created_at?: string;
  updated_at?: string;
}

export interface PartnerOffer {
  id: number;
  partner_id: number;
  title: string;
  description: string;
  image_url?: string | null;
  coin_cost?: number;
  gem_cost?: number;
  discount_value?: string | null;
  status: OfferStatus;
  start_date?: string | null;
  end_date?: string | null;
  partner?: Partner;
  created_at?: string;
  updated_at?: string;
}

export interface Coupon {
  id: number;
  partner_offer_id: number;
  code: string;
  status: CouponStatus;
  expires_at?: string | null;
  partner_offer?: PartnerOffer;
  created_at?: string;
  updated_at?: string;
}

export interface UserCoupon {
  id: number;
  user_id: number;
  coupon_id: number;
  status: CouponStatus;
  claimed_at: string;
  used_at?: string | null;
  coupon?: Coupon;
  created_at?: string;
  updated_at?: string;
}

export interface PartnershipRequest {
  id: number;
  company_name: string;
  contact_name: string;
  contact_email: string;
  message?: string | null;
  status: PartnerStatus;
  reviewed_by_user_id?: number | null;
  reviewed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePartnershipRequest {
  company_name: string;
  contact_name: string;
  contact_email: string;
  message?: string;
}

export interface ClaimCouponResponse {
  message: string;
  user_coupon: UserCoupon;
}