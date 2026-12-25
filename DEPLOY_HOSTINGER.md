# Deploy NERA ke Hostinger (VPS)

NERA butuh PostgreSQL + server Node.js (NestJS + WebSocket), jadi pakai **Hostinger VPS** (paket KVM 1/2, template *Ubuntu 24.04 with Docker*). Shared/Web Hosting biasa tidak cocok (hanya MySQL, tanpa WebSocket persisten).

## 1. DNS
Di hPanel > Domain > DNS, buat record **A**: `@` (untuk muarra.my.id) atau `nera` (untuk nera.muarra.my.id) -> IP VPS.

## 2. Di VPS (SSH)
```bash
git clone https://github.com/YusufArrayyan/NERA.git && cd NERA
cp .env.production.example .env.production
nano .env.production          # isi DOMAIN, POSTGRES_PASSWORD, JWT_SECRET
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```
HTTPS (Let's Encrypt) diurus otomatis oleh Caddy. Pastikan port 80/443 terbuka (hPanel > VPS > Firewall).

## 3. Cek
- `https://DOMAIN` -> aplikasi
- `https://DOMAIN/docs` -> Swagger
- `docker compose -f docker-compose.prod.yml logs -f backend`

## Update
```bash
git pull && docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

## Seed data awal (opsional)
```bash
docker compose -f docker-compose.prod.yml exec backend npx prisma db seed
```
(seed memakai ts-node; jalankan dari mesin dev dengan DATABASE_URL ke server bila gagal di container.)
