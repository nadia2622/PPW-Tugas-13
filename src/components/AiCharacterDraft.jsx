import React, { useEffect, useRef, useState } from 'react';
import { aiApi } from '../utils/api';

const LIMIT = 2000;

export default function AiCharacterDraft({ onApplyDraft }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  const generate = async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await aiApi.createCharacterDraft(text.trim(), controller.signal);
      if (data?.needsReview !== true || !data.draft || typeof data.draft !== 'object' || Array.isArray(data.draft) || !Array.isArray(data.fallbackFields)) {
        throw Object.assign(new Error('Format draf AI tidak valid. Coba lagi atau isi form secara manual.'), { status: 502 });
      }
      if (!controller.signal.aborted) setResult(data);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err.status === 401
          ? 'Sesi login berakhir. Masuk kembali untuk menggunakan AI.'
          : err.status === 429
            ? 'Terlalu banyak permintaan AI. Tunggu satu menit dan coba lagi.'
            : err.status ? err.message : 'Backend tidak dapat dihubungi. Pastikan server berjalan atau isi form secara manual.');
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  return (
    <section className="p-3 rounded-3 mb-4" style={{ background: 'rgba(210,159,34,0.07)', border: '1px solid rgba(210,159,34,0.35)' }}>
      <div className="d-flex align-items-center gap-2 mb-2">
        <i className="bi bi-stars gold-text fs-5" aria-hidden="true" />
        <h6 className="gold-text fw-bold mb-0">Susun Draf Tokoh dengan AI</h6>
      </div>
      <label htmlFor="ai-character-text" className="small text-light mb-2">Deskripsikan nama, julukan, watak, atau kisah tokoh yang ingin ditambahkan.</label>
      <textarea
        id="ai-character-text"
        className="form-control bg-dark text-light border-secondary"
        rows={3}
        maxLength={LIMIT}
        disabled={loading}
        value={text}
        onChange={event => { setText(event.target.value); setResult(null); setError(''); }}
        placeholder="Contoh: Togog berasal dari tradisi Jawa, dikenal sebagai pamong seberang yang suka menasihati dan mengingatkan tuannya."
      />
      <div className="small mt-2 text-secondary">Teks dikirim ke Groq. Jangan masukkan informasi pribadi atau rahasia.</div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
        <small className="text-secondary">{text.length}/{LIMIT} karakter</small>
        <button type="button" className="btn btn-sm btn-warning fw-semibold rounded-pill px-3" disabled={loading || text.trim().length < 10} onClick={generate}>
          {loading ? <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Menyusun draf...</> : <><i className="bi bi-stars me-2" aria-hidden="true" />Buat Draf AI</>}
        </button>
      </div>
      {error && <div className="alert alert-danger small py-2 mt-3 mb-0" role="alert">{error}</div>}
      {result && (
        <div className="mt-3 p-3 rounded-3 border border-warning text-light small" role="status">
          <div className="fw-bold mb-1">Draf AI siap ditinjau</div>
          <div>Nama: {result.draft.nama || 'Belum diketahui'}</div>
          <div>Kategori: {result.draft.kategori}</div>
          {result.fallbackFields.length > 0 && <div className="mt-2 text-warning">Field belum terisi atau memakai nilai awal: {result.fallbackFields.join(', ')}. Periksa kategori dan lengkapi data.</div>}
          <div className="mt-2">Terapkan untuk mengganti isi form. Periksa dan edit hasilnya sebelum menekan Simpan Tokoh; draf belum masuk database.</div>
          <button type="button" className="btn btn-sm btn-outline-warning rounded-pill mt-2" onClick={() => onApplyDraft(result.draft)}>Terapkan ke Form</button>
        </div>
      )}
    </section>
  );
}
