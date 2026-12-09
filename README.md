# ARUNA AI — Website Chatbot (Gemini)

Website chatbot sederhana berbahasa Indonesia menggunakan Gemini API. Dapat dijalankan di Android melalui browser, atau dipasang sebagai aplikasi web/PWA sederhana (Add to Home screen).

## Fitur
- Chat dengan Gemini
- Riwayat percakapan tersimpan di localStorage browser
- Pengaturan API key dari UI
- Tombol prompt awal dan prompt generator sederhana
- Tampilan responsif untuk HP dan desktop

## Persyaratan
- Node.js 20+ direkomendasikan
- API key Google AI Studio: https://aistudio.google.com/apikey

## Menjalankan di komputer
1. Ekstrak ZIP.
2. Buka terminal di folder proyek.
3. Jalankan `npm install`
4. Jalankan `npm run dev`
5. Buka URL lokal yang muncul, biasanya `http://localhost:5173`.
6. Tekan **Pengaturan API**, tempel API key Gemini, lalu simpan.

## Menjalankan di Android
Cara termudah:
1. Unggah proyek ke layanan hosting statis yang mendukung build Vite (misalnya Netlify atau Vercel).
2. Build command: `npm run build`
3. Output/publish directory: `dist`
4. Deploy dan buka URL HTTPS hasil deploy di Chrome atau Kiwi Browser.
5. Di Chrome: menu ⋮ → **Tambahkan ke layar utama** atau **Install app** jika tersedia.
6. Buka ARUNA AI dari ikon layar utama dan masukkan API key di Pengaturan API.

Alternatif lokal di Android:
- Instal aplikasi terminal seperti Termux dari sumber resminya.
- Instal Node.js di Termux, ekstrak proyek, lalu jalankan `npm install` dan `npm run dev -- --host 0.0.0.0`.
- Buka alamat localhost yang ditampilkan di browser Android. Langkah ini lebih teknis dan server hanya aktif selama proses Termux berjalan.

## Keamanan API key — penting
Versi starter ini memanggil Gemini langsung dari browser dan menyimpan key di localStorage perangkat. Ini cocok untuk uji coba pribadi, **bukan deployment publik**. Pengunjung atau script di browser dapat melihat/mengambil key. Jangan gunakan key utama atau bagikan URL publik dengan key tersimpan.

Untuk penggunaan publik, pindahkan panggilan Gemini ke backend server (misalnya Node/Express atau serverless function), simpan key sebagai environment variable server, dan tambahkan autentikasi serta pembatasan penggunaan. Jangan pernah memasukkan API key rahasia ke source frontend atau commit file `.env`.

## Catatan model dan kuota
Kode menggunakan model `gemini-3.8-flash` sebagai contoh. Ketersediaan model dapat berubah; jika model tidak tersedia untuk akun/API key Anda, ubah nama model di `src/main.js` ke model yang tercantum di Google AI Studio/API docs akun Anda. Kuota gratis memiliki batas dan dapat berubah menurut model, wilayah, serta kebijakan Google.

## Troubleshooting
- `API key not valid`: periksa key, pastikan dibuat di Google AI Studio dan tidak ada spasi.
- `quota exceeded` / `429`: kuota/rate limit tercapai; tunggu reset atau cek AI Studio.
- `model not found`: ganti `gemini-2.0-flash` dengan model yang tersedia di akun.
- Browser menolak request: gunakan hosting HTTPS dan pastikan API key serta kuota aktif.
