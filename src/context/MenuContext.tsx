import React, { createContext, useContext, useState, ReactNode } from 'react';
import { MenuItem } from '../types';
import { MOCK_MENU } from '../mockData';

interface MenuContextType {
  menu: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  updateMenuItemImage: (id: string, newImageUrl: string) => Promise<void>;
  toggleItemAvailability: (id: string) => void;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const MenuProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [menu, setMenu] = useState<MenuItem[]>(MOCK_MENU);

  const addMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `m${menu.length + 1}_${Date.now()}`,
    };
    setMenu([newItem, ...menu]);
    
    try {
      const res = await fetch('/api/add-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: newItem })
      });
      if (!res.ok) throw new Error('Failed to persist new item');
    } catch (e) {
      console.error(e);
      alert('Failed to save the new item to source code.');
    }
  };

  const toggleItemAvailability = (id: string) => {
    setMenu(menu.map(item => 
      item.id === id ? { ...item, isAvailable: !item.isAvailable } : item
    ));
  };

  const deleteMenuItem = async (id: string) => {
    setMenu(menu.filter(item => item.id !== id));
    
    try {
      const res = await fetch('/api/delete-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (!res.ok) throw new Error('Failed to persist item deletion');
    } catch (e) {
      console.error(e);
      alert('Failed to delete item from source code.');
    }
  };

  const updateMenuItemImage = async (id: string, newImageUrl: string) => {
    // 1. Optimistic UI update
    setMenu(menu.map(item => 
      item.id === id ? { ...item, imageUrl: newImageUrl } : item
    ));

    // 2. Persist to source code via custom Vite API
    try {
      const res = await fetch('/api/update-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, imageUrl: newImageUrl })
      });
      if (!res.ok) throw new Error('Failed to persist image update');
    } catch (e) {
      console.error(e);
      alert('Failed to save image to source code.');
    }
  };

  return (
    <MenuContext.Provider value={{ menu, addMenuItem, deleteMenuItem, updateMenuItemImage, toggleItemAvailability }}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (context === undefined) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};
