import { createClient } from "@supabase/supabase-js";
import { User, Product, Verification, PlatformSettings } from "../types";

// Setup Supabase elements for Backend environment
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = !!(supabaseUrl && supabaseKey);

// Log activation status
if (isSupabaseConfigured) {
  console.log("⚡ [PROD ENGINE] Supabase configuration verified! Database operations will read/write directly to Supabase.");
} else {
  console.log("⛺ [SANDBOX ENGINE] No Supabase variables. Running database logic in local memory server.");
}

const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseKey) : null;

// ==========================================
// SEED IN-MEMORY STATIC FALLBACK STORAGE
// ==========================================
let memSettings: PlatformSettings = {
  restrict_to_verified_sellers: false,
  categories: ["Phones", "Laptops", "Shoes"],
  cbe_account: "1000452317822",
  telebirr_wallet: "0912345678",
  payment_fee: "200 ETB",
  category_presets: {
    Phones: {
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800",
      specs: {
        storage: "128GB",
        ram: "8GB",
        battery: "4500 mAh",
        display: "6.1 inch Liquid Retina",
      },
    },
    Laptops: {
      image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800",
      specs: {
        cpu: "Intel Core i7",
        ram: "16GB RAM",
        storage: "512GB SSD",
        gpu: "RTX 3050",
      },
    },
    Shoes: {
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
      specs: {
        brand: "Nike Air",
        size: "42",
        color: "Scarlet Crimson",
        material: "Mesh Breathing Fibers",
      },
    },
  },
};

let memUsers: User[] = [
  {
    id: "user_admin",
    tg_id: "88888",
    username: "miki_admin",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
    subscription_expiry: "2027-12-31T23:59:59Z",
    can_post: true,
    is_admin: true,
    joined_at: "2026-01-10T11:00:00Z",
    status: "active",
  },
  {
    id: "user_a",
    tg_id: "12345",
    username: "samson_shoes",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200",
    subscription_expiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    can_post: true,
    is_admin: false,
    joined_at: "2026-05-01T15:24:00Z",
    status: "active",
  },
  {
    id: "user_b",
    tg_id: "67890",
    username: "selam_phones",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200",
    subscription_expiry: null,
    can_post: false,
    is_admin: false,
    joined_at: "2026-05-18T09:12:00Z",
    status: "standard",
  },
  {
    id: "user_buyer",
    tg_id: "11111",
    username: "miki_buyer",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200",
    subscription_expiry: null,
    can_post: false,
    is_admin: false,
    joined_at: "2026-05-20T10:10:00Z",
    status: "standard",
  },
];

let memProducts: Product[] = [
  {
    id: 1,
    title: "iPhone Pro Max 13",
    price: "45,000 ETB",
    priceNumeric: 45000,
    category: "Phones",
    condition: "Used",
    available: true,
    description: "Mint condition iPhone 13 Pro Max. 88% Battery health, face ID working. Comes with charger.",
    is_featured: true,
    click_count: 142,
    seller_id: "user_b",
    seller_username: "@selam_phones",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800",
    images: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800", "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=400"],
    specs: {
      storage: "128GB",
      ram: "6GB",
      battery: "4352 mAh",
      display: "6.7 inch Super Retina",
    },
    created_at: "2026-05-20T14:30:00Z",
  },
  {
    id: 2,
    title: "Acer Nitro Gaming Laptop",
    price: "85,000 ETB",
    priceNumeric: 85000,
    category: "Laptops",
    condition: "New",
    available: false,
    description: "High-performance gaming laptop with RTX graphics card. Ideal for video editing, design and gaming.",
    is_featured: false,
    click_count: 98,
    seller_id: "user_a",
    seller_username: "@samson_shoes",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800",
    images: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800", "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=400"],
    specs: {
      cpu: "Intel Core i7-12700H",
      ram: "16GB DDR5",
      storage: "512GB NVMe SSD",
      gpu: "NVIDIA RTX 3060",
    },
    created_at: "2026-05-21T09:15:00Z",
  },
  {
    id: 3,
    title: "Nike Air Max 270",
    price: "6,500 ETB",
    priceNumeric: 6500,
    category: "Shoes",
    condition: "New",
    available: true,
    description: "Original Nike Air Max sneakers. Stylish, lightweight and comfortable for daily wear.",
    is_featured: true,
    click_count: 215,
    seller_id: "user_a",
    seller_username: "@samson_shoes",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800", "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=400"],
    specs: {
      brand: "Nike",
      size: "42",
      color: "Hot Crimson",
      material: "Mesh / Synthetic",
    },
    created_at: "2026-05-22T13:02:00Z",
  },
  {
    id: 4,
    title: "MacBook Pro M2 14\"",
    price: "120,000 ETB",
    priceNumeric: 120000,
    category: "Laptops",
    condition: "Used",
    available: true,
    description: "Apple MacBook Pro 14 inch. Space Gray, M1 Pro chip, 512GB SSD. Perfect condition no scratches.",
    is_featured: false,
    click_count: 73,
    seller_id: "user_b",
    seller_username: "@selam_phones",
    image: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?q=80&w=800",
    images: ["https://images.unsplash.com/photo-1517336714739-489689fd1ca8?q=80&w=800", "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=400"],
    specs: {
      cpu: "Apple M2 Pro (10-core)",
      ram: "16GB Unified",
      storage: "512GB SSD",
      display: "14.2 inch Liquid Retina",
    },
    created_at: "2026-05-22T18:45:00Z",
  },
];

