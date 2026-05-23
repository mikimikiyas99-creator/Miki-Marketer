import React, { useState } from "react";
import { Product, User, Verification, PlatformSettings } from "../types";
import { Sparkles, BarChart2, CheckCircle2, Landmark, Trash2, Send } from "lucide-react";
import { motion } from "motion/react";

interface SellerDashboardProps {
  currentUser: User | null;
  products: Product[];
  onDeleteProduct: (id: number) => void;
  onSubmitVerification: (data: { screenshot_url: string; amount: string; notes: string }) => void;
  verifications: Verification[];
  settings?: PlatformSettings;
  onOpenAddModal: () => void;
  showSandbox: boolean;
  key?: string;
}

export default function SellerDashboard({
  currentUser,
  products,
  onDeleteProduct,
  onSubmitVerification,
  verifications,
  settings,
  onOpenAddModal,
  showSandbox,
}: SellerDashboardProps) {
  const [formAmount, setFormAmount] = useState(settings?.payment_fee || "200 ETB");
  const [formNotes, setFormNotes] = useState("");
  const [formScreenshot, setFormScreenshot] = useState("");
  const [useSimulatedImage, setUseSimulatedImage] = useState(true);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  if (!currentUser) return null;

  // Filter listings belonging to the current user
  const sellerProducts = products.filter((p) => p.seller_id === currentUser.id);

  // Calculate stats
  const totalMyLeads = sellerProducts.reduce((sum, p) => sum + p.click_count, 0);

  // Get matching verification tickets for this user
  const myTickets = verifications.filter((v) => v.seller_id === currentUser.id);

  // Auto-generate simulation CBE receipt
  const loadSimulatedReceipt = () => {
    const randomTx = Math.floor(Math.random() * 89999 + 10000);
    const feeVal = settings?.payment_fee || "200 ETB";
    setFormNotes(`CBE Transfer Ref: CC-${randomTx} - Transferred ${feeVal} via mobile bank app.`);
    setFormScreenshot("https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=400"); // Standard payment screenshot mock
    setUseSimulatedImage(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formScreenshot && useSimulatedImage) {
      // Fallback auto image
      onSubmitVerification({
        screenshot_url: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=400",
        amount: formAmount,
        notes: formNotes || "Simulated CBE Birr wire receipt details.",
      });
    } else {
      onSubmitVerification({
        screenshot_url: formScreenshot || "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=400",
        amount: formAmount,
        notes: formNotes,
      });
    }
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3000);
  };

  // Check subscription expiry text
  const isPremiumActive = currentUser.status === "active" && 
    currentUser.subscription_expiry && 
    new Date(currentUser.subscription_expiry).getTime() > Date.now();

  const formattedExpiry = currentUser.subscription_expiry
    ? new Date(currentUser.subscription_expiry).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 text-left"
    >
      {/* 1. SELLER KPI STATS */}
      <h2 className="text-xs font-black text-slate-500 tracking-wider uppercase flex items-center gap-2">
        <BarChart2 size={15} className="text-blue-600" />
        Sellers Buyer Click Analytics
      </h2>

      <div className="grid grid-cols-3 gap-3.5">
        <div className="bg-white p-4 rounded-3xl border border-slate-200 text-center shadow-sm">
          <span className="text-[9px] text-slate-400 block mb-1 font-black uppercase tracking-wider">My Listings</span>
          <span className="text-xl font-black font-mono text-slate-800">{sellerProducts.length}</span>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-slate-200 text-center shadow-sm">
          <span className="text-[9px] text-slate-400 block mb-1 font-black uppercase tracking-wider">Customer Clicks</span>
          <span className="text-xl font-black font-mono text-blue-600">🔥 {totalMyLeads}</span>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-slate-200 text-center flex flex-col justify-center items-center shadow-sm">
          <span className="text-[9px] text-slate-400 block mb-1 font-black uppercase tracking-wider">Views / Post</span>
          <span className="text-xs font-mono font-bold text-emerald-650">
            {sellerProducts.length > 0 ? (totalMyLeads / sellerProducts.length).toFixed(1) : 0}
          </span>
        </div>
      </div>

      {/* 2. PREMIUM SUBSCRIPTION CARD & PAYMENT FORM */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-4.5 bg-slate-50 flex justify-between items-center border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center border border-blue-100 animate-pulse">
              <Sparkles size={14} className={isPremiumActive ? "text-yellow-650" : "text-blue-600"} />
            </div>
            <div>
              <h3 className="text-xs font-black uppercase text-slate-850 tracking-wide">Premium Membership Status</h3>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Verification & Posting Privileges</p>
            </div>
          </div>

          <div className="text-right">
            {isPremiumActive ? (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider">
                Approved Seller: Exp {formattedExpiry}
              </span>
            ) : currentUser.status === "pending_verification" ? (
              <span className="bg-amber-50 text-amber-600 border border-amber-250 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider animate-pulse">
                Pending Verification Review
              </span>
            ) : (
              <span className="bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider animate-pulse">
                Unverified (Standard)
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-5">

          {/* Instructions wire info */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-[11px] leading-relaxed relative overflow-hidden">
            <div className="absolute right-3.5 top-3.5 opacity-5">
              <Landmark size={48} className="text-slate-900" />
            </div>
            <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-1 uppercase tracking-wide text-[10px]">
              🏦 Bank Payment Details to Extend Posting Limit
            </h4>
            <div className="space-y-1 text-slate-500">
              <p>Transfer CBE or Telebirr and submit your payment slip below:</p>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-slate-800 pt-1">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">CBE Account:</span>
                  <span className="text-[10px] font-bold text-slate-800 select-all">{settings?.cbe_account || "1000452317822"}</span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Telebirr Wallet:</span>
                  <span className="text-[10px] font-bold text-slate-800 select-all">{settings?.telebirr_wallet || "0912345678"}</span>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-slate-400 font-medium">
                Standard subscription cost: <strong className="text-blue-600 font-bold">{settings?.payment_fee || "200 ETB"}</strong> per 30 Days.
              </p>
            </div>
          </div>

          {/* ACTIVE QUEUE LOG ENGINES */}
          {myTickets.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">My Uploaded Payment Receipts</h4>
              {myTickets.map((tc) => (
                <div key={tc.id} className="bg-slate-50 p-2.5 rounded-xl flex items-center justify-between text-xs border border-slate-250">
                  <div className="max-w-[70%]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-800 text-[11px]">{tc.id}</span>
                      <span className="text-[9px] text-slate-400">
                        {new Date(tc.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 truncate block mt-0.5">{tc.notes}</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    tc.status === "Approved" 
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-255"
                      : tc.status === "Rejected"
                      ? "bg-red-50 text-red-600 border border-red-200"
                      : "bg-amber-50 text-amber-600 border border-amber-200"
                  }`}>
                    {tc.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* SUBMIT FORM ENGINES */}
          {currentUser.status !== "pending_verification" && !isPremiumActive && (
            <form onSubmit={handleFormSubmit} className="space-y-3.5 pt-2">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Request Account Verification</h4>
                {showSandbox && (
                  <button
                    type="button"
                    onClick={loadSimulatedReceipt}
                    className="bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-1 rounded-xl text-[10px] font-extrabold border border-blue-100 cursor-pointer active:scale-95 transition-all text-right uppercase tracking-wide"
                  >
                    🪄 Auto CBE Transfer Simulator
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase text-slate-400 font-bold block mb-1">Fee paid (ETB)</label>
                  <input
                    type="text"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 focus:bg-white transition-all"
                    placeholder="200 ETB"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase text-slate-400 font-bold block mb-1">Receipt Screenshot link</label>
                  <input
                    type="text"
                    value={formScreenshot}
                    onChange={(e) => {
                      setFormScreenshot(e.target.value);
                      setUseSimulatedImage(false);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-slate-600 focus:bg-white transition-all"
                    placeholder="https://image-url..."
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 font-bold block mb-1">Transfer Transaction Reference Number</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl h-16 focus:outline-none focus:ring-1 focus:ring-blue-500 font-normal text-slate-800 focus:bg-white transition-all"
                  placeholder="Paste transaction reference number or reference bank slips notes..."
                  required
                />
              </div>

              {submitSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-2.5 rounded-xl text-xs flex items-center gap-1.5 font-semibold">
                  <span>✅ Receipt Received! Submitted to system administration successfully.</span>
                </div>
              )}

              <button
                type="submit"
                id="btn-submit-verification"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer border border-blue-500/10 focus:outline-none"
              >
                Submit Payment Receipt Verification
              </button>
            </form>
          )}
        </div>
      </div>

      {/* 3. LISTINGS MANAGEMENT PANEL */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
        <div className="flex justify-between items-center flex-wrap gap-2 pb-1.5 border-b border-slate-100 mb-2">
          <h3 className="text-xs uppercase text-slate-800 font-black tracking-wide flex items-center gap-2">
            🔨 Manage My Active Listings ({sellerProducts.length})
          </h3>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 px-2 py-1.5 rounded-xl flex items-center gap-1 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            ➕ Post New Advertisement
          </button>
        </div>

        {sellerProducts.length === 0 ? (
          <div className="p-8 bg-slate-50 rounded-2xl text-center text-slate-400 text-xs border border-dashed border-slate-200">
            No active listings found under your seller account. Click "Post New Advertisement" above or use the floating (+) action on Home to add your item!
          </div>
        ) : (
          <div className="space-y-2.5">
            {sellerProducts.map((p) => (
              <div
                key={p.id}
                className="bg-slate-5 p-3 rounded-2xl border border-slate-200 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <img src={p.image} alt={p.title} className="w-10 h-10 object-cover rounded-xl bg-slate-200 border border-slate-250" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 max-w-[150px] truncate">{p.title}</h4>
                    <span className="text-[10px] text-blue-600 font-bold font-mono">{p.price}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="bg-white border border-slate-200 text-slate-500 font-extrabold px-2.5 py-1 rounded-lg text-[9px] flex items-center gap-1">
                    🟢 {p.click_count} Customer Clicks
                  </span>
                  
                  <button
                    onClick={() => onDeleteProduct(p.id)}
                    className="p-2 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-400 hover:text-red-500 rounded-xl active:scale-95 transition-all duration-150 cursor-pointer"
                    title="Delete listing"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
