import React, { createContext, useContext, useState, ReactNode } from 'react';
import { MenuItem } from '../types';
import { MOCK_MENU } from '../mockData';

interface MenuContextType {
  menu: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  toggleItemAvailability: (id: string) => void;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const MenuProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [menu, setMenu] = useState<MenuItem[]>(MOCK_MENU);

  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `m${menu.length + 1}_${Date.now()}`,
    };
    setMenu([newItem, ...menu]);
  };

  const toggleItemAvailability = (id: string) => {
    setMenu(menu.map(item => 
      item.id === id ? { ...item, isAvailable: !item.isAvailable } : item
    ));
  };

  return (
    <MenuContext.Provider value={{ menu, addMenuItem, toggleItemAvailability }}>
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
