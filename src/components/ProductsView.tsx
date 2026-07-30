import React, { useEffect, useState } from 'react';
import { CATEGORIES } from '../config';
import { supabaseApi } from '../services/api';
import { Product, Session } from '../types';
import { ImageUploader } from './ImageUploader';

interface ProductsViewProps {
  session: Session;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({ session, showToast }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    sizes: '',
    colors: '',
    image_url: '',
  });
  const [saving, setSaving] = useState<boolean>(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await supabaseApi<Product[]>(
        `products?store_id=eq.${session.store.id}&order=created_date.desc`
      );
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load products:', err);
      showToast('خطأ أثناء تحميل المنتجات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [session.store.id]);

  const handleOpenModal = (product: Product | null = null) => {
    setEditingProduct(product);
    if (product) {
      setFormData({
        name: product.name || '',
        price: product.price ? product.price.toString() : '',
        category: product.category || '',
        description: product.description || '',
        sizes: (product.sizes || []).join(', '),
        colors: (product.colors || []).join(', '),
        image_url: product.image_url || '',
      });
    } else {
      setFormData({
        name: '',
        price: '',
        category: '',
        description: '',
        sizes: '',
        colors: '',
        image_url: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const numPrice = parseFloat(formData.price);

    if (!cleanName) {
      showToast('يرجى إدخال اسم المنتج', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: cleanName,
        price: isNaN(numPrice) ? 0 : numPrice,
        category: formData.category,
        description: formData.description.trim(),
        image_url: formData.image_url || null,
        sizes: formData.sizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        colors: formData.colors
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        store_id: session.store.id,
      };

      if (editingProduct?.id) {
        await supabaseApi(`products?id=eq.${editingProduct.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        showToast('تم تحديث المنتج بنجاح ✅', 'success');
      } else {
        await supabaseApi('products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('تمت إضافة المنتج بنجاح ✅', 'success');
      }

      handleCloseModal();
      loadProducts();
    } catch (err: any) {
      console.error('Save product error:', err);
      showToast('حدث خطأ أثناء حفظ المنتج', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('هل أنت تأكد من رغبتك في حذف هذا المنتج؟')) return;

    try {
      await supabaseApi(`products?id=eq.${id}`, {
        method: 'DELETE',
        prefer: 'return=minimal',
      });
      showToast('تم حذف المنتج', 'success');
      loadProducts();
    } catch (err) {
      console.error('Delete product error:', err);
      showToast('حدث خطأ أثناء حذف المنتج', 'error');
    }
  };

  const handleToggleAvailability = async (product: Product) => {
    const nextVal = !product.available;
    try {
      await supabaseApi(`products?id=eq.${product.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ available: nextVal }),
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, available: nextVal } : p))
      );
      showToast(nextVal ? 'المنتج متاح الآن في المتجر' : 'تم إخفاء المنتج', 'success');
    } catch (err) {
      console.error('Toggle availability error:', err);
      showToast('فشل في تغيير حالة التوفر', 'error');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = !selectedCategory || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Extract unique categories present in existing products
  const activeProductCategories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--md-sys-color-on-surface)]">
            المنتجات
          </h1>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-1">
            {products.length} منتج في متجرك
          </p>
        </div>
        <button
          onClick={() => handleOpenModal(null)}
          className="bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:brightness-110 border-none rounded-[var(--md-sys-shape-corner-full)] px-6 py-3 text-sm font-bold cursor-pointer transition-all flex items-center gap-2 shadow-md"
        >
          <span className="ms-icon">add</span>
          <span>إضافة منتج</span>
        </button>
      </div>

      <div className="card bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-extra-large)] p-6">
        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex-1 min-w-[220px] relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث باسم المنتج..."
              className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-full)] px-5 py-2.5 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] transition-colors"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-medium)] px-4 py-2.5 text-sm text-[var(--md-sys-color-on-surface)] outline-none cursor-pointer"
          >
            <option value="">كل الأقسام</option>
            {activeProductCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Products Table */}
        <div className="tbl-wrap overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--md-sys-color-outline-variant)]">
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الصورة</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الاسم</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">القسم</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">السعر</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">التوفر</th>
                <th className="py-3 px-4 text-xs font-bold text-[var(--md-sys-color-on-surface-variant)]">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-4">
                    <div className="skeleton h-12 w-full rounded-md"></div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--md-sys-color-on-surface-variant)]">
                    <div className="flex flex-col items-center gap-2">
                      <span className="ms-icon text-4xl opacity-60">inventory_2</span>
                      <p>لا توجد منتجات مطابقة</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[var(--md-sys-color-outline-variant)] last:border-b-0 hover:bg-[var(--md-sys-color-surface-container-highest)] transition-colors"
                  >
                    <td className="p-4">
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="w-12 h-12 rounded-[var(--md-sys-shape-corner-medium)] object-cover shadow-xs"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-[var(--md-sys-shape-corner-medium)] bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface-variant)] flex items-center justify-center">
                          <span className="ms-icon">image</span>
                        </div>
                      )}
                    </td>
                    <td className="p-4 font-bold text-[var(--md-sys-color-on-surface)]">
                      {p.name}
                    </td>
                    <td className="p-4">
                      <span className="badge badge-blue">{p.category || '—'}</span>
                    </td>
                    <td className="p-4 font-semibold">
                      {(p.price || 0).toLocaleString('ar-IQ')} د.ع
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(p)}
                          className={`relative w-11 h-6 rounded-full border-2 transition-all cursor-pointer ${
                            p.available
                              ? 'bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)]'
                              : 'bg-[var(--md-sys-color-surface-container-highest)] border-[var(--md-sys-color-outline)]'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 w-4 h-4 rounded-full transition-transform ${
                              p.available
                                ? 'left-0.5 translate-x-5 bg-[var(--md-sys-color-on-primary)]'
                                : 'left-0.5 translate-x-0 bg-[var(--md-sys-color-outline)]'
                            }`}
                          />
                        </button>
                        <span className="text-xs">
                          {p.available ? 'متاح' : 'مخفي'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenModal(p)}
                          className="bg-transparent text-[var(--md-sys-color-primary)] border border-[var(--md-sys-color-outline)] rounded-full px-3 py-1.5 text-xs hover:bg-[var(--md-sys-color-surface-container-high)] cursor-pointer transition-colors flex items-center gap-1"
                          title="تعديل"
                        >
                          <span className="ms-icon text-sm">edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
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

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[var(--md-sys-color-surface-container-high)] rounded-[var(--md-sys-shape-corner-extra-large)] p-6 sm:p-8 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl animate-modal-pop">
            <h3 className="text-xl font-bold mb-6 text-[var(--md-sys-color-on-surface)]">
              {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              {/* Cloudinary Image Upload */}
              <ImageUploader
                prefix="prod"
                label="صورة المنتج"
                initialUrl={formData.image_url}
                onImageUploaded={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
                onImageRemoved={() => setFormData((prev) => ({ ...prev, image_url: '' }))}
                onError={(msg) => showToast(msg, 'error')}
                placeholderText="اسحب الصورة هنا أو اضغط للرفع (Cloudinary)"
                recommendedDimensions="JPG, PNG, WebP — حتى 5MB"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                    اسم المنتج *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: قميص صيفي رجالي"
                    className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                    السعر (د.ع) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="15000"
                    className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)]"
                  />
                </div>
              </div>

              {/* Category Chips */}
              <div>
                <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-2">
                  القسم
                </label>
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1 border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-medium)] bg-[var(--md-sys-color-surface-container-lowest)]">
                  {CATEGORIES.map((cat) => {
                    const isSelected = formData.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFormData({ ...formData, category: cat })}
                        className={`px-3 py-1.5 rounded-[var(--md-sys-shape-corner-small)] text-xs font-medium cursor-pointer transition-all border ${
                          isSelected
                            ? 'bg-[var(--md-sys-color-secondary-container)] border-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] font-bold'
                            : 'bg-[var(--md-sys-color-surface-container-highest)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                  الوصف
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="تفاصيل ومواصفات المنتج..."
                  className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] p-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                    المقاسات (مفصولة بفاصلة)
                  </label>
                  <input
                    type="text"
                    value={formData.sizes}
                    onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                    placeholder="S, M, L, XL"
                    className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1">
                    الألوان (مفصولة بفاصلة)
                  </label>
                  <input
                    type="text"
                    value={formData.colors}
                    onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                    placeholder="أحمر, أزرق, أسود"
                    className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)]"
                  />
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
