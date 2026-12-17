import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function uploadImage(
  file: File,
  folder: 'posters' | 'team' | 'winners' | 'gallery'
): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from('under25-media')
    .upload(filePath, file, { cacheControl: '3600', upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from('under25-media').getPublicUrl(filePath);
  return data.publicUrl;
}

export function exportRegistrationsCSV(
  filename: string,
  rows: Array<Record<string, string | boolean>>
) {
  if (!rows.length) return;
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const escapeCell = (val: unknown) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename.replace(/\s+/g, '_').toLowerCase()}_registrations.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}
