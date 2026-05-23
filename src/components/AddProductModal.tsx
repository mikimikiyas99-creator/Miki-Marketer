import React, { useState, useEffect } from "react";
import { Product, User, PlatformSettings } from "../types";
import { X, Send, Tag, UploadCloud } from "lucide-react";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (productData: Partial<Product>) => void;
  currentUser: User | null;
  categories: string[];
  settings?: PlatformSettings;
}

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

export default function AddProductModal({
  isOpen,
  onClose,
  onSubmit,
  currentUser,
  categories = ["Phones", "Laptops", "Shoes"],
  settings,
}: AddProductModalProps) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Phones");
  const [condition, setCondition] = useState<"New" | "Used">("New");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [inputUrl, setInputUrl] = useState("");
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (categories && categories.length > 0 && !categories.includes(category)) {
      setCategory(categories[0]);
    }
  }, [categories]);

  useEffect(() => {
    // Generate intelligent default specs & image preset when category changes
    const preset = (settings?.category_presets && settings.category_presets[category]) || CATEGORY_PRESETS[category];
    if (preset) {
      setSpecs(preset.specs);
      setImages([preset.image]);
    } else {
      setSpecs({});
      setImages([]);
    }
  }, [category, settings]);

  if (!isOpen || !currentUser) return null;

  const handleSpecChange = (key: string, value: string) => {
    setSpecs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleMultipleImageFiles = (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith("image/"));
    if (validFiles.length === 0) {
      alert("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }

    const currentCount = images.length;
    const remainingSlots = 4 - currentCount;
    if (remainingSlots <= 0) {
      alert("You have already uploaded 4 photos (maximum limit).");
      return;
    }

    const filesToUpload = validFiles.slice(0, remainingSlots);
    if (validFiles.length > remainingSlots) {
      alert(`Limit exceeded. You can upload up to 4 photos. Only the first ${remainingSlots} photo(s) will be added.`);
    }

    filesToUpload.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages((prev) => {
            if (prev.length >= 4) return prev;
            return [...prev, event.target!.result as string];
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files) {
      handleMultipleImageFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleMultipleImageFiles(Array.from(e.target.files));
    }
  };

  const handleAddUrl = () => {
    const trimmed = inputUrl.trim();
    if (!trimmed) return;
    if (images.length >= 4) {
      alert("You have already uploaded 4 photos (maximum limit).");
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setInputUrl("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Parse numeric price e.g. "45000 ETB" or "45,000"
    const parsedNumeric = parseInt(price.replace(/[^0-9]/g, "")) || 0;
    const finalFormattedPrice = price.toLowerCase().includes("etb") 
      ? price 
      : parsedNumeric === 0 
      ? price 
      : `${parsedNumeric.toLocaleString()} ETB`;

    const finalImages = images.length > 0 ? images : [CATEGORY_PRESETS[category]?.image];

    onSubmit({
      title,
      price: finalFormattedPrice,
      priceNumeric: parsedNumeric,
      category,
      condition,
      description,
      image: finalImages[0],
      images: finalImages,
      specs,
      seller_id: currentUser.id,
      seller_username: `@${currentUser.username}`,
    });

    // Reset fields on submit
    setTitle("");
    setPrice("");
    setDescription("");
    setImages([]);
    setInputUrl("");
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
      {/* Backdrop overlay */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal card wrapper */}
      <div className="relative bg-white w-full max-w-md p-6 rounded-2xl border border-slate-200 shadow-2xl z-10 overflow-y-auto max-h-[90vh]">
        {/* Header toolbar */}
        <div className="flex justify-between items-center mb-4 pb-3.5 border-b border-slate-200">
          <div className="flex items-center gap-1.5">
            <Tag size={18} className="text-blue-600 animate-pulse" />
            <h2 className="font-extrabold text-slate-900 text-sm uppercase tracking-wide">Publish Market Listing</h2>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg transition-all active:scale-95 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
          
          {/* Title */}
          <div>
            <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Product Title</label>
            <input
              type="text"
              id="input-product-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 focus:bg-white transition-all"
              placeholder="e.g. iPhone 13 Pro Max"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Category selection */}
            <div>
              <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Category</label>
              <select
                id="select-product-category"
                value={category || (categories[0] || "Phones")}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-2.5 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 focus:bg-white transition-all uppercase font-semibold tracking-wider"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    🏷️ {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition toggle button */}
            <div>
              <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Condition</label>
              <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs text-slate-800">
                <button
                  type="button"
                  onClick={() => setCondition("New")}
                  className={`py-1 rounded-lg text-center font-bold transition-all cursor-pointer ${
                    condition === "New" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  New
                </button>
                <button
                  type="button"
                  onClick={() => setCondition("Used")}
                  className={`py-1 rounded-lg text-center font-bold transition-all cursor-pointer ${
                    condition === "Used" ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Used
                </button>
              </div>
            </div>
          </div>

          {/* Pricing Row */}
          <div className="grid grid-cols-1 gap-2">
            <div>
              <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Listing Price (ETB)</label>
              <input
                type="text"
                id="input-product-price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-mono focus:bg-white transition-all"
                placeholder="e.g., 45,000"
                required
              />
            </div>
                   {/* Cover photo choice dragging/file zone */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] uppercase text-slate-500 font-bold block">Product Photos (Max 4)</label>
              <span className="text-[9px] text-slate-400 font-medium italic">Upload up to 4 images</span>
            </div>
            
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-all relative ${
                dragActive 
                  ? "border-blue-500 bg-blue-50" 
                  : "border-slate-200 bg-slate-50 hover:bg-slate-100/50"
              }`}
            >
              <input
                type="file"
                id="file-upload-input"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              
              <label
                htmlFor="file-upload-input"
                className="cursor-pointer flex flex-col items-center justify-center py-2"
              >
                <UploadCloud size={24} className="text-slate-400 mb-1" />
                <span className="text-xs font-bold text-slate-700">Drag & drop your files here, or <span className="text-blue-600 underline cursor-pointer">upload</span></span>
                <span className="text-[9px] text-slate-400 mt-1">Supports JPG, PNG, WEBP (Max 4 photos)</span>
              </label>
            </div>

            {/* Render selected multiple thumbnails */}
            {images.length > 0 && (
              <div className="mt-3">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-black block mb-1.5">
                  Selected Photos ({images.length}/4) - drag/upload or click add URL
                </span>
                <div className="flex flex-wrap gap-2">
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 flex-shrink-0 group"
                    >
                      <img
                        src={img}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-0.5 right-0.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-0.5 shadow-md active:scale-90 transition-transform"
                        title="Remove photo"
                      >
                        <X size={10} />
                      </button>
                      {idx === 0 && (
                        <div className="absolute bottom-0 inset-x-0 bg-blue-600 text-[7px] font-black text-center text-white py-0.5 uppercase tracking-widest">
                          Main
                        </div>
                      )}
                    </div>
                  ))}
                  {images.length < 4 && (
                    <label
                      htmlFor="file-upload-input"
                      className="w-16 h-16 border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors bg-white hover:bg-slate-50"
                    >
                      <span className="text-xs font-black text-slate-400">+</span>
                      <span className="text-[8px] text-slate-400 font-black uppercase">Add</span>
                    </label>
                  )}
                </div>
              </div>
            )}

            {/* URL input fallback with Add button */}
            <div className="mt-3.5">
              <label className="text-[9px] uppercase text-slate-400 font-bold block mb-1">Add Photo by URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="flex-grow bg-slate-50 border border-slate-200 px-3 py-2 text-[10px] rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 font-mono focus:bg-white transition-all flex-grow"
                  placeholder="Paste URL e.g., https://unsplash.com/..."
                />
                <button
                  type="button"
                  onClick={handleAddUrl}
                  disabled={images.length >= 4}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-150 px-3.5 rounded-xl text-[10px] font-black uppercase active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Add URL
                </button>
              </div>
            </div>
          </div>   </div>

          {/* Specs Auto fields panel */}
          {Object.keys(specs).length > 0 && (
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-black block mb-2 font-sans">Specifications Preset</span>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(specs).map(([key, val]) => (
                  <div key={key}>
                    <label className="text-[9px] uppercase text-slate-400 block mb-0.5 capitalize">{key}</label>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => handleSpecChange(key, e.target.value)}
                      className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-[10px] rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400 font-medium"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Details & Contact notes</label>
            <textarea
              id="input-product-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl h-16 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-sans focus:bg-white transition-all"
              placeholder="Provide a description, warranty details, contact notes..."
            />
          </div>

          <button
            type="submit"
            id="btn-submit-product"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md hover:shadow-blue-500/10 cursor-pointer active:scale-95 transition-all text-center border border-blue-500/10"
          >
            <Send size={12} /> Publish Listing
          </button>
        </form>
      </div>
    </div>
  );
}