let memVerifications: Verification[] = [
  {
    id: "tx_101",
    seller_id: "user_b",
    seller_username: "@selam_phones",
    screenshot_url: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=400",
    amount: "200 ETB",
    status: "Pending",
    created_at: "2026-05-23T05:12:00Z",
    notes: "Completed transfer via CBE Birr.",
  },
];

// ==========================================
// DB LAYER INTERACTORS & QUERY RESOLVERS
// ==========================================

export async function getSettings(): Promise<PlatformSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .eq("key", "platform_settings")
      .single();

    if (error) {
      console.error("[Db settings error] Fetch failed, falling back to local memory:", error.message);
      return memSettings;
    }
    return data;
  }
  return memSettings;
}

export async function updateSettings(updates: Partial<PlatformSettings>): Promise<PlatformSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("settings")
      .update(updates)
      .eq("key", "platform_settings")
      .select()
      .single();

    if (error) {
      console.error("[Db settings error] Update failed:", error.message);
      throw error;
    }
    return data;
  } else {
    memSettings = { ...memSettings, ...updates };
    return memSettings;
  }
}

export async function getProducts(): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Db error] Products fetch fail:", error.message);
      return memProducts;
    }
    return data || [];
  }
  return [...memProducts].sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export async function insertProduct(productData: Partial<Product>): Promise<Product> {
  if (isSupabaseConfigured && supabase) {
    // Unshift insertion structure
    const { data, error } = await supabase
      .from("products")
      .insert({
        title: productData.title,
        price: productData.price,
        priceNumeric: productData.priceNumeric || 0,
        category: productData.category,
        condition: productData.condition || "New",
        available: true,
        description: productData.description || "",
        is_featured: false,
        click_count: 0,
        seller_id: productData.seller_id,
        seller_username: productData.seller_username,
        image: productData.image,
        images: productData.images || [productData.image],
        specs: productData.specs || {},
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error("[Db error] Product insert fail:", error.message);
      throw error;
    }
    return data;
  } else {
    const newProduct: Product = {
      id: memProducts.length > 0 ? Math.max(...memProducts.map((p) => p.id)) + 1 : 1,
      title: productData.title!,
      price: productData.price!,
      priceNumeric: productData.priceNumeric || 0,
      category: productData.category!,
      condition: (productData.condition as any) || "New",
      available: true,
      description: productData.description || "",
      is_featured: false,
      click_count: 0,
      seller_id: productData.seller_id!,
      seller_username: productData.seller_username || "@unknown_seller",
      image: productData.image || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=400",
      images: productData.images || [productData.image || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=400"],
      specs: productData.specs || {},
      created_at: new Date().toISOString(),
    };
    memProducts.unshift(newProduct);
    return newProduct;
  }
}

export async function incrementProductClicks(productId: number): Promise<Product> {
  if (isSupabaseConfigured && supabase) {
    // Fetch product click
    const { data: current } = await supabase
      .from("products")
      .select("click_count")
      .eq("id", productId)
      .single();
    
    const count = (current?.click_count || 0) + 1;

    const { data, error } = await supabase
      .from("products")
      .update({ click_count: count })
      .eq("id", productId)
      .select()
      .single();

    if (error) {
      console.error("[Db error] Click increment fail:", error.message);
      throw error;
    }
    return data;
  } else {
    const product = memProducts.find((p) => p.id === productId);
    if (!product) throw new Error("Product not found");
    product.click_count += 1;
    return product;
  }
}

export async function toggleProductFeature(productId: number): Promise<Product> {
  if (isSupabaseConfigured && supabase) {
    const { data: current } = await supabase
      .from("products")
      .select("is_featured")
      .eq("id", productId)
      .single();

    const { data, error } = await supabase
      .from("products")
      .update({ is_featured: !current?.is_featured })
      .eq("id", productId)
      .select()
      .single();

    if (error) {
      console.error("[Db error] Feature toggle failed:", error.message);
      throw error;
    }
    return data;
  } else {
    const product = memProducts.find((p) => p.id === productId);
    if (!product) throw new Error("Product not found");
    product.is_featured = !product.is_featured;
    return product;
  }
}

export async function deleteProduct(productId: number): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) {
      console.error("[Db error] Product deletion fail:", error.message);
      return false;
    }
    return true;
  } else {
    const index = memProducts.findIndex((p) => p.id === productId);
    if (index === -1) return false;
    memProducts.splice(index, 1);
    return true;
  }
}

