import { SUPABASE_URL, SUPABASE_KEY, CLOUDINARY_UPLOAD_URL, CLOUDINARY_PRESET } from '../config';

export async function supabaseApi<T>(path: string, opts: {
  method?: string;
  body?: string;
  headers?: Record<string, string>;
  prefer?: string;
} = {}): Promise<T> {
  const url = `${SUPABASE_URL}/rest/v1/${path}`;
  const response = await fetch(url, {
    method: opts.method || 'GET',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': opts.prefer || 'return=representation',
      ...opts.headers,
    },
    body: opts.body,
  });

  const text = await response.text();
  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}`;
    try {
      const parsed = JSON.parse(text);
      errorMsg = parsed.message || parsed.error || errorMsg;
    } catch {
      // Ignore text parse error
    }
    throw new Error(errorMsg);
  }

  if (!text) {
    return [] as unknown as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

export async function uploadToCloudinary(file: File, onProgress?: (pct: number) => void): Promise<string> {
  if (!file) {
    throw new Error('لم يتم اختيار ملف للرفع');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_PRESET);

  if (onProgress) onProgress(30);

  const res = await fetch(CLOUDINARY_UPLOAD_URL, {
    method: 'POST',
    body: formData,
  });

  if (onProgress) onProgress(80);

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message || `فشل الرفع: ${res.status}`);
  }

  if (onProgress) onProgress(100);

  const publicUrl = data.secure_url;
  return publicUrl;
}
