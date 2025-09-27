# 🏢 Staffy - Sistem Manajemen Pegawai

Aplikasi web modern untuk mengelola data pegawai dengan antarmuka yang intuitif dan fitur lengkap. Dibangun dengan Next.js 15, React 19, dan Bootstrap 5.

## ✨ Fitur Utama

- 🔐 **Autentikasi Pengguna** - Login dan registrasi dengan JWT
- 👥 **Manajemen Pegawai** - CRUD lengkap untuk data pegawai
- 📸 **Upload Foto** - Upload dan preview foto pegawai (JPG/JPEG, max 300KB)
- 🔍 **Pencarian** - Cari pegawai berdasarkan nama, posisi, atau email
- 📱 **Responsive Design** - Tampilan optimal di desktop dan mobile
- 🎨 **UI Modern** - Menggunakan Bootstrap 5 dan komponen React Bootstrap
- ⚡ **Performance** - Dioptimalkan dengan Next.js 15 dan Turbopack

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15.3.5 dengan App Router
- **UI Library**: React 19.0.0
- **Styling**: Bootstrap 5.3.8 + React Bootstrap 2.10.10
- **State Management**: React Context API
- **HTTP Client**: Axios 1.12.2
- **TypeScript**: Full TypeScript support

### Backend Integration
- **API**: RESTful API dengan Express.js
- **Authentication**: JWT-based authentication
- **File Upload**: Multipart form data untuk upload foto

### Development Tools
- **Build Tool**: Turbopack (Next.js 15)
- **Linting**: ESLint dengan Next.js config
- **Package Manager**: npm/bun
- **TypeScript**: v5 dengan strict mode

## 📋 Prasyarat

Pastikan Anda telah menginstall:
- Node.js 18.0.0 atau lebih baru
- npm atau bun
- Backend API (staffy-backend) yang sudah berjalan

## 🚀 Instalasi dan Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd staffy/untitled
```

### 2. Install Dependencies
```bash
# Menggunakan npm
npm install

# Atau menggunakan bun
bun install
```

### 3. Konfigurasi Environment
Buat file `.env.local` di root directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 4. Jalankan Development Server
```bash
# Menggunakan npm
npm run dev

# Atau menggunakan bun
bun dev
```

Aplikasi akan berjalan di `http://localhost:3000`

## 📁 Struktur Project

```
src/
├── app/                    # App Router (Next.js 13+)
│   ├── employees/         # Halaman manajemen pegawai
│   ├── login/            # Halaman login
│   ├── register/         # Halaman registrasi
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Homepage
├── components/           # Komponen React
│   ├── EmployeeFormModal.tsx  # Modal form pegawai
│   ├── Layout.tsx        # Layout wrapper
│   └── Providers.tsx     # Context providers
├── context/             # React Context
│   └── AuthContext.tsx  # Authentication context
├── hooks/              # Custom hooks
│   └── use-mobile.ts   # Mobile detection hook
└── lib/               # Utilities
    ├── api.ts         # Axios configuration
    └── utils.ts       # Helper functions
```

## 🎯 Cara Penggunaan

### 1. Registrasi/Login
- Buka aplikasi di browser
- Klik "Register" untuk membuat akun baru atau "Login" jika sudah punya akun
- Masukkan email dan password

### 2. Mengelola Data Pegawai
- Setelah login, Anda akan diarahkan ke halaman daftar pegawai
- **Tambah Pegawai**: Klik tombol "Tambah Pegawai"
- **Edit Pegawai**: Klik tombol "Edit" pada baris pegawai
- **Hapus Pegawai**: Klik tombol "Hapus" dan konfirmasi

### 3. Upload Foto Pegawai
- Saat menambah/edit pegawai, pilih file foto (JPG/JPEG, max 300KB)
- Preview foto akan muncul sebelum disimpan
- Foto akan dioptimalkan secara otomatis

### 4. Pencarian Pegawai
- Gunakan kolom pencarian untuk mencari berdasarkan nama, posisi, atau email
- Hasil pencarian akan difilter secara real-time

## 🔧 Scripts yang Tersedia

```bash
# Development server dengan Turbopack
npm run dev

# Build untuk production
npm run build

# Jalankan production server
npm run start

# Linting
npm run lint
```

## 🌐 API Endpoints

Aplikasi ini berkomunikasi dengan backend API:

- `POST /auth/login` - Login pengguna
- `POST /auth/register` - Registrasi pengguna
- `GET /employees` - Ambil daftar pegawai
- `POST /employees` - Tambah pegawai baru
- `PUT /employees/:id` - Update data pegawai
- `DELETE /employees/:id` - Hapus pegawai

## 📱 Responsive Design

Aplikasi ini dioptimalkan untuk berbagai ukuran layar:
- **Desktop**: Layout penuh dengan tabel
- **Tablet**: Layout responsif dengan kolom yang menyesuaikan
- **Mobile**: Layout stack dengan navigasi yang dioptimalkan

## 🔒 Keamanan

- **JWT Authentication**: Token disimpan di localStorage
- **Protected Routes**: Halaman pegawai hanya bisa diakses setelah login
- **File Validation**: Validasi tipe dan ukuran file upload
- **XSS Protection**: Sanitasi input pengguna

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Manual Build
```bash
# Build aplikasi
npm run build

# Jalankan production server
npm start
```

## 🤝 Kontribusi

1. Fork repository
2. Buat branch fitur (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📄 Lisensi

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Kontak

Untuk pertanyaan atau dukungan, silakan hubungi tim development.

---

**Dibuat dengan ❤️ menggunakan Next.js dan React**
