// Daftar ini mengikuti pilihan kategori pada src/data/punakawanData.js.
export const CHARACTER_CATEGORIES = [
  'Pamong Sepuh',
  'Punakawan Putera',
  'Punakawan Banyumas',
  'Pamong Seberang',
  'Pamong Kaputren',
] as const;

// Batas mengikuti CreateCharacterDto/entitas; kolom teks juga dibatasi.
export const TEXT_LIMITS = {
  nama: 100,
  gelar: 150,
  sebutan: 150,
  peran: 100,
  watak: 500,
  ciriKhas: 500,
  falsafah: 500,
  nilaiLuhur: 200,
  daerah: 100,
  deskripsi: 2000,
} as const;

type TextField = keyof typeof TEXT_LIMITS;
export type CharacterDraft = Record<TextField, string> & {
  kategori: string;
  gambar: string;
};

export type DraftResult = {
  draft: CharacterDraft;
  fallbackFields: (keyof CharacterDraft)[];
  needsReview: true;
};

// Tidak pernah meneruskan raw text maupun properti di luar allowlist.
export function normalize(raw: unknown): DraftResult {
  let parsed: unknown = raw;
  if (typeof raw === 'string') {
    try { parsed = JSON.parse(raw); } catch { parsed = null; }
  }
  const source = parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
    ? parsed as Record<string, unknown>
    : {};
  const fallbackFields: DraftResult['fallbackFields'] = [];
  const clean = (field: TextField) => {
    const value = Object.prototype.hasOwnProperty.call(source, field) ? source[field] : undefined;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      // Fallback kosong, bukan mengarang fakta budaya. React menampilkannya sebagai teks.
      if (trimmed && trimmed.length <= TEXT_LIMITS[field] && !/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(trimmed)) {
        return trimmed;
      }
    }
    fallbackFields.push(field);
    return '';
  };
  const fields = Object.keys(TEXT_LIMITS) as TextField[];
  const draftText = Object.fromEntries(fields.map(field => [field, clean(field)])) as Record<TextField, string>;
  const candidate = typeof source.kategori === 'string' ? source.kategori.trim() : '';
  const category = CHARACTER_CATEGORIES.find(item => item === candidate);
  if (!category) fallbackFields.push('kategori');
  return {
    draft: {
      ...draftText,
      kategori: category || 'Punakawan Putera',
      // Gambar tidak pernah ditentukan oleh model (hindari URL asing).
      gambar: '/assets/dalang1.jpg',
    },
    fallbackFields,
    needsReview: true,
  };
}
