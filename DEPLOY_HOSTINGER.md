# Deploy NERA ke Hostinger Shared/Business Hosting (Node.js)

Target: **nera.muarra.my.id** (frontend) + **api-nera.muarra.my.id** (backend API).
Database: **MySQL** bawaan Hostinger (skema Prisma sudah dipindah dari PostgreSQL ke MySQL).
Syarat: paket yang punya menu **Websites > Node.js Apps** (Business / Cloud). Paket Single/Premium tidak punya.

## 1. Subdomain & database (hPanel)
1. **Domains > Subdomains**: buat `nera` dan `api-nera` di `muarra.my.id`.
2. **Databases > MySQL Databases**: buat database + user. Catat nama DB, user, password. Host biasanya `localhost`.

## 2. Backend (api-nera.muarra.my.id)
**Websites > Add Website > Node.js Apps > Import Git Repository** -> `https://github.com/YusufArrayyan/NERA.git`, branch `main`.

| Setting | Nilai |
|---|---|
| Subdomain | api-nera.muarra.my.id |
| Root directory | `backend` |
| Node version | 20 atau 22 |
| Build command | `npm install && npm run build:hosting` |
| Start command | `npm run start:hosting` |

Environment variables:
```
NODE_ENV=production
DATABASE_URL=mysql://USER:PASSWORD@localhost:3306/NAMA_DB?connection_limit=5&pool_timeout=20
JWT_SECRET=<hasil: openssl rand -hex 48>
CORS_ORIGIN=https://nera.muarra.my.id
APP_URL=https://nera.muarra.my.id
```
Saat start, tabel dibuat otomatis (`prisma db push`). Cek `https://api-nera.muarra.my.id/docs`.

## 3. Frontend (nera.muarra.my.id)
Tambah Node.js App kedua dari repo yang sama:

| Setting | Nilai |
|---|---|
| Subdomain | nera.muarra.my.id |
| Root directory | `frontend` |
| Build command | `npm install && npm run build` |
| Start command | `npm start` |

Environment variables (harus ada **sebelum build**, karena `NEXT_PUBLIC_*` ditanam saat build):
```
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api-nera.muarra.my.id
NEXT_PUBLIC_WS_URL=https://api-nera.muarra.my.id
BACKEND_URL=https://api-nera.muarra.my.id
NEXT_PUBLIC_APP_NAME=NERA
```
Aktifkan SSL gratis untuk kedua subdomain (hPanel > Security > SSL).

## Performa & keamanan (sudah diatur di kode)
- Kompresi gzip, header keamanan (HSTS, nosniff, dll), cache aset statis 1 tahun, `lucide-react`/`recharts` di-tree-shake.
- `connection_limit=5` menjaga koneksi MySQL tetap di bawah batas shared hosting.
- Backend memakai `helmet`, CORS terbatas ke `https://nera.muarra.my.id`, dan `JWT_SECRET` wajib di production.
- Setelah deploy, aktifkan **Cloudflare/CDN** atau fitur cache hPanel bila tersedia.

## Catatan
- Jika menu Root directory tidak ada pada importer, unggah isi folder `backend` / `frontend` sebagai aplikasi terpisah (zip), perintahnya sama.
- WebSocket (EEG realtime) belum tentu didukung shared hosting; socket.io otomatis jatuh ke polling.
- Update: push ke GitHub lalu **Redeploy** di hPanel.

## Alternatif: VPS + Docker
`docker-compose.prod.yml` + `Caddyfile` tetap tersedia (lihat `.env.production.example`):
`docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build`
