import React from 'react';
import { ActiveTab, Session } from '../types';

interface SidebarProps {
  session: Session;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  session,
  activeTab,
  onSelectTab,
  onLogout,
  isOpenMobile,
  onCloseMobile,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: string; section: 'main' | 'system' }[] = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: 'dashboard', section: 'main' },
    { id: 'products', label: 'المنتجات', icon: 'inventory_2', section: 'main' },
    { id: 'orders', label: 'الطلبات', icon: 'shopping_cart', section: 'main' },
    { id: 'banners', label: 'البنرات', icon: 'view_carousel', section: 'main' },
    { id: 'settings', label: 'إعدادات المتجر', icon: 'settings', section: 'system' },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 right-0 w-[var(--sidebar-w)] h-screen bg-[var(--md-sys-color-surface-container-low)] flex flex-col z-50 p-3 border-l border-[var(--md-sys-color-outline-variant)] transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-3 pb-6">
          <div className="text-lg font-black text-[var(--md-sys-color-on-surface)] truncate">
            {session.store.name || 'متجر جديد'}
          </div>
          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-0.5">
            {session.manager.username}
          </div>
          <span className="inline-block bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] rounded-[var(--md-sys-shape-corner-small)] px-2 py-0.5 text-[11px] font-semibold mt-2.5">
            مدير المتجر
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-1">
          <div className="text-[11px] font-bold text-[var(--md-sys-color-on-surface-variant)] px-4 pt-4 pb-2 tracking-wider">
            الرئيسية
          </div>

          {navItems
            .filter((item) => item.section === 'main')
            .map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-[var(--md-sys-shape-corner-full)] text-sm font-medium transition-colors cursor-pointer text-right ${
                    isActive
                      ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] font-bold'
                      : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-highest)] hover:text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  <span className="ms-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}

          <div className="text-[11px] font-bold text-[var(--md-sys-color-on-surface-variant)] px-4 pt-4 pb-2 tracking-wider">
            النظام
          </div>

          {navItems
            .filter((item) => item.section === 'system')
            .map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-[var(--md-sys-shape-corner-full)] text-sm font-medium transition-colors cursor-pointer text-right ${
                    isActive
                      ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] font-bold'
                      : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-highest)] hover:text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  <span className="ms-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>

        <div className="pt-3 border-t border-[var(--md-sys-color-outline-variant)]">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-[var(--md-sys-shape-corner-full)] text-sm font-semibold text-[var(--md-sys-color-error)] hover:bg-[var(--md-sys-color-error-container)] hover:text-[var(--md-sys-color-on-error-container)] transition-colors cursor-pointer bg-none border-none text-right"
          >
            <span className="ms-icon">logout</span>
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
};
