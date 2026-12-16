# AquaSense - Smart Water Quality Monitoring

Dashboard simulasi UAS AIoT, ESP32 (Wokwi), Fuzzy Mamdani, dan MQTT.

## Struktur

- `index.html`: struktur halaman.
- `css/style.css`: desain dan layout responsif.
- `js/fuzzy.js`: fungsi keanggotaan, 15 aturan, inferensi dan centroid.
- `js/mqtt.js`: koneksi, subscription, validasi data, reconnect.
- `js/app.js`: mode, grafik, indikator, rekomendasi, riwayat dan ekspor CSV.

## Cara menjalankan

1. Ekstrak ZIP. Pertahankan struktur folder dan nama file.
2. Buka `index.html` di Chrome atau Edge. Simulation Mode dapat digunakan offline.
3. Untuk IoT Live, jalankan Wokwi dan pastikan Serial Monitor menunjukkan `MQTT connected`.
4. Pilih IoT Live, lalu klik Hubungkan. Broker dan topic sudah diisi sesuai firmware.

Broker: `wss://broker.hivemq.com:8884/mqtt`

Topic: `aquasense/fishpond/uas-7f3a92-fuzzy-v1/telemetry`

IoT Live membutuhkan internet dan memuat MQTT.js dari CDN jsDelivr. Broker publik hanya untuk demonstrasi. Tidak perlu API key atau instalasi npm.

Opsional: buka folder ini di VS Code dan jalankan dengan Live Server jika browser membatasi akses file lokal. Untuk hosting statis, unggah seluruh isi folder dengan `index.html` sebagai halaman utama.

## Pengujian pemisahan

- Sintaks JavaScript dan referensi file lokal diperiksa.
- Tampilan dibandingkan dengan HTML asli pada viewport 1280 dan 390 piksel: identik pada kondisi awal.
- Tujuh skenario Fuzzy, indikator buzzer, pergantian mode, reset riwayat, ekspor CSV, dan penerimaan paket MQTT tiruan lulus.
- Pengujian Chromium dilakukan dengan menyisipkan isi file lokal sesuai urutan script karena navigasi file/URL dibatasi lingkungan pengujian. Koneksi MQTT langsung dan pembukaan melalui file lokal belum diuji ulang pada paket ini.

Firmware dan diagram Wokwi tidak diubah. Sistem adalah prototipe simulasi, bukan alat ukur kualitas air fisik.
