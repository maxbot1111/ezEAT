import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MobileNativeHandler = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    // 1. Handle Status Bar
    const setupStatusBar = async () => {
      try {
        await StatusBar.setOverlaysWebView({ overlay: true });
        
        // Dynamic status bar style based on user role/theme
        if (user?.role === 'admin') {
          await StatusBar.setStyle({ style: Style.Dark });
        } else {
          await StatusBar.setStyle({ style: Style.Light });
        }
      } catch (e) {
        console.warn('StatusBar not available', e);
      }
    };

    setupStatusBar();

    // 2. Handle Hardware Back Button
    const backButtonListener = App.addListener('backButton', (data: { canGoBack: boolean }) => {
      if (location.pathname === '/login' || location.pathname === '/' || 
          location.pathname === '/student' || location.pathname === '/faculty' || 
          location.pathname === '/admin') {
        // If on a root page, minimize the app
        App.exitApp();
      } else {
        // Otherwise go back in history
        navigate(-1);
      }
    });

    return () => {
      backButtonListener.then((l: any) => l.remove());
    };
  }, [navigate, location, user]);

  return null; // This is a logic-only component
};

export default MobileNativeHandler;
