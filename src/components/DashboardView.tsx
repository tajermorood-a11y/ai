import React, { useEffect, useState } from 'react';
import { supabaseApi } from '../services/api';
import { Product, Session, StoreOrder } from '../types';

interface DashboardViewProps {
  session: Session;
  onNavigateToOrders: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ session, onNavigateToOrders }) => {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [productCount, setProductCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const [ordersDisplay, setOrdersDisplay] = useState<number>(0);
  const [productsDisplay, setProductsDisplay] = useState<number>(0);
  const [pendingDisplay, setPendingDisplay] = useState<number>(0);
  const [revenueDisplay, setRevenueDisplay] = useState<number>(0);

  const dateString = new Date().toLocaleDateString('ar-IQ', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const storeId = session.store?.id;
      if (!storeId) return;

      const [productsRes, ordersRes] = await Promise.all([
        supabaseApi<Product[]>(`products?store_id=eq.${storeId}&select=id`),
        supabaseApi<StoreOrder[]>(`store_orders?store_id=eq.${storeId}&order=created_date.desc`),
      ]);

      const storeOrders = Array.isArray(ordersRes) ? ordersRes : [];
      const products = Array.isArray(productsRes) ? productsRes : [];

      setOrders(storeOrders);
      setProductCount(products.length);

      const pendingCount = storeOrders.filter((o) => o.status === 'pending').length;
      const totalRevenue = storeOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + (parseFloat(o.store_total as any) || 0), 0);

      animateValue(setOrdersDisplay, storeOrders.length);
      animateValue(setProductsDisplay, products.length);
      animateValue(setPendingDisplay, pendingCount);
      animateValue(setRevenueDisplay, Math.round(totalRevenue));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const animateValue = (setter: React.Dispatch<React.SetStateAction<number>>, target: number) => {
    if (target === 0) {
      setter(0);
      return;
    }
    let current = 0;
    const steps = 30;
    const increment = target / steps;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setter(target);
        clearInterval(interval);
      } else {
        setter(Math.round(current));
      }
    }, 25);
  };

  useEffect(() => {
    loadData();
  }, [session.store?.id]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-yellow">معلق</span>;
      case 'confirmed':
        return <span className="badge badge-blue">مؤكد</span>;
      case 'delivering':
        return <span className="badge badge-blue">بالطريق</span>;
      case 'delivered':
        return <span className="badge badge-green">تم</span>;
      case 'cancelled':
        return <span className="badge badge-red">ملغي</span>;
      default:
        return <span className="badge badge-gray">{status || '—'}</span>;
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--md-sys-color-on-surface)]">
            لوحة التحكم
          </h1>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-1">
            {dateString}
          </p>
        </div>
        <button
          onClick={loadData}
          className="btn btn-outline btn-sm flex items-center gap-1.5"
          title="تحديث البيانات"
        >
          <span className="ms-icon text-base">refresh</span>
          <span>تحديث</span>
        </button>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Orders */}
        <div className="stat-card green bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-large)] p-5 transition-transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-[var(--md-sys-color-surface-container-high)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] flex items-center justify-center mb-3">
            <span className="ms-icon">shopping_bag</span>
          </div>
          <div className="text-3xl font-extrabold leading-tight">
            {ordersDisplay.toLocaleString('ar-IQ')}
          </div>
          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-2">
            إجمالي الطلبات
          </div>
        </div>

        {/* Total Products */}
        <div className="stat-card blue bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-large)] p-5 transition-transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-[var(--md-sys-color-surface-container-high)] bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)] flex items-center justify-center mb-3">
            <span className="ms-icon">inventory</span>
          </div>
          <div className="text-3xl font-extrabold leading-tight">
            {productsDisplay.toLocaleString('ar-IQ')}
          </div>
          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-2">
            المنتجات
          </div>
        </div>

        {/* Pending Orders */}
        <div className="stat-card orange bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-large)] p-5 transition-transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-[var(--md-sys-color-surface-container-high)] bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] flex items-center justify-center mb-3">
            <span className="ms-icon">pending_actions</span>
          </div>
          <div className="text-3xl font-extrabold leading-tight">
            {pendingDisplay.toLocaleString('ar-IQ')}
          </div>
          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-2">
            طلبات معلقة
          </div>
        </div>

        {/* Revenue */}
        <div className="stat-card red bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-large)] p-5 transition-transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-[var(--md-sys-color-surface-container-high)] bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)] flex items-center justify-center mb-3">
            <span className="ms-icon">payments</span>
          </div>
          <div className="text-3xl font-extrabold leading-tight">
            {revenueDisplay.toLocaleString('ar-IQ')}
          </div>
          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-2">
            الإيرادات (د.ع)
          </div>
        </div>
      </div>

      {/* Recent Orders Card */}
      <div className="card bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-extra-large)] p-6">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <h2 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">
            آخر الطلبات
          </h2>
          <button
            onClick={onNavigateToOrders}
            className="btn btn-outline btn-sm text-xs"
          >
            عرض الكل
          </button>
        </div>

        <div className="tbl-wrap overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--md-sys-color-outline-variant)]">
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">العميل</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الهاتف</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">المبلغ</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الحالة</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-4">
                    <div className="skeleton h-12 w-full rounded-md"></div>
                  </td>
                </tr>
              ) : recentOrders.length === 0 ? (
                <tr>
                  <colSpan className="5" />
                  <td colSpan={5} className="py-12 text-center text-[var(--md-sys-color-on-surface-variant)]">
                    <div className="flex flex-col items-center gap-2">
                      <span className="ms-icon text-4xl opacity-60">remove_shopping_cart</span>
                      <p>لا توجد طلبات حتى الآن</p>
                    </div>
                  </td>
                </tr>
              ) : (
                recentOrders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-[var(--md-sys-color-outline-variant)] last:border-b-0 hover:bg-[var(--md-sys-color-surface-container-highest)] transition-colors"
                  >
                    <td className="p-4 font-semibold text-[var(--md-sys-color-on-surface)]">
                      {o.customer_name}
                    </td>
                    <td className="p-4 dir-ltr text-right text-xs">
                      {o.customer_phone}
                    </td>
                    <td className="p-4 font-bold">
                      {(o.store_total || 0).toLocaleString('ar-IQ')} د.ع
                    </td>
                    <td className="p-4">{getStatusBadge(o.status)}</td>
                    <td className="p-4 text-xs text-[var(--md-sys-color-on-surface-variant)] whitespace-nowrap">
                      {formatDate(o.created_date)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
