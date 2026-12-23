# TKA Replika Fun

Replika offline halaman **Pengumuman Hasil TKA** (Kemendikdasmen) untuk iseng / showcase.

## Isi
- `editor.html` — atur identitas, daftar mapel, nilai, predikat
- `index.html` — halaman Masuk (provinsi, NPSN, NISN, tanggal lahir)
- `hasil.html` — halaman Hasil TKA (identitas diambil dari input halaman Masuk)
- `assets/` — CSS & gambar asli (offline)

## Flow
`editor.html` → Simpan & Buka Halaman Masuk → isi form → Masuk → loading → `hasil.html`

Data disimpan di localStorage (`tka_data`) + sessionStorage (`tka_identity`).

## Jalankan lokal
```bash
python3 -m http.server 8124 --bind 127.0.0.1
```
Lalu buka `http://127.0.0.1:8124/editor.html`.

## Online
https://pengumumantka.rizdev.ai.id/editor.html

## Catatan
Nama domain asli hanya bisa ditiru lewat domain sendiri; URL bar browser tidak bisa dipalsukan dari file lokal. Untuk rekaman, pakai fullscreen (F11) atau Chrome `--app=`.

> Proyek iseng. Bukan situs resmi Kemendikdasmen.
