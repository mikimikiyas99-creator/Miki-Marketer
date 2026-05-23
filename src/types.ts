export interface User {
  id: string;
  tg_id: string;
  username: string;
  avatar?: string;
  subscription_expiry: string | null; // ISO Date or null
  can_post: boolean;
  is_admin: boolean;
  joined_at: string;
  status: 'active' | 'banned' | 'pending_verification' | 'standard';
}

export interface Product {
  id: number;
  title: string;
  price: string;
  priceNumeric: number;
  category: string;
  condition: 'New' | 'Used';
  available: boolean;
  description: string;
  is_featured: boolean;
  click_count: number;
  seller_id: string;
  seller_username: string;
  image: string;
  images?: string[];
  specs: Record<string, string>;
  created_at: string;
}

export interface Verification {
  id: string;
  seller_id: string;
  seller_username: string;
  screenshot_url: string;
  amount: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
  notes?: string;
}

export interface PlatformAnalytics {
  totalUsers: number;
  totalProducts: number;
  totalClicks: number;
  activeSellersCount: number;
  pendingVerifications: number;
}

export interface PlatformSettings {
  restrict_to_verified_sellers: boolean;
  categories: string[];
  cbe_account: string;
  telebirr_wallet: string;
  payment_fee: string;
  category_presets?: Record<string, { image: string; specs: Record<string, string> }>;
}

