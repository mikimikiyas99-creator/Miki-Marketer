import React, { useState, useEffect } from "react";
import { Product, User, Verification, PlatformAnalytics, PlatformSettings } from "../types";
import { Shield, Sparkles, Check, X, Trash2, ToggleLeft, ToggleRight, Plus, Save } from "lucide-react";
import { motion } from "motion/react";

const CATEGORY_PRESETS: Record<string, { image: string; specs: Record<string, string> }> = {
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
};

interface AdminPanelProps {
  analytics: PlatformAnalytics;
  verifications: Verification[];
  users: User[];
  products: Product[];
  restrictToVerified: boolean;
  onToggleRestrict: (active: boolean) => void;
  onApproveVerification: (id: string) => void;
  onRejectVerification: (id: string, reason: string) => void;
  onDeleteListing: (id: number) => void;
  onToggleFeature: (id: number) => void;
  onUpdateUserRole: (id: string, updates: Partial<User>) => void;
  settings: PlatformSettings;
  onUpdateSettings: (newSettings: Partial<PlatformSettings>) => void;
  key?: string;
}

export default function AdminPanel({
  analytics,
  verifications,
  users,
  products,
  restrictToVerified,
  onToggleRestrict,
  onApproveVerification,
  onRejectVerification,
  onDeleteListing,
  onToggleFeature,
  onUpdateUserRole,
  settings,
  onUpdateSettings,
}: AdminPanelProps) {
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"queue" | "inventory" | "users">("queue");

  // Local state for dynamic config fields
  const [newCategory, setNewCategory] = useState("");
  const [cbeAccount, setCbeAccount] = useState(settings?.cbe_account || "");
  const [telebirrWallet, setTelebirrWallet] = useState(settings?.telebirr_wallet || "");
  const [paymentFee, setPaymentFee] = useState(settings?.payment_fee || "");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // States for customizing preset details (e.g. RAM in Phones)
  const [selectedCategorySpec, setSelectedCategorySpec] = useState(settings?.categories?.[0] || "Phones");
  const [newSpecKey, setNewSpecKey] = useState("");
  const [newSpecVal, setNewSpecVal] = useState("");

  // Auto-sync settings if loaded later
  useEffect(() => {
    if (settings) {
      setCbeAccount(settings.cbe_account || "");
      setTelebirrWallet(settings.telebirr_wallet || "");
      setPaymentFee(settings.payment_fee || "");
      if (settings.categories && settings.categories.length > 0 && !settings.categories.includes(selectedCategorySpec)) {
        setSelectedCategorySpec(settings.categories[0]);
      }
    }
  }, [settings]);

  const pendingTickets = verifications.filter((v) => v.status === "Pending");

  const handleRejectSubmit = (id: string) => {
    const reason = rejectReason[id] || "Receipt details did not match CBE transfer records.";
    onRejectVerification(id, reason);
    setRejectReason(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleBanToggle = (user: User) => {
    const isBanned = user.status === "banned";
    onUpdateUserRole(user.id, {
      status: isBanned ? "standard" : "banned",
      can_post: !isBanned,
    });
  };

  const handleExtendDays = (user: User) => {
    const currentExpiry = user.subscription_expiry ? new Date(user.subscription_expiry).getTime() : Date.now();
    const newExpiry = new Date(Math.max(currentExpiry, Date.now()) + 30 * 24 * 60 * 60 * 1000).toISOString();
    onUpdateUserRole(user.id, {
      subscription_expiry: newExpiry,
      can_post: true,
      status: "active",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 text-left"
    >
      {/* 1. ANALYTICS STATS GRID */}
      <div>
        <h2 className="text-xs font-black text-slate-500 tracking-wider uppercase flex items-center gap-2 mb-4">
          <Shield size={15} className="text-blue-600" />
          Market Oversight Analytics
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-3xl border border-slate-200 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-bold border border-blue-100">👤</div>
            <div>
              <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Total Users</span>
              <span className="text-lg font-black font-mono text-slate-800">{analytics.totalUsers}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-650 font-bold border border-emerald-100">📦</div>
            <div>
              <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Products</span>
              <span className="text-lg font-black font-mono text-slate-800">{analytics.totalProducts}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-bold border border-blue-100 px-1">🔥</div>
            <div>
              <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Total Clicks</span>
              <span className="text-lg font-black font-mono text-blue-600">{analytics.totalClicks}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-bold border border-indigo-100">⭐️</div>
            <div>
              <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Verified</span>
              <span className="text-lg font-black font-mono text-slate-800">{analytics.activeSellersCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* CUSTOM ANALYTICS ENGAGEMENT MINI GRAPH using SVG */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
        <div className="flex justify-between items-center text-xs">
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] font-black block">Traffic Visualizer</span>
            <strong className="text-slate-700 font-bold tracking-tight text-xs">Category Demand Click Distribution</strong>
          </div>
          <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Live Stats
          </span>
        </div>

        {/* Custom Visual Bar chart */}
        <div className="space-y-3 pt-1">
          {["Phones", "Laptops", "Shoes"].map((cat) => {
            const catProds = products.filter(p => p.category === cat);
            const totalCatClicks = catProds.reduce((sum, p) => sum + p.click_count, 0);
            const percentage = analytics.totalClicks > 0 ? (totalCatClicks / analytics.totalClicks) * 100 : 0;
            return (
              <div key={cat} className="space-y-1">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500">
                  <span className="text-slate-600 uppercase tracking-wider">{cat} ({catProds.length} items)</span>
                  <span className="font-mono text-slate-500 font-bold">{totalCatClicks} clicks ({percentage.toFixed(0)}%)</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.max(percentage, 5)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. SYSTEM CONTROLS (PAYWALL TOGGLE) */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1 max-w-sm text-left">
          <h3 className="text-xs font-black uppercase text-slate-800 flex items-center gap-1.5 leading-tight">
            ⚙️ Enforced Seller Paywall System
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
            When active, only verified subscription sellers can post unlimited products. When turned off, all users can post freely (paywall hidden).
          </p>
        </div>

        <button
          id="btn-toggle-paywall"
          type="button"
          onClick={() => onToggleRestrict(!restrictToVerified)}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold transition-all active:scale-95 border cursor-pointer select-none ${
            restrictToVerified
              ? "bg-red-50 text-red-600 border-red-100 hover:bg-red-100/50"
              : "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100/50"
          }`}
        >
          {restrictToVerified ? (
            <>
              <ToggleRight size={18} className="text-red-500" /> Paywall: ACTIVE (Verified Only)
            </>
          ) : (
            <>
              <ToggleLeft size={18} className="text-emerald-500" /> Paywall: MUTED (Free Posting)
            </>
          )}
        </button>
      </div>

      {/* Dynamic Settings & Finance Control Board */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-left">
        <h3 className="text-xs font-black uppercase text-slate-800 tracking-wide flex items-center gap-1.5 border-b border-slate-100 pb-3">
          ⚙️ Dynamic Platform & Finance Control Board
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dynamic Categories Board */}
          <div className="space-y-4">
            <div>
              <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
                🏷️ Product Category Management
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Add categories that user sellers can select when posting listings.
              </p>
            </div>
            
            {/* Pill tags list of loaded categories */}
            <div className="flex flex-wrap gap-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-150 min-h-[50px] items-center">
              {settings?.categories?.map((cat) => (
                <div
                  key={cat}
                  className="bg-white text-slate-700 border border-slate-200 text-[10px] font-bold px-3 py-1.5 rounded-xl uppercase tracking-wider flex items-center gap-1.5 shadow-sm"
                >
                  <span>{cat}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = settings.categories.filter((c) => c !== cat);
                      onUpdateSettings({ categories: updated });
                    }}
                    title="Remove category"
                    className="text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
              {(!settings?.categories || settings.categories.length === 0) && (
                <span className="text-[10px] text-slate-400 font-mono italic">
                  No custom categories active. Add one below.
                </span>
              )}
            </div>

            {/* Form for adding a category */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="e.g. Computers, Furniture..."
                className="flex-grow bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = newCategory.trim();
                  if (!trimmed) return;
                  if (settings?.categories?.includes(trimmed)) {
                    alert("This category already exists!");
                    return;
                  }
                  const updated = [...(settings?.categories || []), trimmed];
                  onUpdateSettings({ categories: updated });
                  setNewCategory("");
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white gap-1 px-4 rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center cursor-pointer"
              >
                <Plus size={14} /> Add
              </button>
            </div>

            {/* Interactive category specification detailed presets editor */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-3.5 mt-2">
              <div>
                <h5 className="text-[10px] uppercase font-black text-slate-705 tracking-wide flex items-center gap-1">
                  ⚙️ Dynamic Preset Details config
                </h5>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                  Define technical details (like RAM, storage, etc.) automatically requested when listing in this category.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[9px] uppercase text-slate-450 font-bold block mb-1">Select Preset to Customize</label>
                  <select
                    value={selectedCategorySpec}
                    onChange={(e) => setSelectedCategorySpec(e.target.value)}
                    className="w-full bg-white border border-slate-205 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold uppercase tracking-wider"
                  >
                    {settings?.categories?.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {selectedCategorySpec && (
                  <div className="space-y-3.5">
                    <span className="text-[9px] uppercase text-slate-400 block font-black tracking-widest pl-0.5">
                      ⌨️ Fields for {selectedCategorySpec}:
                    </span>

                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {Object.entries((settings?.category_presets?.[selectedCategorySpec] || CATEGORY_PRESETS[selectedCategorySpec] || { specs: {} }).specs).map(([specKey, specVal]) => (
                        <div key={specKey} className="flex gap-2 items-center bg-white p-2 rounded-xl border border-slate-150 shadow-xs">
                          <span className="text-[10px] font-black text-slate-500 w-1/3 uppercase font-mono truncate">{specKey}</span>
                          <input 
                            type="text" 
                            value={String(specVal)}
                            onChange={(e) => {
                              const currentPresets = settings.category_presets || {};
                              const catPresetObj = currentPresets[selectedCategorySpec] || CATEGORY_PRESETS[selectedCategorySpec] || { image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800", specs: {} };
                              const updatedSpecs = { ...catPresetObj.specs, [specKey]: e.target.value };
                              const updatedPresets = { ...currentPresets, [selectedCategorySpec]: { ...catPresetObj, specs: updatedSpecs } };
                              onUpdateSettings({ category_presets: updatedPresets });
                            }}
                            className="bg-slate-50 border border-slate-200 px-2.5 py-1 text-[10px] rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400 w-1/2 font-semibold text-slate-800"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const currentPresets = settings.category_presets || {};
                              const catPresetObj = currentPresets[selectedCategorySpec] || CATEGORY_PRESETS[selectedCategorySpec] || { image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800", specs: {} };
                              const updatedSpecs = { ...catPresetObj.specs };
                              delete updatedSpecs[specKey];
                              const updatedPresets = { ...currentPresets, [selectedCategorySpec]: { ...catPresetObj, specs: updatedSpecs } };
                              onUpdateSettings({ category_presets: updatedPresets });
                            }}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg active:scale-95 transition-all ml-auto cursor-pointer"
                            title="Delete spec field"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                      {Object.keys((settings?.category_presets?.[selectedCategorySpec] || CATEGORY_PRESETS[selectedCategorySpec] || { specs: {} }).specs).length === 0 && (
                        <span className="text-[9px] text-slate-400 font-mono italic block pl-0.5">
                          No specifications fields defined yet. Add some below.
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-200">
                      <div>
                        <label className="text-[8px] uppercase text-slate-400 font-black block mb-1">New Feature</label>
                        <input
                          type="text"
                          value={newSpecKey}
                          onChange={(e) => setNewSpecKey(e.target.value)}
                          placeholder="e.g. ram, storage"
                          className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[9px] font-semibold rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder:text-slate-300"
                        />
                      </div>
                      <div className="flex gap-1.5 items-end">
                        <div className="flex-grow">
                          <label className="text-[8px] uppercase text-slate-400 font-black block mb-1">Default Val</label>
                          <input
                            type="text"
                            value={newSpecVal}
                            onChange={(e) => setNewSpecVal(e.target.value)}
                            placeholder="e.g. 12GB"
                            className="w-full bg-white border border-slate-200 px-2 py-1.5 text-[9px] font-semibold rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder:text-slate-300"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const key = newSpecKey.trim().toLowerCase();
                            const val = newSpecVal.trim();
                            if (!key || !val) return;
                            const currentPresets = settings.category_presets || {};
                            const catPresetObj = currentPresets[selectedCategorySpec] || CATEGORY_PRESETS[selectedCategorySpec] || { image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800", specs: {} };
                            const updatedSpecs = { ...catPresetObj.specs, [key]: val };
                            const updatedPresets = { ...currentPresets, [selectedCategorySpec]: { ...catPresetObj, specs: updatedSpecs } };
                            onUpdateSettings({ category_presets: updatedPresets });
                            setNewSpecKey("");
                            setNewSpecVal("");
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-white rounded-lg p-1.5 text-[9px] active:scale-95 transition-all text-center h-[28px] font-black uppercase flex items-center px-2 cursor-pointer shadow-xs"
                          title="Add dynamic spec field template details"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Editable Bank & Pricing details */}
          <div className="space-y-4 border-t md:border-t-0 md:border-l border-slate-150 pt-4 md:pt-0 md:pl-6">
            <div>
              <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
                🏦 Bank & subscription Pricing Details
              </h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Editable payment destinations shown to standard sellers trying to verify status.
              </p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-[9px] uppercase text-slate-400 font-bold block mb-1">CBE Account Number</label>
                <input
                  type="text"
                  value={cbeAccount}
                  onChange={(e) => setCbeAccount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold font-mono text-slate-800"
                  placeholder="e.g. 1000452317822"
                />
              </div>

              <div>
                <label className="text-[9px] uppercase text-slate-400 font-bold block mb-1">Telebirr Wallet Number</label>
                <input
                  type="text"
                  value={telebirrWallet}
                  onChange={(e) => setTelebirrWallet(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold font-mono text-slate-800"
                  placeholder="e.g. 0912345678"
                />
              </div>

              <div>
                <label className="text-[9px] uppercase text-slate-400 font-bold block mb-1">Payment/Subscription Fee</label>
                <input
                  type="text"
                  value={paymentFee}
                  onChange={(e) => setPaymentFee(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold text-slate-800"
                  placeholder="e.g. 200 ETB"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                {saveSuccess ? (
                  <span className="text-[10px] font-bold text-emerald-600 animate-pulse">
                    Saved configuration successfully!
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSettings({
                      cbe_account: cbeAccount,
                      telebirr_wallet: telebirrWallet,
                      payment_fee: paymentFee,
                    });
                    setSaveSuccess(true);
                    setTimeout(() => setSaveSuccess(false), 3000);
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white gap-1.5 px-5 py-2 rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center ml-auto cursor-pointer shadow-sm"
                >
                  <Save size={13} /> Save Bank Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SUB CONTROL TABS */}
      <div className="flex border-b border-slate-200 pb-0.5 gap-2.5">
        <button
          onClick={() => setActiveTab("queue")}
          className={`px-4 py-2 text-xs font-bold relative transition-all cursor-pointer ${
            activeTab === "queue" ? "text-blue-600" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Verification Queue ({pendingTickets.length})
          {activeTab === "queue" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("inventory")}
          className={`px-4 py-2 text-xs font-bold relative transition-all cursor-pointer ${
            activeTab === "inventory" ? "text-blue-600" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Feed Oversight ({products.length})
          {activeTab === "inventory" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 text-xs font-bold relative transition-all cursor-pointer ${
            activeTab === "users" ? "text-blue-600" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          User Status Control ({users.length})
          {activeTab === "users" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
          )}
        </button>
      </div>

      {/* TAB CONTENT A: VERIFICATION SCREENSHOT QUEUE */}
      {activeTab === "queue" && (
        <div className="space-y-4">
          {pendingTickets.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center text-slate-400 text-xs shadow-sm">
              No verification submissions pending review. All sellers are up-to-date!
            </div>
          ) : (
            <div className="space-y-4">
              {pendingTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-md flex flex-col md:flex-row"
                >
                  {/* Verified attachment cover screenshot */}
                  <div className="w-full md:w-44 h-44 bg-slate-100 border-r border-slate-200 relative select-none">
                    <img
                      src={ticket.screenshot_url}
                      alt="Verified CBE Payment Slip"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1.5 left-1.5 bg-black/60 px-1.5 py-0.5 rounded text-[8px] text-white">
                      Payment Attachment
                    </div>
                  </div>

                  {/* Body values */}
                  <div className="p-5 flex-grow flex flex-col justify-between text-left">
                    <div>
                      <div className="flex justify-between items-start mb-2 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Sender User</span>
                          <strong className="text-slate-800 text-xs">{ticket.seller_username}</strong>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">Submitted Fee</span>
                          <span className="text-emerald-650 font-extrabold font-mono text-xs">{ticket.amount}</span>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-2.5 rounded-xl text-[11px] text-slate-600 font-normal mb-3 border border-slate-100 leading-normal">
                        {ticket.notes}
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      {/* Reason input write overlay */}
                      <input
                        type="text"
                        placeholder="Rejection note (if declining)..."
                        value={rejectReason[ticket.id] || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRejectReason(prev => ({ ...prev, [ticket.id]: val }));
                        }}
                        className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-[11px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
                      />

                      {/* Decisive Button control rows */}
                      <div className="flex gap-2">
                        <button
                          id={`btn-approve-ticket-${ticket.id}`}
                          onClick={() => onApproveVerification(ticket.id)}
                          className="flex-grow bg-emerald-600 hover:bg-emerald-550 text-white font-extrabold text-[11px] py-2.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all text-center"
                        >
                          <Check size={12} /> Approve subscription
                        </button>
                        <button
                          id={`btn-reject-ticket-${ticket.id}`}
                          onClick={() => handleRejectSubmit(ticket.id)}
                          className="flex-grow bg-red-50 hover:bg-red-100 text-red-600 font-bold border border-red-100 text-[11px] py-2.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all text-center"
                        >
                          <X size={12} /> Reject Screenshot
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT B: FEED OVERSIGHT (INVENTORY DELETION & FEATURING) */}
      {activeTab === "inventory" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[9px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3">Cover</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price / Seller</th>
                  <th className="p-3">Role Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 select-none">
                      <img src={p.image} alt={p.title} className="w-8 h-8 object-cover rounded bg-slate-100 border border-slate-200" />
                    </td>
                    <td className="p-3 max-w-[150px] font-bold text-slate-800 truncate">{p.title}</td>
                    <td className="p-3 text-slate-500">{p.category}</td>
                    <td className="p-3 font-normal">
                      <div className="text-blue-600 font-black">{p.price}</div>
                      <div className="text-[10px] text-slate-400">{p.seller_username}</div>
                    </td>
                    <td className="p-3">
                      {p.is_featured ? (
                        <span className="bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border border-blue-100 flex items-center gap-1 w-max">
                          <Sparkles size={8} /> Featured
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Normal Feed</span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          id={`btn-feature-${p.id}`}
                          onClick={() => onToggleFeature(p.id)}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all active:scale-95 cursor-pointer ${
                            p.is_featured
                              ? "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                              : "bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-100"
                          }`}
                        >
                          Toggle Feature
                        </button>
                        <button
                          id={`btn-delete-${p.id}`}
                          onClick={() => onDeleteListing(p.id)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-lg transition-all active:scale-95 cursor-pointer"
                          title="Delete Fraudulent Listing"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT C: USER STATUS CONTROL */}
      {activeTab === "users" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[9px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3">Username</th>
                  <th className="p-3">System Permissions</th>
                  <th className="p-3">Subscription End</th>
                  <th className="p-3 text-center">Subscription Control</th>
                  <th className="p-3 text-center">Security Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const checkPrime = u.status === "active" && u.subscription_expiry && new Date(u.subscription_expiry).getTime() > Date.now();
                  const isBanned = u.status === "banned";
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <img src={u.avatar} alt={u.username} className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200" />
                          <div>
                            <span className="font-bold text-slate-800 block">@{u.username}</span>
                            <span className="text-[10px] text-slate-400 block">ID: {u.tg_id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-col gap-0.5 text-[10px]">
                          {u.is_admin && <span className="text-red-600 font-bold">🛡️ Administrator</span>}
                          {isBanned ? (
                            <span className="text-red-500 font-semibold uppercase tracking-wide">🚫 BANNED</span>
                          ) : u.can_post ? (
                            <span className="text-emerald-700 font-medium">✍️ Allowed Posting</span>
                          ) : (
                            <span className="text-slate-400">⏳ Restrained</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        {checkPrime ? (
                          <span className="text-emerald-650 font-bold">
                            {new Date(u.subscription_expiry!).toLocaleDateString()}
                          </span>
                        ) : u.subscription_expiry ? (
                          <span className="text-red-500 font-semibold">Expired ({new Date(u.subscription_expiry).toLocaleDateString()})</span>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="p-3 hover:bg-transparent text-center">
                        <button
                          id={`btn-extend-${u.id}`}
                          onClick={() => handleExtendDays(u)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 font-semibold px-2.5 py-1 rounded-lg border border-emerald-100 text-[10px] transition-all active:scale-95 cursor-pointer"
                        >
                          Extend +30 Days
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          id={`btn-ban-${u.id}`}
                          onClick={() => handleBanToggle(u)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all active:scale-95 cursor-pointer ${
                            isBanned
                              ? "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                              : "bg-red-50 hover:bg-red-100 text-red-500 border-red-100"
                          }`}
                        >
                          {isBanned ? "Unban" : "Ban Seller"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