export async function getUsers(): Promise<User[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("joined_at", { ascending: false });

    if (error) {
      console.error("[Db error] Users fetch query failed:", error.message);
      return memUsers;
    }
    return data || [];
  }
  return memUsers;
}

export async function syncUser(userObj: { tg_id: string; username: string; is_admin?: boolean }): Promise<User> {
  if (isSupabaseConfigured && supabase) {
    // Check if user exists
    const { data: existing } = await supabase
      .from("users")
      .select("*")
      .eq("tg_id", userObj.tg_id)
      .maybeSingle();

    if (existing) {
      return existing;
    }

    const newUser = {
      id: `user_${Date.now()}`,
      tg_id: userObj.tg_id,
      username: userObj.username,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200`,
      subscription_expiry: null,
      can_post: true,
      is_admin: userObj.is_admin || false,
      joined_at: new Date().toISOString(),
      status: "standard"
    };

    const { data, error } = await supabase
      .from("users")
      .insert(newUser)
      .select()
      .single();

    if (error) {
      console.error("[Db error] Sync user fail:", error.message);
      throw error;
    }
    return data;
  } else {
    let user = memUsers.find((u) => u.tg_id === userObj.tg_id);
    if (!user) {
      user = {
        id: `user_${Date.now()}`,
        tg_id: userObj.tg_id,
        username: userObj.username,
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200`,
        subscription_expiry: null,
        can_post: true,
        is_admin: userObj.is_admin || false,
        joined_at: new Date().toISOString(),
        status: "standard",
      };
      memUsers.push(user);
    }
    return user;
  }
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[Db error] User update failed:", error.message);
      throw error;
    }
    return data;
  } else {
    const user = memUsers.find((u) => u.id === id);
    if (!user) throw new Error("User not found");
    if (updates.status !== undefined) user.status = updates.status;
    if (updates.is_admin !== undefined) user.is_admin = updates.is_admin;
    if (updates.subscription_expiry !== undefined) user.subscription_expiry = updates.subscription_expiry;
    if (updates.can_post !== undefined) user.can_post = updates.can_post;
    return user;
  }
}

export async function getVerifications(): Promise<Verification[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("verifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Db error] Fetch receipts config templates error:", error.message);
      return memVerifications;
    }
    return data || [];
  }
  return memVerifications;
}

