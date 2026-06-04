# Uni-LanFaram - AI CMS Landing Page Platform

Uni-LanFaram adalah platform pembuatan landing page agribisnis dan UMKM lokal bertenaga AI dengan backend Next.js, Prisma ORM, dan cloud database Supabase PostgreSQL.

---

## 🛠️ Langkah-Langkah Setup Database Cloud Supabase

Ikuti langkah-langkah di bawah ini untuk menghubungkan aplikasi dengan database PostgreSQL Supabase di cloud tanpa perlu melakukan instalasi database lokal di komputer Anda.

### **Langkah 1: Buat Project Supabase**
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan login menggunakan akun GitHub atau email Anda.
2. Klik tombol **New Project** dan pilih Organisasi Anda.
3. Masukkan nama project (misalnya: `uni-landfarm-db`), isi password database Anda secara aman, lalu klik **Create New Project**.
4. Tunggu beberapa menit hingga server Supabase Anda selesai dideploy.

### **Langkah 2: Masuk ke Settings → Database**
1. Setelah project aktif, klik ikon **Settings** (gigi roda) di menu navigasi sebelah kiri bawah.
2. Masuk ke submenu **Database** di bawah menu *Project Settings*.

### **Langkah 3: Salin Connection String PostgreSQL**
1. Gulir ke bawah hingga bagian **Connection String**.
2. Pilih tab **URI**.
3. Di sana Anda akan melihat Connection String PostgreSQL.
4. Supabase menyediakan dua jenis connection string:
   - **Transaction Connection String (PgBouncer - Port 6543)**: Salin string ini untuk `DATABASE_URL` (aktifkan centang `Pgbouncer` jika ada).
   - **Direct Connection String (Port 5432)**: Salin string ini untuk `DIRECT_URL`.

### **Langkah 4: Masukkan ke file `.env`**
Buat atau edit file `.env` di direktori utama project Anda, lalu tempelkan string tersebut (ganti `[YOUR-PASSWORD]` dengan password database yang Anda buat pada Langkah 1):

```env
DATABASE_URL="postgresql://postgres.[REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.[REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
JWT_SECRET="uni_lanfaram_super_secret_jwt_key_2026_uninside"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### **Langkah 5: Jalankan Migrasi & Menjalankan Aplikasi**
Jalankan perintah berikut secara berurutan di terminal Anda untuk menginstal dependensi, memetakan tabel, menyuntikkan data awal (seeder), dan menyalakan server lokal:

```bash
# 1. Menginstal seluruh modul dependensi
npm install

# 2. Membuat file Prisma Client lokal
npx prisma generate

# 3. Menerapkan migrasi skema tabel ke cloud Supabase
npx prisma migrate dev --name init

# 4. Menyuntikkan data awal seeder (Default Admin & User)
npx prisma db seed

# 5. Menjalankan server lokal Next.js
npm run dev
```

---

## 🔒 Fitur Proteksi & Fallback
Aplikasi Uni-LanFaram memiliki **Error Handling Koneksi Database** yang aman:
* **Anti-Crash Guard**: Jika kredensial `DATABASE_URL` pada file `.env` masih kosong, aplikasi **tidak akan crash atau memicu Internal Server Error**. 
* **Informative Response API**: Aplikasi akan menampilkan pesan yang jelas:
  > *"Database belum terhubung. Silakan masukkan kredensial Supabase PostgreSQL pada file .env."*
* **Offline-Fallback**: Fitur frontend tetap dapat dijalankan secara lancar menggunakan mock memory data local storage untuk demonstrasi interaktif, dan akan otomatis menyinkronkan data ke PostgreSQL cloud begitu Anda menghubungkan akun Supabase!
