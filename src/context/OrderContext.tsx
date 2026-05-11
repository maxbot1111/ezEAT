import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, OrderStatus } from '../types';

interface OrderContextType {
  orders: Order[];
  placeOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  cancelOrder: (orderId: string) => void;
  adminOrders: Order[]; // For the admin dashboard
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);

  // Live Queue Simulation Effect for ALL active orders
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

          // Simulate status changes based on time
          if (newWaitTime <= 0) {
            newWaitTime = 0;
            newQueuePosition = 0;
            newStatus = 'ready';
          } else if (newWaitTime < 5 && order.status === 'placed') {
            newStatus = 'preparing';
            newQueuePosition = Math.max(1, (order.queuePosition || 2) - 1);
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
