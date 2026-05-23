import React, { useState } from "react";
import { Product, User } from "../types";
import { Search, Sparkles, AlertCircle, Home, Radio } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BuyerHomeProps {
  products: Product[];
  currentUser: User | null;
  onOpenAddModal: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleFeature?: (id: number) => void;
  restrictToVerified: boolean;
  onTriggerPaywall: () => void;
  categories: string[];
  key?: string;
}

export default function BuyerHome({
  products,
  currentUser,
  onOpenAddModal,
  onSelectProduct,
  restrictToVerified,
  onTriggerPaywall,
  categories = ["Phones", "Laptops", "Shoes"],
}: BuyerHomeProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>(" ");
  
  const categoryList = ["All", ...categories];

  // Filter products by category and search
  const query = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    const matchesSearch = query === "" || 
      product.title.toLowerCase().includes(query) || 
      product.description.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  // Paywall guard for the Universal (+) action
  const handleAddProductClick = () => {
    if (!currentUser) return;
    
    if (restrictToVerified) {
      // Check if current user is active (valid subscription)
      const isVerified = currentUser.status === "active" && 
        currentUser.subscription_expiry && 
        new Date(currentUser.subscription_expiry).getTime() > Date.now();
      
      if (!isVerified && !currentUser.is_admin) {
        onTriggerPaywall();
        return;
      }
    }
    
    // Otherwise, allow posting!
    onOpenAddModal();
  };

  return (
    <div className="w-full">
      {/* Dynamic search tools */}
      <div className="mb-6 relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-600">
          <Search size={16} />
        </div>
        <input
          id="search-input"
          type="text"
          placeholder="Search products, brands, models..."
          value={searchQuery === " " ? "" : searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500/40 focus:bg-white transition-all shadow-inner"
        />
        {searchQuery.trim() !== "" && (
          <button
            onClick={() => setSearchQuery(" ")}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-850 text-xs font-semibold"
          >
            Clear
          </button>
        )}
      </div>

      {/* CATEGORIES HORIZONTAL SCROLLBAR */}
      <div className="relative mb-8">
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide select-none -mx-3 px-3">
          {categoryList.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                id={`cat-btn-${cat}`}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-5 py-2.5 rounded-2xl text-[11px] font-bold cursor-pointer transition-all duration-200 active:scale-95 border ${
                  isActive
                    ? "bg-blue-600 text-white border-blue-500/35 shadow-md shadow-blue-500/10"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* HEADER SECTION */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
            <Home size={14} className="text-blue-600" />
          </div>
          <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest">
            {selectedCategory === "All" ? "Home Feed" : `${selectedCategory} listings`}
          </h2>
          <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[9px] font-black px-2 py-0.5 rounded-full">
            {filteredProducts.length}
          </span>
        </div>

        {/* Info on state */}
        <div className="text-slate-400 text-[10px] flex items-center gap-1.5 font-bold uppercase tracking-wider">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          Live Feed
        </div>
      </div>

      {/* PRODUCTS GRID */}
      {filteredProducts.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-50 rounded-3xl border border-dashed border-slate-200 p-10 text-center mt-3"
        >
          <AlertCircle size={36} className="mx-auto text-slate-400 mb-3" />
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-1">No Listings Found</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            Try adjusting your search query or choosing alternate categories.
          </p>
          <button 
            onClick={() => { setSelectedCategory("All"); setSearchQuery(" "); }}
            className="mt-4 text-xs font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl border border-blue-100 active:scale-95 transition-all cursor-pointer"
          >
            Reset Filters
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => {
              return (
                <motion.div
                  key={product.id}
                  layoutId={`product-card-${product.id}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className={`group relative flex flex-col w-full bg-white rounded-3xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                    product.is_featured
                      ? "border-blue-500/40 ring-1 ring-blue-500/10 shadow-lg shadow-blue-500/5 bg-gradient-to-b from-blue-50/20 to-white"
                      : "border-slate-200 hover:border-slate-300/80 hover:shadow-md"
                  }`}
                  onClick={() => onSelectProduct(product)}
                >
                  {/* FEATURED ACCENT TAG */}
                  {product.is_featured && (
                    <div className="absolute top-3 left-3 bg-blue-600 border border-blue-400/20 text-white text-[8px] font-black uppercase tracking-widest py-1 px-2 rounded-lg flex items-center gap-1 shadow-lg z-10 select-none">
                      <Sparkles size={8} /> Featured
                    </div>
                  )}

                  {/* CONDITION STATUS BADGE */}
                  <div className={`absolute top-3 right-3 z-10 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg text-white select-none shadow-md ${
                    product.condition === 'New' ? 'bg-emerald-650' : 'bg-slate-700'
                  }`}>
                    {product.condition}
                  </div>

                  {/* PRODUCT COVER IMAGE */}
                  <div className="w-full aspect-[4/3] relative overflow-hidden bg-slate-100 border-b border-slate-100">
                    <img
                      src={product.image}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {!product.available && (
                      <div className="absolute inset-0 bg-white/90 backdrop-blur-[1px] flex items-center justify-center font-black text-[10px] text-rose-600 uppercase tracking-widest">
                        Out of Stock
                      </div>
                    )}
                  </div>

                  {/* DETAILS BODY */}
                  <div className="p-4 flex flex-col justify-between flex-grow text-left">
                    <div>
                      <h3 className="font-bold text-slate-800 text-xs truncate max-w-full">
                        {product.title}
                      </h3>
                      <p className="text-blue-600 font-extrabold text-xs font-mono mt-1">
                        {product.price}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-[10px] text-slate-500">
                      <span className="font-bold uppercase tracking-wider text-[8px] text-slate-400">{product.category}</span>
                      <span className="flex items-center gap-1 max-w-full text-[10px] font-bold text-slate-600 font-sans">
                        🔥 {product.click_count} clicks
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* FLOATING UNIVERSAL PLUS (+) BUTTON */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          id="btn-universal-add"
          onClick={handleAddProductClick}
          className="w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full shadow-2xl flex items-center justify-center text-white cursor-pointer active:scale-90 hover:scale-105 transition-all duration-150 relative border-4 border-white"
        >
          <span className="text-2xl font-light leading-none">+</span>
          {restrictToVerified && currentUser?.status !== "active" && !currentUser?.is_admin && (
            <span className="absolute -top-1 -right-1 bg-blue-600 text-[8px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white uppercase text-white shadow-md">
              💎
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
