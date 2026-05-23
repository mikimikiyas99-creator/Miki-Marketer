import React from "react";
import { User } from "../types";
import { Shield, Sparkles, UserCheck, Eye } from "lucide-react";

interface SessionSimulatorProps {
  currentUser: User | null;
  users: User[];
  onSelectUser: (user: User) => void;
  restrictToVerified: boolean;
  onRefreshData: () => void;
  onHide: () => void;
}

export default function SessionSimulator({
  currentUser,
  users,
  onSelectUser,
  restrictToVerified,
  onRefreshData,
  onHide,
}: SessionSimulatorProps) {
  if (!currentUser) return null;

  return (
    <div className="bg-slate-50/95 border-b border-slate-200 p-3 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        
        {/* Environment Status info */}
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-450 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
          </span>
          <div className="text-left">
            <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">TMA Sandbox Session:</span>{" "}
            <span className="font-extrabold text-blue-600 font-mono">@{currentUser.username}</span>
          </div>
          <div className="flex gap-1 items-center bg-white border border-slate-200 px-2 py-0.5 rounded-full text-[10px] text-slate-700">
            {currentUser.is_admin ? (
              <span className="flex items-center gap-1 text-red-600 font-black uppercase tracking-wider text-[9px]">
                <Shield size={10} /> Admin Setup
              </span>
            ) : currentUser.status === "active" ? (
              <span className="flex items-center gap-1 text-emerald-650 font-black uppercase tracking-wider text-[9px]">
                <Sparkles size={10} /> Paid Seller
              </span>
            ) : currentUser.status === "pending_verification" ? (
              <span className="flex items-center gap-1 text-amber-600 font-black uppercase tracking-wider text-[9px]">
                <UserCheck size={10} /> Pending Verification
              </span>
            ) : (
              <span className="flex items-center gap-1 text-slate-500 font-black uppercase tracking-wider text-[9px]">
                <Eye size={10} /> Buyer Persona
              </span>
            )}
          </div>
        </div>

        {/* User Switching Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mr-1 hidden lg:inline">Switch Persona:</span>
          {users.map((u) => {
            const isSelected = u.id === currentUser.id;
            const borderStyle = isSelected 
              ? "border-blue-500 bg-blue-50 text-blue-600 font-extrabold shadow-sm" 
              : "border-slate-200 hover:border-slate-300 text-slate-600 bg-white";
            return (
              <button
                key={u.id}
                id={`btn-user-${u.username}`}
                onClick={() => onSelectUser(u)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all active:scale-95 duration-200 cursor-pointer ${borderStyle}`}
              >
                {u.is_admin ? "🛡️ Admin" : u.status === "active" ? "⭐️ Verified Seller" : u.id === "user_b" ? "⏳ Pending/Unpaid" : "🛒 Buyer"}
              </button>
            );
          })}
        </div>

        {/* Dynamic Paywall Rule Indicator */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Paywall Gate:</span>
            {restrictToVerified ? (
              <span className="text-[10px] text-red-500 font-black uppercase tracking-wide">ACTIVE</span>
            ) : (
              <span className="text-[10px] text-emerald-650 font-black uppercase tracking-wide">MUTED</span>
            )}
          </div>
          <button 
            onClick={onRefreshData}
            className="text-slate-600 hover:text-slate-850 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg transition-all active:scale-95 duration-150 text-[10px] font-bold cursor-pointer"
          >
            🔄 Sync Data
          </button>
          <button 
            onClick={onHide}
            className="text-red-500 hover:text-red-750 bg-red-50 hover:bg-red-100 border border-red-200 px-2.5 py-1 rounded-lg transition-all active:scale-95 duration-150 text-[10px] font-bold cursor-pointer flex items-center gap-1.5"
            title="Collapse Sandbox Test Panel for Live Preview"
          >
            ❌ Hide Sandbox
          </button>
        </div>

      </div>
    </div>
  );
}
