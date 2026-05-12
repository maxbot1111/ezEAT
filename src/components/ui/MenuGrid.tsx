import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Star } from 'lucide-react';
import { useMenu } from '../../context/MenuContext';
import { useCart } from '../../context/CartContext';
import { MenuCategory } from '../../types';

const CATEGORY_IMAGES: Record<MenuCategory | 'All', { url: string, label: string }> = {
  'All': { url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=200&q=80', label: 'All Items' },
  'Snacks': { url: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=200&q=80', label: 'Snacks' },
  'Meals': { url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80', label: 'Meals' },
  'Beverages': { url: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=200&q=80', label: 'Beverages' }
};

const CATEGORIES: MenuCategory[] = ['Snacks', 'Meals', 'Beverages'];

const MenuGrid = () => {
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'All'>('All');
  const [showPureVeg, setShowPureVeg] = useState(false);
  const { menu } = useMenu();
  const { cart, addToCart, removeFromCart } = useCart();
  const [imagesLoaded, setImagesLoaded] = useState<Record<string, boolean>>({});

  const filteredMenu = menu.filter(item => {
    const categoryMatch = activeCategory === 'All' || item.category === activeCategory;
    const vegMatch = showPureVeg ? item.isVeg !== false : true;
    return categoryMatch && vegMatch;
  });

  const handleImageLoad = (id: string) => {
    setImagesLoaded(prev => ({ ...prev, [id]: true }));
  };

  return (
    <div className="pb-32 px-0 pt-8 bg-transparent">
      
      {/* Categories */}
      <div className="px-6 mb-8">
        <h2 className="text-2xl font-display font-black text-slate-900 tracking-tight mb-6">Explore Menu</h2>
        <div className="flex space-x-3 overflow-x-auto no-scrollbar pb-2">
          {['All', ...CATEGORIES].map((cat) => {
            const category = cat as MenuCategory | 'All';
            const isActive = activeCategory === category;
            
            return (
              <motion.button
                key={category}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveCategory(category)}
                className={`px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-sm whitespace-nowrap flex items-center space-x-2 ${
                  isActive 
                    ? 'bg-brand-primary-600 text-white shadow-prism scale-105' 
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'
                }`}
              >
                <span>{category}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Filter & Options */}
      <div className="px-6 mb-8 flex items-center justify-between">
         <div className="flex items-center space-x-4">
           <h2 className="text-lg font-display font-bold text-slate-900">Popular Dishes</h2>
         </div>
         
         <div 
           onClick={() => setShowPureVeg(!showPureVeg)}
           className={`flex items-center cursor-pointer px-4 py-2 rounded-2xl border transition-all ${
             showPureVeg 
               ? 'bg-brand-secondary-50 border-brand-secondary-200 text-brand-secondary-700' 
               : 'bg-white border-slate-100 text-slate-500 shadow-sm'
           }`}
         >
           <div className={`w-3 h-3 border flex items-center justify-center rounded-sm mr-2 ${showPureVeg ? 'border-brand-secondary-600' : 'border-slate-300'}`}>
             <div className={`w-1.5 h-1.5 rounded-full ${showPureVeg ? 'bg-brand-secondary-600' : 'bg-transparent'}`}></div>
           </div>
           <span className="text-xs font-black uppercase tracking-widest">Veg Only</span>
         </div>
      </div>

      {/* Prism Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6">
        {filteredMenu.map((item, index) => {
          const cartItem = cart.find(c => c.id === item.id);
          const quantity = cartItem ? cartItem.quantity : 0;
          const isVeg = item.isVeg !== false;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-[2.5rem] p-5 shadow-prism border border-slate-100/50 relative overflow-hidden group hover:shadow-2xl transition-shadow"
            >
              <div className="flex space-x-5">
                {/* Image Section */}
                <div className="relative w-32 h-32 shrink-0">
                  <div className="w-full h-full rounded-[2rem] overflow-hidden bg-slate-50 relative shadow-inner">
                    {!imagesLoaded[item.id] && (
                      <div className="absolute inset-0 bg-slate-100 animate-pulse" />
                    )}
                    <img 
                      src={item.imageUrl} 
                      alt={item.name}
                      onLoad={() => handleImageLoad(item.id)}
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${imagesLoaded[item.id] ? 'opacity-100' : 'opacity-0'}`}
                    />
                    {item.popular && (
                      <div className="absolute top-2 left-2 bg-brand-primary-600 text-white text-[8px] font-black px-2 py-1 rounded-full shadow-lg uppercase tracking-widest">
                        Elite
                      </div>
                    )}
                  </div>
                </div>

                {/* Content Section */}
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className={`w-3.5 h-3.5 border flex items-center justify-center rounded-sm ${isVeg ? 'border-brand-secondary-600' : 'border-brand-accent-600'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-brand-secondary-600' : 'bg-brand-accent-600'}`}></div>
                      </div>
                      <div className="flex items-center text-[10px] font-black text-brand-secondary-600 bg-brand-secondary-50 px-2 py-0.5 rounded-full">
                        <Star className="w-2.5 h-2.5 fill-current mr-1" />
                        {item.popular ? '4.8' : '4.2'}
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-display font-black text-slate-900 leading-tight mb-1 group-hover:text-brand-primary-600 transition-colors">{item.name}</h3>
                    <p className="text-[10px] text-slate-400 font-medium line-clamp-2 leading-relaxed mb-2 uppercase tracking-tighter">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-auto">
                    <p className="text-xl font-display font-black text-slate-900">₹{item.price}</p>
                    
                    {/* Add to Cart Control */}
                    <div className="relative">
                      {quantity > 0 ? (
                        <div className="bg-brand-primary-600 text-white rounded-2xl flex items-center px-2 py-1.5 shadow-prism">
                          <button 
                            onClick={() => removeFromCart(item.id)} 
                            className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-xl transition-colors"
                          >
                            <Minus className="w-4 h-4 stroke-[3px]" />
                          </button>
                          <span className="w-8 text-center text-sm font-black">{quantity}</span>
                          <button 
                            onClick={() => addToCart(item)} 
                            className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-xl transition-colors"
                          >
                            <Plus className="w-4 h-4 stroke-[3px]" />
                          </button>
                        </div>
                      ) : (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          disabled={!item.isAvailable}
                          onClick={() => addToCart(item)}
                          className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-2xl shadow-xl hover:bg-brand-primary-600 hover:shadow-prism transition-all disabled:opacity-50"
                        >
                          Add
                        </motion.button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default MenuGrid;
