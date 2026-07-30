import React, { useState } from 'react';
import { supabaseApi } from '../services/api';
import { Session, StoreManager } from '../types';

interface LoginProps {
  onLoginSuccess: (session: Session) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setErrorMsg('يرجى ملء جميع الحقول');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const managers = await supabaseApi<StoreManager[]>(
        `store_managers?username=eq.${encodeURIComponent(cleanUsername)}&select=*,stores(*)`,
        { method: 'GET' }
      );

      if (!Array.isArray(managers) || managers.length === 0) {
        setErrorMsg('بيانات الدخول غير صحيحة');
        setLoading(false);
        return;
      }

      const manager = managers[0];
      if (manager.password !== password) {
        setErrorMsg('بيانات الدخول غير صحيحة');
        setLoading(false);
        return;
      }

      if (!manager.stores) {
        setErrorMsg('لم يتم العثور على المتجر المرتبط بهذا الحساب');
        setLoading(false);
        return;
      }

      const session: Session = {
        manager,
        store: manager.stores,
      };

      localStorage.setItem('sm_session', JSON.stringify(session));
      onLoginSuccess(session);
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMsg('خطأ في الاتصال، يرجى المحاولة مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_30%,var(--md-sys-color-primary-container)_0%,var(--md-sys-color-background)_70%)]">
      <div className="bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-extra-large)] p-8 sm:p-10 w-full max-w-md shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] rounded-[var(--md-sys-shape-corner-large)] inline-flex items-center justify-center mb-4 shadow-inner">
            <span className="ms-icon text-3xl">storefront</span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--md-sys-color-on-surface)]">
            السماوة أوفرز
          </h1>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-1">
            لوحة تحكم مدير المتجر
          </p>
        </div>

        {errorMsg && (
          <div className="bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)] rounded-[var(--md-sys-shape-corner-medium)] p-3 mb-5 text-sm flex items-center gap-2">
            <span className="ms-icon text-base">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1.5 pr-1">
              اسم المستخدم
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="أدخل اسم المستخدم"
              className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3.5 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] focus:border-2 transition-all"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] mb-1.5 pr-1">
              كلمة المرور
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="أدخل كلمة المرور"
              className="w-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] rounded-[var(--md-sys-shape-corner-small)] px-4 py-3.5 text-sm text-[var(--md-sys-color-on-surface)] outline-none focus:border-[var(--md-sys-color-primary)] focus:border-2 transition-all"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:brightness-105 active:scale-[0.98] disabled:opacity-50 border-none rounded-[var(--md-sys-shape-corner-full)] py-3.5 px-6 font-bold text-sm cursor-pointer transition-all flex items-center justify-center gap-2 shadow-md mt-2"
          >
            {loading ? (
              <span className="spinner"></span>
            ) : (
              <>
                <span>تسجيل الدخول</span>
                <span className="ms-icon">arrow_forward</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
