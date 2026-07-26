# VeggieLens 🥦🔍

**VeggieLens** adalah aplikasi web modern berbasis **React + Vite** yang memanfaatkan kecerdasan buatan (*On-Device AI*) secara lokal untuk mendeteksi berbagai jenis tumbuhan & sayuran secara real-time melalui kamera, lalu menghasilkan fakta menarik (*fun fact*) interaktif sesuai persona/gaya bahasa pilihan pengguna.

Aplikasi ini dikembangkan sebagai **Progressive Web App (PWA)** dengan kemampuan bekerja penuh tanpa koneksi internet (*100% offline capability*).

---

## 🌟 Fitur Utama

- **👁️ Deteksi Sayuran Real-Time (Computer Vision):** Menggunakan **TensorFlow.js** untuk mengidentifikasi hingga 18 jenis sayuran secara langsung dari video stream kamera.
- **🧠 Generasi Fakta Dinamis (On-Device GenAI):** Mengintegrasikan **Transformers.js** dengan LLM `LaMini-Flan-T5-77M` (quantized `q4`) yang mengeksekusi model sepenuhnya di browser tanpa butuh API key atau server eksternal.
- **🎭 Multi-Persona AI Tone:** Pengguna dapat memilih 4 gaya bahasa keluaran (Normal, Lucu, Profesional, Santai) yang secara dinamis menyesuaikan prompt AI.
- **⚡ Hardware Acceleration Adaptif:** Otomatis mendeteksi akselerasi GPU (WebGPU -> WebGL -> WASM) untuk performa inferensi yang optimal dan responsif.
- **📶 PWA & Full Offline Support:** Pre-caching otomatis untuk aset aplikasi dan berkas model AI via Workbox Service Worker, memungkinkan penggunaan saat Mode Pesawat.
- **📋 One-Click Copy:** Fitur cepat menyalin fakta menarik ke clipboard.

---

## 🛠️ Teknologi yang Digunakan

- **Frontend Framework:** React 19 + Vite
- **Computer Vision Engine:** `@tensorflow/tfjs` & `@tensorflow/tfjs-backend-webgpu`
- **Generative AI Engine:** `@huggingface/transformers` (v3)
- **UI Components & Icons:** Lucide React & Custom Responsive Glassmorphism CSS
- **PWA & Caching:** `vite-plugin-pwa` (Workbox)
- **Code Quality:** ESLint

---

## 📦 Sayuran yang Didukung

Aplikasi ini dapat mendeteksi 18 jenis sayuran berikut:
`Beetroot`, `Paprika`, `Cabbage`, `Carrot`, `Cauliflower`, `Chilli`, `Corn`, `Cucumber`, `Eggplant`, `Garlic`, `Ginger`, `Lettuce`, `Onion`, `Peas`, `Potato`, `Turnip`, `Soybean`, dan `Spinach`.

---

## 🚀 Memulai Pengoperasian Lokal

### Prasyarat
Pastikan [Node.js](https://nodejs.org/) (versi 18+) sudah terinstal di komputer Anda.

### Langkah-langkah
1. **Clone repositori:**
   ```bash
   git clone https://github.com/Jauhari007/veggielens-react.git
   cd veggielens-react
   ```

2. **Instal dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan (Dev):**
   ```bash
   npm run dev
   ```
   Akses aplikasi di `http://localhost:5173` atau URL yang ditampilkan di terminal.

4. **Build untuk Produksi & Preview PWA:**
   ```bash
   npm run build
   npm run preview
   ```

---

## 🌐 Deployment (Netlify)

Konfigurasi deployment telah terintegrasi pada `netlify.toml`.

- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- **Security & Headers:** Menyediakan dukungan header CORS dan mematikan pembatasan COOP/COEP agar proses pemuatan model dari HuggingFace CDN berjalan lancar.

---

## 📁 Struktur Project Utama

```text
├── public/
│   ├── favicon.ico
│   ├── icons/             # Manifest PWA icons
│   └── model/             # Model TensorFlow.js lokal untuk deteksi sayuran
├── src/
│   ├── components/        # Komponen UI (CameraSection, Header, InfoPanel)
│   ├── hooks/             # Custom React Hooks (State management)
│   ├── services/          # Logika AI & Kamera (CameraService, DetectionService, VeggieFactsService)
│   ├── utils/             # Helper umum & konfigurasi
│   ├── App.jsx            # Main App entry point
│   └── index.css          # Design system & global styles
├── STUDENT.txt            # URL target deployment
├── netlify.toml           # Netlify build configuration
└── vite.config.js         # Vite & PWA setup
```

---

## 👨‍💻 Pengembang

Dikembangkan oleh **Ari (Jauhari007)** sebagai aplikasi Web & PWA berbasis On-Device AI.

