import React, { useEffect, useState } from 'react';
import { supabaseApi } from '../services/api';
import { OrderItem, Session, StoreOrder } from '../types';

interface OrdersViewProps {
  session: Session;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ session, showToast }) => {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await supabaseApi<StoreOrder[]>(
        `store_orders?store_id=eq.${session.store.id}&order=created_date.desc`
      );
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load orders:', err);
      showToast('خطأ أثناء تحميل الطلبات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [session.store.id]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await supabaseApi(`orders?id=eq.${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
      );
      showToast('تم تحديث حالة الطلب بنجاح ✅', 'success');
    } catch (err) {
      console.error('Failed to update order status:', err);
      showToast('حدث خطأ أثناء تحديث حالة الطلب', 'error');
    }
  };

  const renderDeliveryBadge = (type: string) => {
    switch (type) {
      case 'current':
        return <span className="badge badge-blue">توصيل حالي</span>;
      case 'scheduled':
        return <span className="badge badge-yellow">توصيل مجدول</span>;
      case 'pickup':
        return <span className="badge badge-gray">استلام من المتجر</span>;
      default:
        return <span className="badge badge-gray">{type || '—'}</span>;
    }
  };

  const renderOrderItems = (items: OrderItem[]) => {
    if (!items || !items.length) {
      return <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">—</span>;
    }
    return items.map((item, idx) => {
      const qty = item.quantity || 1;
      const name = item.product_name || 'منتج';
      return (
        <div key={idx} className="text-xs mb-1.5 flex flex-wrap items-center gap-1">
          <span className="font-bold text-[var(--md-sys-color-primary)]">×{qty}</span>
          <span>{name}</span>
          {item.size && (
            <span className="badge badge-gray text-[10px] px-1.5 py-0.5">{item.size}</span>
          )}
          {item.color && (
            <span className="badge badge-blue text-[10px] px-1.5 py-0.5">{item.color}</span>
          )}
        </div>
      );
    });
  };

  const filteredOrders = statusFilter
    ? orders.filter((o) => o.status === statusFilter)
    : orders;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--md-sys-color-on-surface)]">
            الطلبات
          </h1>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-1">
            إدارة وتحديث حالات طلبات الزبائن
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-medium)] px-4 py-2.5 text-sm text-[var(--md-sys-color-on-surface)] outline-none cursor-pointer"
        >
          <option value="">كل الحالات</option>
          <option value="pending">معلق</option>
          <option value="confirmed">مؤكد</option>
          <option value="delivering">جاري التوصيل</option>
          <option value="delivered">تم التوصيل</option>
          <option value="cancelled">ملغي</option>
        </select>
      </div>

      <div className="card bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-extra-large)] p-6">
        <div className="tbl-wrap overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--md-sys-color-outline-variant)]">
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">#</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">العميل</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الهاتف</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">نوع التوصيل</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">المنتجات</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">المبلغ</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الحالة</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-4">
                    <div className="skeleton h-12 w-full rounded-md"></div>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[var(--md-sys-color-on-surface-variant)]">
                    <div className="flex flex-col items-center gap-2">
                      <span className="ms-icon text-4xl opacity-60">shopping_cart</span>
                      <p>لا توجد طلبات لمتجرك في القائمة</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o, idx) => (
                  <tr
                    key={o.id}
                    className="border-b border-[var(--md-sys-color-outline-variant)] last:border-b-0 hover:bg-[var(--md-sys-color-surface-container-highest)] transition-colors"
                  >
                    <td className="p-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                      #{String(idx + 1).padStart(3, '0')}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-[var(--md-sys-color-on-surface)]">
                        {o.customer_name}
                      </div>
                      <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-0.5">
                        {o.customer_address || ''}
                      </div>
                    </td>
                    <td className="p-4 text-xs dir-ltr text-right">
                      {o.customer_phone}
                    </td>
                    <td className="p-4">{renderDeliveryBadge(o.delivery_type)}</td>
                    <td className="p-4 min-w-[180px]">
                      {renderOrderItems(o.store_items)}
                    </td>
                    <td className="p-4 font-extrabold whitespace-nowrap">
                      {(o.store_total || 0).toLocaleString('ar-IQ')} د.ع
                    </td>
                    <td className="p-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                        className="bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-2.5 py-1.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none cursor-pointer focus:border-[var(--md-sys-color-primary)]"
                      >
                        <option value="pending">معلق</option>
                        <option value="confirmed">مؤكد</option>
                        <option value="delivering">جاري التوصيل</option>
                        <option value="delivered">تم التوصيل</option>
                        <option value="cancelled">ملغي</option>
                      </select>
                    </td>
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
