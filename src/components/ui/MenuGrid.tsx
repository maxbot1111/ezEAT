import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Search } from 'lucide-react';
import { useMenu } from '../../context/MenuContext';
import { useCart } from '../../context/CartContext';
import { MenuCategory } from '../../types';
import Input from '../ui/Input';

const CATEGORIES: MenuCategory[] = ['Snacks', 'Meals', 'Beverages'];

const MenuGrid = () => {
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { menu } = useMenu();
  const { cart, addToCart, removeFromCart } = useCart();
  const [imagesLoaded, setImagesLoaded] = useState<Record<string, boolean>>({});

  const filteredMenu = menu.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleImageLoad = (id: string) => {
    setImagesLoaded(prev => ({ ...prev, [id]: true }));
  };

  return (
    <div className="pb-32 px-4 pt-6">
      {/* Search Bar */}
      <div className="mb-6 sticky top-4 z-20">
        <Input 
          placeholder="Search for food..." 
          icon={<Search className="w-5 h-5" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="shadow-md bg-white/80"
        />
      </div>

      {/* Category Pills */}
      <div className="flex space-x-3 overflow-x-auto no-scrollbar mb-6 pb-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setActiveCategory('All')}
          className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
            activeCategory === 'All' 
              ? 'bg-midnight-900 text-white shadow-md' 
              : 'bg-white text-midnight-600 border border-midnight-100'
          }`}
        >
          All Items
        </motion.button>
        {CATEGORIES.map(category => (
          <motion.button
            key={category}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveCategory(category)}
            className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
              activeCategory === category 
                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' 
                : 'bg-white text-midnight-600 border border-midnight-100'
            }`}
          >
            {category}
          </motion.button>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredMenu.map((item, index) => {
          const cartItem = cart.find(c => c.id === item.id);
          const quantity = cartItem ? cartItem.quantity : 0;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-[1.5rem] pb-4 shadow-premium border border-slate-100 flex flex-col h-full relative"
            >
              {/* Image Container */}
              <div className="relative h-32 w-full bg-slate-50 overflow-visible shrink-0 rounded-t-[1.5rem] z-10">
                <div className="absolute inset-0 rounded-t-[1.5rem] overflow-hidden">
                  {!imagesLoaded[item.id] && (
                    <div className="absolute inset-0 bg-slate-100 animate-pulse" />
                  )}
                  <img 
                    src={item.imageUrl} 
                    alt={item.name}
                    onLoad={() => handleImageLoad(item.id)}
                    className={`w-full h-full object-cover transition-opacity duration-300 ${imagesLoaded[item.id] ? 'opacity-100' : 'opacity-0'}`}
                  />
                  {/* Subtle gradient for text visibility if needed */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  
                  {!item.isAvailable && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold font-display">Sold Out</span>
                    </div>
                  )}
                  {item.popular && (
                    <div className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                      Bestseller
                    </div>
                  )}
                </div>

                {/* Overlapping Add Button */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 z-20">
                  {quantity > 0 ? (
                    <div className="w-full bg-white text-amber-600 font-bold uppercase text-sm py-1.5 rounded-xl shadow-md border border-slate-100 flex items-center justify-between px-2">
                      <button onClick={() => removeFromCart(item.id)} className="w-6 h-6 flex items-center justify-center hover:bg-slate-50 rounded-lg"><Minus className="w-3 h-3" /></button>
                      <span>{quantity}</span>
                      <button onClick={() => addToCart(item)} className="w-6 h-6 flex items-center justify-center hover:bg-slate-50 rounded-lg"><Plus className="w-3 h-3" /></button>
                    </div>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      disabled={!item.isAvailable}
                      className="w-full bg-white text-amber-600 font-display font-extrabold uppercase text-xs tracking-wider py-2 rounded-xl shadow-md border border-slate-100 flex items-center justify-center disabled:opacity-50"
                      onClick={() => addToCart(item)}
                    >
                      ADD <Plus className="w-3 h-3 ml-1 stroke-[3px]" />
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="pt-7 px-3 flex flex-col items-center text-center">
                <h3 className="font-display font-bold text-slate-800 text-sm leading-tight mb-1">{item.name}</h3>
                <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed mb-2">{item.description}</p>
                <span className="font-bold text-slate-900">₹{item.price}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default MenuGrid;
