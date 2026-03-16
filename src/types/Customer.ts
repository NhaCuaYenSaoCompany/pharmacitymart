import { BaseEntity } from "~/types/BaseEntity";

export interface Customer extends BaseEntity {
  email: string;
  password: string;
  referralCode: string | null;
  referralQualifiedCount: number;
  referralRewardPoints: number;
  referralRewardTotal: number;
  referralRewardRedeemedPoints: number;
  referredById: number | null;
  referredBy: Customer | null;
  referrals: Customer[];
}