export async function submitVerification(vObj: {
  seller_id: string;
  seller_username: string;
  screenshot_url: string;
  amount: string;
  notes?: string;
}): Promise<Verification> {
  if (isSupabaseConfigured && supabase) {
    const id = `tx_${Date.now()}`;
    const newVerification = {
      id,
      seller_id: vObj.seller_id,
      seller_username: vObj.seller_username,
      screenshot_url: vObj.screenshot_url,
      amount: vObj.amount || "200 ETB",
      status: "Pending",
      notes: vObj.notes || "Submitted subscription payment screenshot",
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("verifications")
      .insert(newVerification)
      .select()
      .single();

    if (error) {
      console.error("[Db error] Verification submission failed:", error.message);
      throw error;
    }

    // Also update associated user
    await supabase.from("users").update({ status: "pending_verification" }).eq("id", vObj.seller_id);

    return data;
  } else {
    const newVerification: Verification = {
      id: `tx_${Date.now()}`,
      seller_id: vObj.seller_id,
      seller_username: vObj.seller_username,
      screenshot_url: vObj.screenshot_url,
      amount: vObj.amount,
      status: "Pending",
      created_at: new Date().toISOString(),
      notes: vObj.notes || "Submitted subscription payment screenshot",
    };
    memVerifications.unshift(newVerification);
    const user = memUsers.find((u) => u.id === vObj.seller_id);
    if (user) {
      user.status = "pending_verification";
    }
    return newVerification;
  }
}

export async function approveVerification(id: string): Promise<Verification> {
  if (isSupabaseConfigured && supabase) {
    const { data: ticket, error: ticketError } = await supabase
      .from("verifications")
      .update({ status: "Approved" })
      .eq("id", id)
      .select()
      .single();

    if (ticketError) {
      console.error("[Db error] approveVerification ticket error:", ticketError.message);
      throw ticketError;
    }

    // Grant 30 days subscription to seller
    const { data: user } = await supabase.from("users").select("*").eq("id", ticket.seller_id).single();
    if (user) {
      const currentExpiry = user.subscription_expiry ? new Date(user.subscription_expiry).getTime() : Date.now();
      const newExpiry = new Date(Math.max(currentExpiry, Date.now()) + 30 * 24 * 60 * 60 * 1000).toISOString();
      await supabase
        .from("users")
        .update({
          status: "active",
          can_post: true,
          subscription_expiry: newExpiry
        })
        .eq("id", ticket.seller_id);
    }

    return ticket;
  } else {
    const ticket = memVerifications.find((v) => v.id === id);
    if (!ticket) throw new Error("Ticket not found");
    ticket.status = "Approved";

    const user = memUsers.find((u) => u.id === ticket.seller_id);
    if (user) {
      user.status = "active";
      user.can_post = true;
      const currentExpiry = user.subscription_expiry ? new Date(user.subscription_expiry).getTime() : Date.now();
      const newExpiry = new Date(Math.max(currentExpiry, Date.now()) + 30 * 24 * 60 * 60 * 1000).toISOString();
      user.subscription_expiry = newExpiry;
    }
    return ticket;
  }
}

export async function rejectVerification(id: string, reason?: string): Promise<Verification> {
  if (isSupabaseConfigured && supabase) {
    const noteText = reason ? `Rejected: ${reason}` : "Rejected by Administrator.";
    const { data: ticket, error: ticketError } = await supabase
      .from("verifications")
      .update({ status: "Rejected", notes: noteText })
      .eq("id", id)
      .select()
      .single();

    if (ticketError) {
      throw ticketError;
    }

    // Downgrade status to standard
    await supabase.from("users").update({ status: "standard" }).eq("id", ticket.seller_id);

    return ticket;
  } else {
    const ticket = memVerifications.find((v) => v.id === id);
    if (!ticket) throw new Error("Ticket not found");
    ticket.status = "Rejected";
    ticket.notes = reason ? `Rejected: ${reason}` : "Rejected by Administrator.";

    const user = memUsers.find((u) => u.id === ticket.seller_id);
    if (user) {
      user.status = "standard";
    }
    return ticket;
  }
}
