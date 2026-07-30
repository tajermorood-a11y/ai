import React, { useEffect, useState } from 'react';
import { supabaseApi } from '../services/api';
import { Banner, Session } from '../types';
import { ImageUploader } from './ImageUploader';

interface BannersViewProps {
  session: Session;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export const BannersView: React.FC<BannersViewProps> = ({ session, showToast }) => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState({
    image_url: '',
    title: '',
    link: '',
    sort_order: 0,
    active: true,
  });
  const [saving, setSaving] = useState<boolean>(false);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const data = await supabaseApi<Banner[]>(
        `banners?store_id=eq.${session.store.id}&order=sort_order.asc`
      );
      setBanners(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load banners:', err);
      showToast('خطأ أثناء تحميل البنرات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, [session.store.id]);

  const handleOpenModal = (banner: Banner | null = null) => {
    setEditingBanner(banner);
    if (banner) {
      setFormData({
        image_url: banner.image_url || '',
        title: banner.title || '',
        link: banner.link || '',
        sort_order: banner.sort_order ?? 0,
        active: banner.active ?? true,
      });
    } else {
      setFormData({
        image_url: '',
        title: '',
        link: '',
        sort_order: 0,
        active: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBanner(null);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image_url) {
      showToast('يرجى اختيار صورة للبنر', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        image_url: formData.image_url,
        title: formData.title.trim(),
        link: formData.link.trim(),
        sort_order: parseInt(formData.sort_order.toString(), 10) || 0,
        store_id: session.store.id,
        active: formData.active,
      };

      if (editingBanner?.id) {
        await supabaseApi(`banners?id=eq.${editingBanner.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        showToast('تم تحديث البنر بنجاح ✅', 'success');
      } else {
        await supabaseApi('banners', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('تمت إضافة البنر بنجاح ✅', 'success');
      }

      handleCloseModal();
      loadBanners();
    } catch (err) {
      console.error('Save banner error:', err);
      showToast('حدث خطأ أثناء حفظ البنر', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (!window.confirm('هل أنت تأكد من رغبتك في حذف هذا البنر؟')) return;

    try {
      await supabaseApi(`banners?id=eq.${id}`, {
        method: 'DELETE',
        prefer: 'return=minimal',
      });
      showToast('تم حذف البنر', 'success');
      loadBanners();
    } catch (err) {
      console.error('Delete banner error:', err);
      showToast('حدث خطأ أثناء حذف البنر', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--md-sys-color-on-surface)]">
            البنرات الإعلانية
          </h1>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-1">
            إدارة البنرات الإعلانية والتنقلات في واجهة المتجر
          </p>
        </div>
        <button
          onClick={() => handleOpenModal(null)}
          className="bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:brightness-110 border-none rounded-[var(--md-sys-shape-corner-full)] px-6 py-3 text-sm font-bold cursor-pointer transition-all flex items-center gap-2 shadow-md"
        >
          <span className="ms-icon">add</span>
          <span>إضافة بنر</span>
        </button>
      </div>

      <div className="card bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-extra-large)] p-6">
        <div className="tbl-wrap overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--md-sys-color-outline-variant)]">
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الصورة</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">العنوان</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الترتيب</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الحالة</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-4">
                    <div className="skeleton h-12 w-full rounded-md"></div>
                  </td>
                </tr>
              ) : banners.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[var(--md-sys-color-on-surface-variant)]">
                    <div className="flex flex-col items-center gap-2">
                      <span className="ms-icon text-4xl opacity-60">view_carousel</span>
                      <p>لا توجد بنرات إعلانية حتى الآن</p>
                    </div>
                  </td>
                </tr>
              ) : (
                banners.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-[var(--md-sys-color-outline-variant)] last:border-b-0 hover:bg-[var(--md-sys-color-surface-container-highest)] transition-colors"
                  >
                    <td className="p-4">
                      {b.image_url ? (
                        <img
                          src={b.image_url}
                          alt={b.title || 'Banner'}
                          className="h-12 max-w-[120px] rounded-[var(--md-sys-shape-corner-medium)] object-cover shadow-xs"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-16 h-12 rounded-[var(--md-sys-shape-corner-medium)] bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface-variant)] flex items-center justify-center">
                          <span className="ms-icon">image</span>
                        </div>
                      )}
                    </td>
                    <td className="p-4 font-bold text-[var(--md-sys-color-on-surface)]">
                      {b.title || '—'}
                    </td>
                    <td className="p-4 font-mono font-bold">
                      {b.sort_order ?? 0}
                    </td>
                    <td className="p-4">
                      <span className={`badge ${b.active ? 'badge-green' : 'badge-gray'}`}>
                        {b.active ? 'نشط' : 'مخفي'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenModal(b)}
                          className="bg-transparent text-[var(--md-sys-color-primary)] border border-[var(--md-sys-color-outline)] rounded-full px-3 py-1.5 text-xs hover:bg-[var(--md-sys-color-surface-container-high)] cursor-pointer transition-colors flex items-center gap-1"
                          title="تعديل"
                        >
                          <span className="ms-icon text-sm">edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(b.id)}
                          className="bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)] border-none rounded-full px-3 py-1.5 text-xs hover:brightness-110 cursor-pointer transition-colors flex items-center gap-1"
                          title="حذف"
                        >
                          <span className="ms-icon text-sm">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Banner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[var(--md-sys-color-surface-container-high)] rounded-[var(--md-sys-shape-corner-extra-large)] p-6 sm:p-8 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl animate-modal-pop">
            <h3 className="text-xl font-bold mb-6 text-[var(--md-sys-color-on-surface)]">
              {editingBanner ? 'تعديل البنر' : 'إضافة بنر جديد'}
            </h3>

            <form onSubmit={handleSaveBanner} className="space-y-4">
              <ImageUploader
                prefix="banner"
                label="صورة البنر *"
                initialUrl={formData.image_url}
                onImageUploaded={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
                onImageRemoved={() => setFormData((prev) => ({ ...prev, image_url: '' }))}
                onError={(msg) => showToast(msg, 'error')}
                placeholderText="اسحب صورة البنر هنا أو اضغط للرفع"
                recommendedDimensions="الأبعاد المقترحة: 1200×400px"
              />

              <div>
                <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                  العنوان
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="عنوان البنر (مثال: تنزيلات الصيف 50%)"
                  className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                  الرابط عند الضغط
                </label>
                <input
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] dir-ltr text-right"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                    الترتيب
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.sort_order}
                    onChange={(e) =>
                      setFormData({ ...formData, sort_order: parseInt(e.target.value, 10) || 0 })
                    }
                    placeholder="0"
                    className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)]"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      className="w-5 h-5 accent-[var(--md-sys-color-primary)] rounded cursor-pointer"
                    />
                    <span className="text-sm font-semibold">تفعيل البنر (نشط)</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-transparent text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline)] rounded-[var(--md-sys-shape-corner-full)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--md-sys-color-surface-container-highest)] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:brightness-110 disabled:opacity-50 border-none rounded-[var(--md-sys-shape-corner-full)] px-6 py-2.5 text-sm font-bold cursor-pointer transition-all flex items-center gap-2 shadow-md"
                >
                  {saving ? <span className="spinner"></span> : 'حفظ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
