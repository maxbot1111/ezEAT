import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, OrderStatus, MenuCategory } from '../types';

interface OrderContextType {
  orders: Order[];
  placeOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  cancelOrder: (orderId: string) => void;
  adminOrders: Order[]; // For the admin dashboard
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial orders from localStorage or seed with mock history
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('tap2eat_orders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Convert ISO strings back to Date objects
        return parsed.map((o: any) => ({ ...o, timestamp: new Date(o.timestamp) }));
      } catch (e) {
        console.error("Failed to parse saved orders", e);
      }
    }
    
    // Seed with mock history for demonstration
    const seeded: Order[] = [];
    const categories: MenuCategory[] = ['Snacks', 'Meals', 'Beverages'];
    
    for (let i = 0; i < 5; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Random number of orders per day (5 to 15)
      const dailyCount = 5 + Math.floor(Math.random() * 10);
      for (let j = 0; j < dailyCount; j++) {
        const hour = 9 + Math.floor(Math.random() * 10); // Between 9 AM and 7 PM
        const timestamp = new Date(date);
        timestamp.setHours(hour, Math.floor(Math.random() * 60));
        
        seeded.push({
          id: `seed-${i}-${j}`,
          userId: 'test-user',
          items: [{ 
            id: 'm1', 
            name: 'Mock Item', 
            price: 50, 
            category: categories[Math.floor(Math.random() * 3)], 
            quantity: 1, 
            imageUrl: '', 
            isVeg: true,
            description: 'Mock item description',
            isAvailable: true
          }],
          totalAmount: 50 + Math.floor(Math.random() * 200),
          status: 'collected',
          timestamp: timestamp,
          tokenNumber: Math.floor(Math.random() * 1000).toString(),
          paymentMethod: 'campus',
          orderType: 'dine_in'
        });
      }
    }
    return seeded;
  });

  // Save to localStorage whenever orders change
  useEffect(() => {
    localStorage.setItem('tap2eat_orders', JSON.stringify(orders));
  }, [orders]);

  // Live Queue Simulation Effect
  useEffect(() => {
    // Only run if there are active orders to process
    const hasActiveOrders = orders.some(o => o.status === 'placed' || o.status === 'preparing');
    if (!hasActiveOrders) return;

    const intervalId = setInterval(() => {
      setOrders((prevOrders) => {
        return prevOrders.map(order => {
          if (order.status === 'collected' || order.status === 'ready') return order;

          let newWaitTime = (order.estimatedWaitTime || 0) - 1;
          let newQueuePosition = order.queuePosition;
          let newStatus: OrderStatus = order.status;

          // Simulate queue position and wait time decreasing slightly
          if (newWaitTime <= 0) {
            newWaitTime = 0;
            newQueuePosition = 0;
          } else if (newWaitTime % 2 === 0) {
            newQueuePosition = Math.max(1, (order.queuePosition || 2) - 1);
          }

          return {
            ...order,
            estimatedWaitTime: newWaitTime,
            queuePosition: newQueuePosition,
            status: newStatus,
          };
        });
      });
    }, 10000); // Update every 10 seconds (simulating WebSocket)

    return () => clearInterval(intervalId);
  }, [orders]); // Depend on orders so it re-evaluates when orders change

  const placeOrder = (order: Order) => {
    const newOrder = {
      ...order,
      tokenNumber: order.tokenNumber || `T${orders.length + 1}`,
      status: 'placed' as OrderStatus,
      queuePosition: order.priorityLane ? 1 : Math.floor(Math.random() * 10) + 5,
      estimatedWaitTime: order.priorityLane ? 3 : Math.floor(Math.random() * 15) + 10,
    };
    setOrders((prev) => [newOrder, ...prev]);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  return (
    <OrderContext.Provider value={{ orders, placeOrder, updateOrderStatus, cancelOrder, adminOrders: orders }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};
