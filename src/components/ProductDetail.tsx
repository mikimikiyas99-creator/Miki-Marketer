import React, { useEffect, useState } from "react";
import { Product } from "../types";
import { ArrowLeft, MessageSquare, PhoneCall, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onIncrementClick: (id: number) => void;
  currentUser_username?: string;
  key?: string;
}

export default function ProductDetail({
  product,
  onBack,
  onIncrementClick,
  currentUser_username = "@miki_buyer",
}: ProductDetailProps) {
  const [hasSendQuery, setHasSendQuery] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "seller"; text: string; time: string }>>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const imagesList = product.images && product.images.length > 0 ? product.images : [product.image];

  // Increment clicks (passive analytics tracking) immediately on load!
  useEffect(() => {
    onIncrementClick(product.id);
  }, [product.id]);

  // Handle "Is this available?" bubble trigger
  const handleAvailabilityCheck = () => {
    if (hasSendQuery) return;
    setHasSendQuery(true);
    
    // Add User's question
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [
      ...prev,
      {
        sender: "user",
        text: `Salam ${product.seller_username}, is the "${product.title}" listed for ${product.price} still available?`,
        time: timeNow
      }
    ]);

    // Simulate Seller response with dynamic timer
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setChatMessages(prev => [
        ...prev,
        {
          sender: "seller",
          text: `Salam! Yes, the "${product.title}" is still available! It is in pristine ${product.condition} condition. Do you want to meet up for inspection or should I reserve it for you?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* NAV / ACTIONS PANEL */}
      <div className="flex items-center gap-3 mb-5 text-left">
        <button
          onClick={onBack}
          className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 hover:text-slate-900 transition-all active:scale-95 cursor-pointer border border-slate-200"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <span className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">{product.category} Market</span>
          <h2 className="text-sm text-slate-700 font-extrabold">Product Details</h2>
        </div>
      </div>

      {/* CORE DISPLAY CARD */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-md mb-6">
        {/* Cover / Banner image */}
        <div className="w-full h-72 md:h-80 relative bg-slate-100 group">
          <img
            src={imagesList[activeImageIndex] || product.image}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
          
          {/* Multi-image thumbnail selector overlay */}
          {imagesList.length > 1 && (
            <div className="absolute top-4 right-4 flex gap-1.5 z-10 bg-slate-900/45 backdrop-blur-md p-1.5 rounded-xl border border-white/10 shadow-lg">
              {imagesList.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-all ${
                    activeImageIndex === i ? "border-blue-500 scale-105" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Quick indicator dots */}
          {imagesList.length > 1 && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-1 z-10 bg-black/30 px-2.5 py-1 rounded-full backdrop-blur-sm">
              {imagesList.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    activeImageIndex === i ? "bg-white scale-110" : "bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          )}

          <div className="absolute bottom-5 left-5 right-5 flex justify-between items-end text-left z-10">
            <div>
              <span className={`inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md text-white mb-2 shadow-sm ${
                product.condition === 'New' ? 'bg-emerald-600 border border-emerald-500/20' : 'bg-slate-800 border border-slate-700/30'
              }`}>
                {product.condition}
              </span>
              <h1 className="text-xl md:text-2xl font-black text-white leading-tight drop-shadow">
                {product.title}
              </h1>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] text-slate-350 uppercase tracking-wider font-extrabold block mb-0.5">Price</span>
              <span className="text-base md:text-md font-extrabold font-mono text-blue-405 drop-shadow">
                {product.price}
              </span>
            </div>
          </div>
        </div>

        {/* METRICS ROW (CUSTOMER VIEWS ACTIVE ACCENT) */}
        <div className="bg-slate-50 px-5 py-3.5 flex justify-between items-center text-xs text-slate-650 border-b border-slate-200">
          <span className="flex items-center gap-1.5 font-bold text-slate-700">
            👤 Seller: <strong className="text-blue-600">{product.seller_username}</strong>
          </span>
          <span className="bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-blue-100">
            🔥 {product.click_count} customer clicks
          </span>
        </div>


        {/* INNER DETAILS */}
        <div className="p-5 text-left">
          {/* Description */}
          <div className="mb-6">
            <h3 className="text-xs uppercase text-slate-400 font-extrabold tracking-wider mb-2">Description</h3>
            <p className="text-sm text-slate-600 leading-relaxed font-normal whitespace-pre-wrap">
              {product.description || "The seller did not provide any description details for this marketplace listing."}
            </p>
          </div>

          {/* Technical Specs Panel */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs uppercase text-slate-400 font-extrabold tracking-wider mb-2.5">Specifications</h3>
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl flex flex-col">
                    <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wide">{key}</span>
                    <span className="text-xs text-slate-800 mt-0.5 font-bold">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACTION FORMS ROW */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* IS THIS AVAILABLE ACTION BUTTON */}
              <button
                id="btn-is-available"
                onClick={handleAvailabilityCheck}
                disabled={hasSendQuery}
                className={`w-full py-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 active:scale-95 ${
                  hasSendQuery
                    ? "bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed animate-pulse"
                    : "bg-emerald-600 hover:bg-emerald-550 text-white shadow-md hover:shadow-emerald-600/10"
                }`}
              >
                {hasSendQuery ? (
                  <>
                    <Check size={14} /> Message Sent
                  </>
                ) : (
                  <>
                    <MessageSquare size={14} /> Is this available?
                  </>
                )}
              </button>

              {/* DIRECT CONTACT BUTTON */}
              <a
                id="btn-contact-seller"
                href={`https://t.me/${product.seller_username.replace("@", "")}`}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all shadow-md hover:shadow-blue-500/10 border border-blue-500/10 focus:outline-none"
              >
                <PhoneCall size={14} /> Contact Seller ({product.seller_username})
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* CHAT SIMULATOR (Only if they clicked availability check) */}
      <AnimatePresence>
        {chatMessages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-white rounded-3xl border border-slate-200 p-5 shadow-md text-left"
          >
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 mb-4 text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-500">
                💬 Simulated Telegram Chat
              </span>
              <span className="text-[9px] text-blue-600 uppercase tracking-widest bg-blue-50 border border-blue-105 px-2.5 py-1 rounded-full font-black">
                Bot Active
              </span>
            </div>

            <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col max-w-[85%] ${
                    msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  }`}
                >
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-blue-600 text-white rounded-tr-none shadow-sm"
                        : "bg-slate-100 text-slate-800 border border-slate-200 rounded-tl-none shadow-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 font-mono font-medium">{msg.time}</span>
                </div>
              ))}

              {isTyping && (
                <div className="mr-auto max-w-[70%] items-start">
                  <div className="bg-slate-150 text-slate-500 p-3.5 rounded-2xl rounded-tl-none border border-slate-200 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
