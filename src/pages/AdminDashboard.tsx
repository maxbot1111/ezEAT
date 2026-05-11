import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, TrendingUp, Package, CheckCircle2, Clock, BarChart3, UtensilsCrossed, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import { useMenu } from '../context/MenuContext';
import { OrderStatus, MenuCategory } from '../types';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { adminOrders, updateOrderStatus } = useOrder();
  const { addMenuItem } = useMenu();
  const [activeTab, setActiveTab] = useState<'incoming' | 'ready' | 'analytics' | 'menu'>('incoming');

  // Form State for new menu item
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'Snacks' as MenuCategory, desc: '', img: '' });

  const incomingOrders = adminOrders.filter(o => o.status === 'placed' || o.status === 'preparing');
  const readyOrders = adminOrders.filter(o => o.status === 'ready');
  const completedOrders = adminOrders.filter(o => o.status === 'collected');

  const todayRevenue = adminOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  // Analytics mock data derived from orders
  const revenueByCategory = adminOrders.reduce((acc, order) => {
    order.items.forEach(item => {
      acc[item.category] = (acc[item.category] || 0) + (item.price * item.quantity);
    });
    return acc;
  }, {} as Record<string, number>);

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
    });
    setNewItem({ name: '', price: '', category: 'Snacks', desc: '', img: '' });
    alert("Dish added successfully!");
  };

  const getStatusColor = (status: OrderStatus) => {
    switch(status) {
      case 'placed': return 'bg-midnight-800 text-midnight-300 border-midnight-600';
      case 'preparing': return 'bg-amber-900/40 text-amber-500 border-amber-700/50';
      case 'ready': return 'bg-emerald-900/40 text-emerald-500 border-emerald-700/50';
      default: return 'bg-midnight-800 text-midnight-400 border-midnight-700';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-midnight-950 text-slate-100 pb-20"
    >
      {/* Header */}
      <header className="px-4 py-6 border-b border-midnight-800 flex justify-between items-center bg-midnight-950 sticky top-0 z-30">
        <div>
          <h1 className="text-xl font-bold text-white">Tap2Eat Admin</h1>
          <p className="text-sm text-midnight-400">High-Velocity Fulfillment</p>
        </div>
        <button 
          onClick={logout}
          className="w-10 h-10 bg-midnight-900 rounded-full flex items-center justify-center text-midnight-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Tabs */}
      <div className="px-4 py-4 flex space-x-2 overflow-x-auto no-scrollbar border-b border-midnight-900">
        {[
          { id: 'incoming', label: `Incoming (${incomingOrders.length})`, icon: Package },
          { id: 'ready', label: `Ready (${readyOrders.length})`, icon: CheckCircle2 },
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id ? 'bg-amber-500 text-midnight-950' : 'bg-midnight-900 text-midnight-400 hover:bg-midnight-800'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="px-4 pt-4 space-y-4">
        <AnimatePresence mode="wait">
          
          {/* Incoming & Ready Queue Tab */}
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
                    className={`w-full py-3 rounded-xl font-bold flex items-center justify-center transition-colors ${
                      order.status === 'placed' 
                        ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' 
                        : order.status === 'preparing'
                        ? 'bg-amber-500 text-midnight-950 hover:bg-amber-600'
                        : 'bg-emerald-500 text-white hover:bg-emerald-600'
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
              <div className="bg-midnight-900 rounded-2xl p-6 border border-midnight-800">
                <div className="flex items-center space-x-2 text-midnight-400 mb-2">
                  <TrendingUp className="w-5 h-5" />
                  <span className="text-sm font-medium uppercase tracking-wider">Total Daily Revenue</span>
                </div>
                <p className="text-4xl font-black text-amber-500 mb-2">₹{todayRevenue}</p>
                <p className="text-xs text-emerald-500 bg-emerald-500/10 inline-block px-2 py-1 rounded font-bold">+14% vs yesterday</p>
              </div>

              <div className="bg-midnight-900 rounded-2xl p-6 border border-midnight-800">
                <h3 className="font-bold text-lg mb-4">Revenue by Category</h3>
                <div className="space-y-4">
                  {['Snacks', 'Meals', 'Beverages'].map(cat => {
                    const rev = revenueByCategory[cat] || 0;
                    const maxRev = Math.max(...Object.values(revenueByCategory), 1);
                    const percentage = Math.max((rev / maxRev) * 100, 5); // min 5% for visual

                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-midnight-200">{cat}</span>
                          <span className="font-bold text-white">₹{rev}</span>
                        </div>
                        <div className="w-full h-3 bg-midnight-950 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            className={`h-full ${cat === 'Meals' ? 'bg-blue-500' : cat === 'Snacks' ? 'bg-amber-500' : 'bg-purple-500'}`}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
              
              <div className="bg-midnight-900 rounded-2xl p-6 border border-midnight-800">
                <h3 className="font-bold text-lg mb-4">Peak Hours (Orders)</h3>
                <div className="flex items-end justify-between h-32 pt-4">
                  {[10, 40, 30, 80, 60, 20, 10].map((val, i) => (
                    <div key={i} className="flex flex-col items-center w-8">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${val}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        className="w-full bg-emerald-500/50 rounded-t-sm"
                      />
                      <span className="text-[10px] text-midnight-500 mt-2">{i+8}a</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Manage Menu Tab */}
          {activeTab === 'menu' && (
            <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="bg-midnight-900 rounded-2xl p-6 border border-midnight-800 mb-6">
                <h3 className="font-bold text-lg mb-4 flex items-center">
                  <Plus className="w-5 h-5 mr-2 text-amber-500" />
                  Add New Dish
                </h3>
                <form onSubmit={handleAddItem} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-midnight-400 uppercase mb-1">Dish Name</label>
                    <input required value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="w-full bg-midnight-950 border border-midnight-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" placeholder="e.g. Masala Dosa" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-midnight-400 uppercase mb-1">Price (₹)</label>
                      <input required type="number" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} className="w-full bg-midnight-950 border border-midnight-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" placeholder="50" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-midnight-400 uppercase mb-1">Category</label>
                      <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value as MenuCategory})} className="w-full bg-midnight-950 border border-midnight-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none appearance-none">
                        <option value="Snacks">Snacks</option>
                        <option value="Meals">Meals</option>
                        <option value="Beverages">Beverages</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-midnight-400 uppercase mb-1">Image URL (Optional)</label>
                    <input value={newItem.img} onChange={e => setNewItem({...newItem, img: e.target.value})} className="w-full bg-midnight-950 border border-midnight-800 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none text-sm" placeholder="https://unsplash.com/..." />
                  </div>
                  <button type="submit" className="w-full bg-amber-500 text-midnight-950 font-bold rounded-xl py-3 mt-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-transform">
                    Add to Menu
                  </button>
                </form>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
