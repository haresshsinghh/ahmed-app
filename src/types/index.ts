export interface Shop {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  shop_id: string | null;
  email: string;
  password_hash: string;
  name: string;
  role: 'super_admin' | 'shop_admin';
  phone: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  shop_id: string;
  name: string;
  mobile: string;
  email: string;
  total_repairs: number;
  total_spent: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface RepairTransaction {
  id: string;
  shop_id: string;
  customer_id: string;
  invoice_number: string;
  mobile_brand: string;
  mobile_model: string;
  repair_description: string;
  repair_charges: number;
  discount: number;
  final_amount: number;
  points_earned: number;
  payment_mode: string;
  payment_status: string;
  transaction_date: string;
  created_at: string;
}

export interface LoyaltyWallet {
  id: string;
  shop_id: string;
  customer_id: string;
  total_earned_points: number;
  scratch_bonus_points: number;
  redeemed_points: number;
  adjusted_points: number;
  available_points: number;
  created_at: string;
  updated_at: string;
}

export interface LoyaltyPointTransaction {
  id: string;
  shop_id: string;
  customer_id: string;
  wallet_id: string;
  transaction_type: 'earned' | 'adjusted' | 'redeemed' | 'scratch_bonus' | 'refund';
  points: number;
  reference_id: string;
  reference_type: string;
  notes: string;
  created_at: string;
  created_by: string;
}

export interface PointsConfiguration {
  id: string;
  shop_id: string;
  points_per_rupee: number;
  min_amount_for_points: number;
  rounding_rule: string;
  is_enabled: number;
  created_at: string;
  updated_at: string;
}

export interface ScratchCardReward {
  id: string;
  shop_id: string;
  name: string;
  description: string;
  reward_type: string;
  reward_value: string;
  probability: number;
  is_active: number;
  created_at: string;
}

export interface ScratchCard {
  id: string;
  shop_id: string;
  customer_id: string;
  transaction_id: string;
  unique_code: string;
  reward_type: string;
  reward_value: string;
  is_scratched: number;
  scratched_at: string | null;
  is_expired: number;
  created_at: string;
  expires_at: string;
}

export interface Gift {
  id: string;
  shop_id: string;
  name: string;
  description: string;
  image_url: string;
  required_points: number;
  stock_quantity: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface GiftRedemption {
  id: string;
  shop_id: string;
  customer_id: string;
  gift_id: string;
  points_deducted: number;
  status: 'pending' | 'approved' | 'rejected' | 'delivered' | 'cancelled';
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppLog {
  id: string;
  shop_id: string;
  transaction_id: string | null;
  customer_id: string | null;
  message_type: string;
  recipient: string;
  message_content: string;
  status: string;
  error_message: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  shop_id: string;
  admin_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_values: string | null;
  new_values: string | null;
  ip_address: string;
  created_at: string;
}

export interface DashboardStats {
  totalCustomers: number;
  totalRepairs: number;
  totalRevenue: number;
  totalPointsDistributed: number;
  totalScratchCards: number;
  totalGiftsRedeemed: number;
  pendingRedemptions: number;
}

export interface TransactionWithDetails extends RepairTransaction {
  customer_name: string;
  customer_mobile: string;
}

export interface WalletSummary {
  total_earned: number;
  scratch_bonus: number;
  redeemed: number;
  adjusted: number;
  available: number;
}
