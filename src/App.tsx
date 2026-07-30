import React, { useEffect, useState } from 'react';
import { BannersView } from './components/BannersView';
import { DashboardView } from './components/DashboardView';
import { Login } from './components/Login';
import { OrdersView } from './components/OrdersView';
import { ProductsView } from './components/ProductsView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';
import { ActiveTab, Session, Store } from './types';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string | null; type: 'success' | 'error' }>({
    message: null,
    type: 'success',
  });

  useEffect(() => {
    const saved = localStorage.getItem('sm_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.manager && parsed.store) {
          setSession(parsed);
        } else {
          localStorage.removeItem('sm_session');
        }
      } catch {
        localStorage.removeItem('sm_session');
      }
    }
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast({ message: null, type: 'success' });
    }, 3200);
  };

  const handleLoginSuccess = (newSession: Session) => {
    setSession(newSession);
    setActiveTab('dashboard');
    showToast(`مرحباً بك، ${newSession.manager.username} 👋`, 'success');
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem('sm_session');
    setIsMobileMenuOpen(false);
  };

  const handleUpdateStore = (updatedStore: Store) => {
    if (!session) return;
    const updatedSession: Session = {
      ...session,
      store: updatedStore,
    };
    setSession(updatedSession);
    localStorage.setItem('sm_session', JSON.stringify(updatedSession));
  };

  if (!session) {
    return (
      <main dir="rtl" className="min-h-screen bg-[var(--md-sys-color-background)] font-sans">
        <Login onLoginSuccess={handleLoginSuccess} />
        <Toast message={toast.message} type={toast.type} />
      </main>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[var(--md-sys-color-background)] text-[var(--md-sys-color-on-background)] font-sans">
      <Sidebar
        session={session}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="md:mr-[var(--sidebar-w)] min-h-screen p-4 sm:p-8">
        {/* Mobile top bar */}
        <div className="flex items-center gap-3 mb-6 md:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="w-10 h-10 rounded-[var(--md-sys-shape-corner-medium)] bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] flex items-center justify-center cursor-pointer"
            title="القائمة"
          >
            <span className="ms-icon">menu</span>
          </button>
          <span className="font-bold text-base text-[var(--md-sys-color-on-surface)] truncate">
            {session.store.name}
          </span>
        </div>

        {/* View switching */}
        {activeTab === 'dashboard' && (
          <DashboardView
            session={session}
            onNavigateToOrders={() => setActiveTab('orders')}
          />
        )}

        {activeTab === 'products' && (
          <ProductsView session={session} showToast={showToast} />
        )}

        {activeTab === 'orders' && (
          <OrdersView session={session} showToast={showToast} />
        )}

        {activeTab === 'banners' && (
          <BannersView session={session} showToast={showToast} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            session={session}
            onUpdateStore={handleUpdateStore}
            showToast={showToast}
          />
        )}
      </div>

      <Toast message={toast.message} type={toast.type} />
    </div>
  );
}
