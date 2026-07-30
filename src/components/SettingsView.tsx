import React, { useState } from 'react';
import { supabaseApi } from '../services/api';
import { Session, Store } from '../types';

interface SettingsViewProps {
  session: Session;
  onUpdateStore: (updatedStore: Store) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  session,
  onUpdateStore,
  showToast,
}) => {
  const [name, setName] = useState<string>(session.store.name || '');
  const [description, setDescription] = useState<string>(session.store.description || '');
  const [phone, setPhone] = useState<string>(session.store.phone || '');
  const [saving, setSaving] = useState<boolean>(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      showToast('يرجى إدخال اسم المتجر', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: cleanName,
        description: description.trim(),
        phone: phone.trim(),
      };

      await supabaseApi(`stores?id=eq.${session.store.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });

      const updatedStore: Store = {
        ...session.store,
        ...payload,
      };

      onUpdateStore(updatedStore);
      showToast('تم حفظ إعدادات المتجر بنجاح ✅', 'success');
    } catch (err) {
      console.error('Failed to save store settings:', err);
      showToast('حدث خطأ أثناء حفظ البيانات', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--md-sys-color-on-surface)]">
          إعدادات المتجر
        </h1>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-1">
          تعديل البيانات الأساسية لمتجرك
        </p>
      </div>

      <div className="card bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-extra-large)] p-6 sm:p-8 max-w-2xl">
        <form onSubmit={handleSaveSettings} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1.5 pr-1">
              اسم المتجر *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اسم المتجر"
              className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1.5 pr-1">
              وصف المتجر
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف مختصر عن متجرك ومنتجاتك..."
              className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] p-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] transition-all resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1.5 pr-1">
              رقم هاتف المتجر / التواصل
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="07xxxxxxxxx"
              className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] transition-all dir-ltr text-right"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:brightness-110 disabled:opacity-50 border-none rounded-[var(--md-sys-shape-corner-full)] px-8 py-3.5 font-bold text-sm cursor-pointer transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {saving ? (
                <span className="spinner"></span>
              ) : (
                <>
                  <span className="ms-icon">save</span>
                  <span>حفظ التغييرات</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
