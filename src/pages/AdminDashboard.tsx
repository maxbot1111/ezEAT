import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, TrendingUp, Package, CheckCircle2, Clock, BarChart3, UtensilsCrossed, Plus, Trash2, ImagePlus, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import { useMenu } from '../context/MenuContext';
import { OrderStatus, MenuCategory } from '../types';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { adminOrders, updateOrderStatus } = useOrder();
  const { menu, addMenuItem, deleteMenuItem, updateMenuItemImage } = useMenu();
  const [activeTab, setActiveTab] = useState<'incoming' | 'ready' | 'analytics' | 'menu'>('incoming');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const incomingOrders = adminOrders.filter(o => o.status === 'placed' || o.status === 'preparing');
  const readyOrders = adminOrders.filter(o => o.status === 'ready');
  
  // Analytics filtering (with safety check)
  const analyticsOrders = adminOrders.filter(o => {
    try {
      const d = new Date(o.timestamp);
      return !isNaN(d.getTime()) && d.toISOString().split('T')[0] === selectedDate;
    } catch (e) {
      return false;
    }
  });
  const totalRevenue = analyticsOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  // Revenue by Category for selected date
  const revenueByCategory = analyticsOrders.reduce((acc, order) => {
    order.items.forEach(item => {
      acc[item.category] = (acc[item.category] || 0) + (item.price * item.quantity);
    });
    return acc;
  }, {} as Record<string, number>);

  // Peak Hour Calculation (Derive from analyticsOrders)
  const getPeakHourData = () => {
    // 8 AM to 8 PM (12 buckets)
    const buckets = Array.from({ length: 13 }, (_, i) => {
      const h = i + 8;
      const ampm = h >= 12 ? 'p' : 'a';
      const label = (h > 12 ? h - 12 : h) + ampm;
      return { hour: h, label, count: 0 };
    });

    analyticsOrders.forEach(order => {
      const hour = new Date(order.timestamp).getHours();
      if (hour >= 8 && hour <= 20) {
        buckets[hour - 8].count++;
      }
    });

    return buckets;
  };

  const peakHourData = getPeakHourData();

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleStatusChange = (orderId: string, currentStatus: OrderStatus) => {
    if (currentStatus === 'placed') updateOrderStatus(orderId, 'preparing');
    else if (currentStatus === 'preparing') updateOrderStatus(orderId, 'ready');
    else if (currentStatus === 'ready') updateOrderStatus(orderId, 'collected');
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name || !newItem.price) return;
    addMenuItem({
      name: newItem.name,
      price: parseInt(newItem.price),
      category: newItem.category,
      description: newItem.desc || 'A delicious new addition.',
      imageUrl: newItem.img || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400&h=300',
      isAvailable: true,
      isVeg: newItem.isVeg,
    });
    setNewItem({ name: '', price: '', category: 'Snacks', desc: '', img: '', isVeg: true });
    alert("Dish added successfully!");
  };

  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'Snacks' as MenuCategory, desc: '', img: '', isVeg: true });

  const getStatusColor = (status: OrderStatus) => {
    switch(status) {
      case 'placed': return 'bg-slate-800 text-slate-300 border-slate-600';
      case 'preparing': return 'bg-brand-primary-900/40 text-brand-primary-400 border-brand-primary-700/50';
      case 'ready': return 'bg-brand-secondary-900/40 text-brand-secondary-400 border-brand-secondary-700/50';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-midnight-950 text-slate-100 pb-20"
    >
      <header className="px-4 py-6 border-b border-midnight-800 flex justify-between items-center bg-midnight-950 sticky top-0 z-30">
        <div>
          <h1 className="text-xl font-bold text-white">ezEAT Admin</h1>
          <p className="text-sm text-midnight-400">High-Velocity Fulfillment</p>
        </div>
        <button 
          onClick={logout}
          className="w-10 h-10 bg-midnight-900 rounded-full flex items-center justify-center text-midnight-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <div className="px-4 py-4 flex space-x-2 overflow-x-auto no-scrollbar border-b border-slate-800">
        {[
          { id: 'incoming', label: `Incoming (${incomingOrders.length})`, icon: Package },
          { id: 'ready', label: `Ready (${readyOrders.length})`, icon: CheckCircle2 },
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === tab.id ? 'bg-brand-primary-600 text-white shadow-prism' : 'bg-slate-900 text-slate-500 hover:bg-slate-800'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="px-4 pt-4 space-y-4">
        <AnimatePresence mode="wait">
          
          {(activeTab === 'incoming' || activeTab === 'ready') && (
            <motion.div key="queue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              {(activeTab === 'incoming' ? incomingOrders : readyOrders).map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`rounded-2xl p-4 border relative overflow-hidden ${
                    order.priorityLane ? 'bg-purple-900/20 border-purple-800/50' : 'bg-midnight-900 border-midnight-800'
                  }`}
                >
                  {order.priorityLane && (
                    <div className="absolute top-0 right-0 bg-purple-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                      Priority
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">Token: {order.tokenNumber}</h3>
                      <p className="text-xs text-midnight-400 flex items-center mt-1">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusColor(order.status)}`}>
                      {order.status}
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <span className="text-midnight-200"><span className="text-midnight-400 font-bold mr-2">{item.quantity}x</span> {item.name}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => handleStatusChange(order.id, order.status)}
                    className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center transition-all ${
                      order.status === 'placed' 
                        ? 'bg-brand-primary-500/10 text-brand-primary-400 hover:bg-brand-primary-500/20 border border-brand-primary-500/20' 
                        : order.status === 'preparing'
                        ? 'bg-brand-primary-600 text-white shadow-prism hover:bg-brand-primary-700'
                        : 'bg-brand-secondary-600 text-white shadow-prism hover:bg-brand-secondary-700'
                    }`}
                  >
                    {order.status === 'placed' && 'Start Preparing'}
                    {order.status === 'preparing' && <><CheckCircle2 className="w-5 h-5 mr-2" /> Mark as Ready</>}
                    {order.status === 'ready' && 'Confirm Collected'}
                  </button>
                </motion.div>
              ))}
              
              {((activeTab === 'incoming' && incomingOrders.length === 0) || (activeTab === 'ready' && readyOrders.length === 0)) && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-midnight-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-8 h-8 text-midnight-600" />
                  </div>
                  <p className="text-midnight-500 font-medium">No orders in this queue.</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              
              {/* Pro Date Selection Header */}
              <div className="bg-slate-900 rounded-[2rem] p-4 border border-slate-800 flex items-center justify-between shadow-2xl">
                <button 
                  onClick={handlePrevDay}
                  className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-brand-primary-600 transition-all active:scale-90"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                
                <div 
                  onClick={() => {
                    if (dateInputRef.current) {
                      if ('showPicker' in HTMLInputElement.prototype) {
                        dateInputRef.current.showPicker();
                      } else {
                        dateInputRef.current.click();
                      }
                    }
                  }}
                  className="relative group flex-1 flex flex-col items-center cursor-pointer py-2 px-4 rounded-xl hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center space-x-2 text-brand-primary-400 mb-0.5">
                    <Calendar className="w-3 h-3" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Selected Date</span>
                  </div>
                  <h3 className="text-lg font-display font-black text-white tracking-tight">
                    {new Date(selectedDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </h3>
                  <input 
                    ref={dateInputRef}
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="absolute inset-0 opacity-0 pointer-events-none"
                  />
                </div>

                <button 
                  onClick={handleNextDay}
                  className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-brand-primary-600 transition-all active:scale-90"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-slate-800 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary-600/10 rounded-full blur-3xl -mr-10 -mt-10" />
                <div className="flex items-center space-x-2 text-slate-500 mb-2 relative z-10">
                  <TrendingUp className="w-5 h-5 text-brand-primary-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Revenue for {selectedDate === new Date().toISOString().split('T')[0] ? 'Today' : selectedDate}</span>
                </div>
                <p className="text-5xl font-display font-black text-white mb-2 relative z-10">₹{totalRevenue}</p>
                <div className="flex items-center space-x-2 relative z-10">
                  <span className="text-[10px] text-brand-secondary-400 bg-brand-secondary-500/10 px-2 py-1 rounded-lg font-black uppercase tracking-widest">
                    {analyticsOrders.length} Orders
                  </span>
                  <p className="text-[10px] text-slate-500 font-bold">AVG ₹{analyticsOrders.length ? Math.floor(totalRevenue / analyticsOrders.length) : 0} PER ORDER</p>
                </div>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-slate-800 shadow-2xl">
                <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 px-1 border-l-4 border-brand-primary-600 pl-4">Sales by Category</h3>
                <div className="space-y-6">
                  {['Snacks', 'Meals', 'Beverages'].map(cat => {
                    const rev = revenueByCategory[cat] || 0;
                    const maxRev = Math.max(...Object.values(revenueByCategory), 1);
                    const percentage = (rev / maxRev) * 100;

                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-2 px-1">
                          <span className="font-black text-slate-400 uppercase tracking-widest">{cat}</span>
                          <span className="font-black text-white">₹{rev}</span>
                        </div>
                        <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden shadow-inner">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1.5, ease: 'easeOut' }}
                            className={`h-full rounded-full shadow-lg ${
                              cat === 'Meals' ? 'bg-brand-primary-600' : 
                              cat === 'Snacks' ? 'bg-brand-secondary-500' : 
                              'bg-brand-accent-500'
                            }`}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
              
              <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest border-l-4 border-brand-secondary-500 pl-4">Peak Activity (Hourly)</h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-brand-secondary-500 rounded-full" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Order Count</span>
                  </div>
                </div>

                <div className="relative h-64 w-full">
                  {/* Chart Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between py-1">
                    {[0, 1, 2, 3, 4].map(i => (
                      <div key={i} className="w-full border-t border-slate-800/50 relative">
                        <span className="absolute -left-6 -top-2 text-[8px] font-black text-slate-600 uppercase">
                          {Math.max(...peakHourData.map(d => d.count), 4) * (1 - i/4)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Chart Bars */}
                  <div className="absolute inset-0 flex items-end justify-between px-2 pt-4">
                    {peakHourData.map((bucket, i) => {
                      const maxCount = Math.max(...peakHourData.map(d => d.count), 4);
                      const percentage = (bucket.count / maxCount) * 100;
                      const height = Math.max(percentage, 2); // Visible even if 0

                      return (
                        <div key={i} className="flex flex-col items-center w-full group cursor-help relative h-full justify-end">
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 1, delay: i * 0.05 }}
                            className={`w-4/5 rounded-t-lg transition-all duration-300 relative ${
                              bucket.count === maxCount && bucket.count > 0 
                                ? 'bg-gradient-to-t from-brand-secondary-600 to-brand-secondary-400 shadow-prism-mint shadow-xl' 
                                : 'bg-gradient-to-t from-brand-primary-900 to-brand-primary-700 opacity-40 group-hover:opacity-80'
                            }`}
                          >
                            {/* Hover Value */}
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-slate-900 text-[10px] font-black px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-2xl pointer-events-none">
                              {bucket.count} Orders
                            </div>
                          </motion.div>
                          
                          {/* X-Axis Label */}
                          <div className="absolute -bottom-10 flex flex-col items-center">
                             <span className="text-[8px] font-black text-slate-600 uppercase tracking-tighter transform -rotate-45 origin-top mt-2">
                               {bucket.label}
                             </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="mt-16 text-center">
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Canteen Operations: 08:00 AM — 08:00 PM</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Manage Menu Tab */}
          {activeTab === 'menu' && (
            <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-slate-800 shadow-2xl mb-6">
                <h3 className="font-display font-black text-xl mb-6 flex items-center text-white tracking-tight uppercase">
                  <Plus className="w-6 h-6 mr-3 text-brand-primary-500" />
                  Add New Dish
                </h3>
                <form onSubmit={handleAddItem} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Dish Name</label>
                    <input required value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="w-full bg-slate-800 border-none rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-brand-primary-500 outline-none font-medium" placeholder="e.g. Masala Dosa" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Price (₹)</label>
                      <input required type="number" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} className="w-full bg-slate-800 border-none rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-brand-primary-500 outline-none font-medium" placeholder="50" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Category</label>
                      <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value as MenuCategory})} className="w-full bg-slate-800 border-none rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-brand-primary-500 outline-none appearance-none font-medium">
                        <option value="Snacks">Snacks</option>
                        <option value="Meals">Meals</option>
                        <option value="Beverages">Beverages</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Image URL</label>
                    <input value={newItem.img} onChange={e => setNewItem({...newItem, img: e.target.value})} className="w-full bg-slate-800 border-none rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-brand-primary-500 outline-none font-medium text-sm" placeholder="https://unsplash.com/..." />
                  </div>
                  <div className="flex items-center space-x-2 pt-2">
                    <input type="checkbox" id="isVeg" checked={newItem.isVeg} onChange={e => setNewItem({...newItem, isVeg: e.target.checked})} className="w-5 h-5 text-brand-secondary-500 rounded-lg border-none focus:ring-brand-secondary-500 bg-slate-800" />
                    <label htmlFor="isVeg" className="text-sm font-black text-brand-secondary-400 flex items-center uppercase tracking-widest cursor-pointer">
                      <div className="w-5 h-5 border-2 border-brand-secondary-500/50 flex items-center justify-center rounded-md mr-2">
                        <div className="w-2.5 h-2.5 bg-brand-secondary-500 rounded-full" />
                      </div>
                      Pure Veg Item
                    </label>
                  </div>
                  <button type="submit" className="w-full bg-brand-primary-600 text-white font-black uppercase tracking-widest text-xs py-5 rounded-2xl shadow-prism hover:bg-brand-primary-700 active:scale-[0.98] transition-all mt-4">
                    Add to Menu
                  </button>
                </form>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-slate-800 shadow-2xl">
                <h3 className="font-display font-black text-xl mb-8 flex items-center text-white tracking-tight uppercase">
                  <UtensilsCrossed className="w-6 h-6 mr-3 text-brand-secondary-500" />
                  Live Menu
                </h3>
                <div className="space-y-4">
                  {menu.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-slate-800 rounded-2xl border border-slate-700/50 hover:border-brand-primary-500/30 transition-all">
                      <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 rounded-xl bg-slate-900 overflow-hidden shrink-0 border border-slate-700">
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover opacity-90" />
                        </div>
                        <div>
                          <p className="font-black text-white text-base tracking-tight leading-none mb-1">{item.name}</p>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-black text-brand-primary-400 uppercase tracking-widest">₹{item.price}</span>
                            <span className="w-1 h-1 bg-slate-600 rounded-full" />
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => {
                            const newUrl = window.prompt('Enter new image URL for ' + item.name + ':', item.imageUrl);
                            if (newUrl && newUrl !== item.imageUrl) {
                              updateMenuItemImage(item.id, newUrl);
                            }
                          }}
                          className="w-10 h-10 rounded-xl bg-slate-900 text-brand-primary-400 flex items-center justify-center hover:bg-brand-primary-600 hover:text-white transition-all shadow-sm"
                          title="Edit Image"
                        >
                          <ImagePlus className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => {
                            if(window.confirm('Are you sure you want to delete this dish?')) {
                              deleteMenuItem(item.id);
                            }
                          }}
                          className="w-10 h-10 rounded-xl bg-slate-900 text-red-400 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all shadow-sm"
                          title="Delete Item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
