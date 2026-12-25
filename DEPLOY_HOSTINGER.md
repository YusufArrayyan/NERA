# Deploy NERA ke Hostinger (shared hosting, Node.js) - satu subdomain

Hasil akhir: **https://nera.muarra.my.id** menjalankan frontend + API sekaligus (satu aplikasi Node.js, tanpa subdomain API terpisah, tanpa CORS).
Database: MySQL bawaan Hostinger. Syarat: paket yang punya **Websites > Node.js Apps** (Business / Cloud).

## 1. Siapkan di hPanel
1. **Domains > Subdomains**: buat `nera` di `muarra.my.id`.
2. **Databases > MySQL Databases**: buat database + user. Catat nama DB, user, password.

## 2. Buat Node.js App
**Websites > Add Website > Node.js Apps > Import Git Repository**: `https://github.com/YusufArrayyan/NERA.git`, branch `main`.

| Setting | Nilai |
|---|---|
| Subdomain | nera.muarra.my.id |
| Root directory | `/` (root repo) |
| Node version | 20 atau 22 |
| Build command | `npm run build` |
| Start command | `npm start` |

## 3. Environment variables
```
NODE_ENV=production
DATABASE_URL=mysql://USER:PASSWORD@localhost:3306/NAMA_DB?connection_limit=5&pool_timeout=20
JWT_SECRET=<string acak panjang, mis. hasil openssl rand -hex 48>
CORS_ORIGIN=https://nera.muarra.my.id
APP_URL=https://nera.muarra.my.id
```
Jangan isi `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_WS_URL` (kosong = otomatis memakai domain yang sama).

## 4. Deploy
Klik **Deploy**, lalu aktifkan SSL (hPanel > Security > SSL) untuk subdomain. Tabel database dibuat otomatis saat start.
Cek: `https://nera.muarra.my.id` (aplikasi) dan `https://nera.muarra.my.id/api/health` (frontend OK).

## Cara kerja
`start.js` menjalankan API NestJS di port internal 3001 dan Next.js di port publik `$PORT`. Next meneruskan `/api/v1/*` dan `/socket.io/*` ke API.

## Troubleshooting
- 503 / aplikasi tidak naik: lihat **Logs** di Node.js App; biasanya `DATABASE_URL` salah.
- Build kehabisan memori: jalankan build sekali lagi, atau unggah folder hasil build.
- Update: push ke GitHub lalu **Redeploy**.

## Alternatif: VPS + Docker
`docker-compose.prod.yml` + `Caddyfile` tetap tersedia (lihat `.env.production.example`).
