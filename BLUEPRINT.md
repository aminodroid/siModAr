# BLUEPRINT: SISTEM ADMINISTRASI GURU OTOMATIS (siModArO) - SMAN 1 AMONGGEDO

Sistem ini dirancang khusus untuk memfasilitasi administrasi ajar Ibu Yustiani Razak, S.Pd. (yang juga dicantumkan dalam validasi sebagai Nursamsi Muslim Widuri) di SMAN 1 Amonggedo dengan ketepatan administratif 100% sesuai regulasi Kurikulum Nasional (BSKAP No. 046/H/KR/2025).

---

## PRINSIP UTAMA PEMBANGUNAN SISTEM

### 1. Keaslian Kurikulum (No Hallucinations) - Kombinasi Hybrid & Pemilahan Rumpun Otomatis
Sistem menggunakan pendekatan **Hybrid Database & Intelligent Auto-Tagging** yang andal dan legal demi menghapus kerumitan administrasi mapel rumpun:
* **Core Baseline Database (SK CP BSKAP No. 046/H/KR/2025)**: Berperan sebagai Master Data Hukum yang mutlak untuk mengunci legalitas teks Capaian Pembelajaran (CP) dan memetakan elemen-elemen, Kelas, serta Fase secara resmi saat Guru memilih identitas ajar.
* **Mapping & Logic Layer (Buku Panduan Guru Resmi)**: Berperan sebagai penyuplai usulan terpetakan (*default recommendations*) untuk Tujuan Pembelajaran (TP), Alur Tujuan Pembelajaran (ATP), dan Lingkup Materi (LM) esensial dari pemerintah. Guru tidak perlu mengetik dari awal, melainkan menerima cetak biru sahih yang langsung sinkron dengan regulasi nasional.
* **Sistem Pemilahan Rumpun Otomatis (Auto-Tagging & Filtering)**: Di tingkat SMA Kelas X (Fase E), rumpun IPA (Fisika, Kimia, Biologi) atau IPS (Ekonomi, Geografi, Sosiologi, Sejarah) disajikan dwi-opsional. Sistem bekerja cerdas menyisir susunan bab (*Table of Contents*) buku panduan rumpun menggunakan algoritma klasifikasi teks otomatis (*Text Parsing & Tagging*):
  - **Label: Biologi** ➔ Materi Keanekaragaman Hayati, Virus, Bakteri, Ekosistem.
  - **Label: Kimia** ➔ Materi Partikel Penyusun Materi, Hukum Dasar Kimia (Stoikiometri).
  - **Label: Fisika** ➔ Materi Pengukuran, Gerak, Energi Alternatif.
  - **Label: Unit of Inquiry** ➔ Materi kolaboratif/terpadu lintas disiplin (misalnya: Perubahan Iklim), sesuai pola integrasi kurikulum.

### 2. Pembagian Peran Pengguna (Dual-Role Architecture)
Sistem membedakan alur kerja admin data dengan eksekusi guru agar pengelolaan data tetap terstruktur, ringan, dan presisi:
1. **Role Admin (Management & Verification)**:
   - **Pusat Kendali Dokumen**: Bertanggung jawab mengunggah dan mengelola database master hukum (SK BSKAP No. 046) serta dokumen Penjabaran Panduan Guru per rumpun/mata pelajaran (misal: "Buku Panduan IPA Fase D & E 2025") ke server database pusat.
   - **Cross-Verify & Auto-Parsing**: Sistem mengurai dokumen panduan, melakukan penandaan otomatis (*Auto-Tagging*), dan memvalidasi silang agar seluruh sub-materi selaras dengan teks CP orisinil.
2. **Role Guru (User - Execution & Personalization)**:
   - **Login & Profil Sederhana**: Guru mengisikan data identititas (Nama, NIP Ibu Yustiani Razak, S.Pd., dll) serta memilih kualifikasi ajar: **Fase E ➔ Kelas X ➔ Rumpun IPA ➔ Sub-Mapel: Kimia**.
   - **Filter Otomatis Berbasis Peran**: Sistem memotong dokumen tebal secara instan. Guru Kimia hanya akan melihat draf materi yang berlabel "Kimia" (Hukum Dasar & Kimia Hijau) tanpa terganggu materi rumpun lain (seperti jamur/virus atau gerak parabola).
   - **Rumpun Terpadu (Unit of Inquiry)**: Jika sekolah menerapkan sistem tematik ter integrasi, Guru dapat memilih opsi "Rumpun IPA Terpadu" untuk memuat modul pembelajaran kolaboratif terintegrasi (misal: Perubahan Iklim).
   - **Input Kalender & Kunci JP**: Guru memasukkan kalender sekolah lokal (minggu efektif & tidak efektif) -> Sistem menghitung JP Efektif -> Membaginya ke Prota & Promes via satu klik -> Kunci alokasi JP otomatis ke generator modul ajar.

---

## VISUAL INTERAKTIF: ARSITEKTUR KEMUDI DATA "siModArO"

```text
[ DATABASE PUSAT (Admin Role) ]
  └── PDF Panduan Rumpun IPA Fase D & E
       │
       ▼ (Sistem Auto-Parsing & Tagging)
       ├── [Label: Fisika] ➔ Pengukuran, Gerak 2D, Energi Alternatif
       ├── [Label: Kimia]  ➔ Atom, Stoikiometri, Kimia Hijau
       ├── [Label: Biologi] ➔ Virus, Bakteri, Ekosistem, Keanekaragaman Hayati
       └── [Label: Unit of Inquiry] ➔ Perubahan Iklim (Inkuiri Terintegrasi)

===================================================================

[ USER INTERFACE GURU ] ➔ Login as: Ibu Yustiani Razak, S.Pd.
  │
  ├── [ Pilih: Fase E - Rumpun IPA - Sub-Mapel: Kimia ]
  │    │
  │    ▼ (Sistem memfilter label khusus "Kimia" saja)
  ├── 1. Sinkronisasi CP & ATP Orisinil (Atom & Stoikiometri)
  │    │
  │    ▼
  ├── 2. Pengisian Kalender Pendidikan Akurat (JP Efektif)
  │    │
  │    ▼ (Sistem membagikan alokasi JP secara proporsional)
  ├── 3. Penguncian Promes & Prota (Alokasi JP per TP Gembok Aman)
  │    │
  │    ▼ (Durasi JP terkunci dari Promes)
  └── 4. MA Generator (Memproduksi Modul Ajar Runtut, Estetis & Legal)
```

### 3. Pengerjaan Sekuensial (Sequential Focused Development)
* **Dokumen Per Dokumen**: Pengerjaan aplikasi harus diselesaikan secara modular satu per satu. Fokus pengerjaan harus 100% tuntas pada dokumen aktif sebelum berpindah ke dokumen berikutnya.
* **Tahap Saat Ini**: **Fokus penuh pada DOKUMEN 1: SAMPUL PERANGKAT PEMBELAJARAN**. Semua modul/dokumen lain (Dokumen 2 s.d. 8) ditangguhkan dari segi pembahasan, penyesuaian, maupun pengembangan detailnya.

### 4. Persyaratan Tampilan Fisik & Adaptabilitas Ukuran Kertas (A4 & F4 Smart-Scaling)
Aplikasi harus menyediakan konfigurasi pilihan kertas cetak fisik dengan sistem penskalaan dinamis yang cerdas:
* **Pilihan Kertas Cetak**:
  - **A4**: Standar ISO (210 mm × 297 mm) untuk administrasi reguler.
  - **F4 (Folio)**: Standar Indonesia (215 mm × 330 mm) yang sering digunakan guru secara fisik untuk memuat informasi lebih panjang tanpa terpotong.
* **Sistem Smart-Scaling & Pagination**:
  - Saat ukuran kertas diganti ke **F4**, margin bawah, tinggi container pembatas lembar, dan penempatan elemen (seperti jarak tanda tangan validator, posisi logo Tut Wuri Handayani) akan menyesuaikan secara cerdas (smart scaling) agar proporsi visual tetap seimbang, estetis, dan tidak menyisakan ruang kosong berlebih atau meluap (*overflow*) ke halaman baru.
  - Penggunaan CSS media query cetak `@media print` terkonfigurasi secara dinamis berdasarkan jenis kertas pilihan.
* **Text Justification**:
  - Perataan teks rata kiri-kanan secara presisi (*fully justified text*) untuk meningkatkan nilai formalitas cetakan kedinasan Indonesia.

---

## FOKUS UTAMA: DOKUMEN 1 - SAMPUL PERANGKAT PEMBELAJARAN

Sampul merupakan representasi formal dokumen administratif perwakilan SMAN 1 Amonggedo yang kami adaptasikan penuh 100% dari dokumen bukti fisik (gambar template PDF) Ibu Nursamsi Muslim Widuri, S.Pd.

### 1. Struktur Kop Surat & Header Kedinasan SMAN 1 Amonggedo
Struktur Kop dibuat simetris dengan tata letak visual ganda:
* **Logo Kiri**: Logo Daerah Pemerintah Provinsi Sulawesi Tenggara (perisai kuning berlatar hijau, kepala kerbau lurus di dalam lingkaran padi-kapas).
* **Logo Kanan**: Logo SMAN 1 Amonggedo (perisai biru, sayap megah, bintang emas menyala di atas, pita bertuliskan nama sekolah).
* **Identitas Teks Kop Tengah (Centered, Serif/Sans-Serif Elegan)**:
  ```text
  PEMERINTAH PROVINSI SULAWESI TENGGARA
  DINAS PENDIDIKAN KEBUDAYAAN
  SMAN 1 AMONGGEDO
  Jalan Poros Amonggedo – Meluhu Kel. Amonggedo Baru, Kab. Konawe 93463
  email: sman1amonggedo@yahoo.co.id
  ```
* **Garis Pembatas Kop**: Garis tebal ganda khas kedinasan (*Double-Line Border*) membatasi penuh area Kop Surat dengan konten tubuh dokumen.

### 2. Isi Dokumen & Daftar Perangkat (Centered)
* Judul Utama (Serif Bold Display, ukuran besar):
  ```text
  PERANGKAT 
  PEMBELAJARAN
  ```
* Ruang daftar dokumen tengah (Regular, Spasi Proporsional):
  1. Kalender Pendidikan Tahun Pelajaran
  2. Capaian Pembelajaran (CP)
  3. Alur Tujuan Pembelajaran (ATP)
  4. Analisis Alokasi Waktu
  5. Program Tahunan
  6. Program Semester
  7. Kriteria Ketuntasan Tujuan Pembelajaran (KKTP)
  8. MODUL AJAR

### 3. Banner Aksen Biru (Blue Accent Strip)
Pita penegas kurikulum berwarna solid biru langit/kerajaan di tengah-bawah yang melintang rapi dengan teks kontras putih rata tengah:
```text
Kurikulum Nasional
CP NO. 46 TAHUN 2025
```

### 4. Struktur Identitas Pengampu (Statis & Dinamis Sesuai Skenario)
Metadata di bawah banner biru disusun rapi dengan titik dua sejajar (*aligned colons*). Penulisan nama dan nomor identitas mereferensikan template asli secara orisinil:
* **Nama Penyusun** : `NURSAMSI MUSLIM WIDURI, S.Pd` (atau sapaan akrab Ibu Yustiani Razak, S.Pd)
* **NIP** : `198708012025211050`
* **Mata pelajaran** : `KIMIA` (Dinamis sesuai pilihan di dashboard, contoh default: KIMIA)
* **Fase/ Kelas** : `F / XI` (Dinamis sesuai filter pilihan guru, contoh default: F / XI)
* **Tahun Ajaran** : `2026/2027`
* **Garis Penutup**: Pembatas garis hitam tebal horizontal diletakkan di bawah baris Tahun Ajaran untuk mengakhiri kertas halaman sampul secara formal.

### 5. Aturan Visual & Tata Letak Cetak Klasik SMAN 1 Amonggedo
* **Bingkai Ganda Klasik (Double-Border Frame)**:
  - Pembungkus dokumen cetak menggunakan garis ganda tipbal (double border tebal-tipis) khas dokumen negara.
* **Logo Tut Wuri Handayani Orisinil**:
  - Logo Tut Wuri Handayani dirender melalui SVG vektor beresolusi tinggi di tengah dokumen, diletakkan secara presisi di antara judul dokumen dan parameter nama pengampu.
* **Tipografi Cetak Formal**:
  - Font serif formal (seperti Times New Roman atau Georgia) khusus dipetakan untuk pratinjau cetak agar setara kualitas ketikan dokumen fisik kedinasan.
* **Smart Spacing Berdasarkan Kertas (A4 vs F4)**:
  - Tinggi container untuk pratinjau lembar sampul diatur secara presisi:
    - **A4**: Tinggi wadah dinamis `min-h-[297mm]` atau rasio visual `aspect-[1/1.414]` untuk memastikan tidak ada pemancungan teks.
    - **F4 (Folio)**: Tinggi wadah dinamis `min-h-[330mm]` atau rasio visual `aspect-[1/1.535]` guna menyebarkan konten secara merata dengan spasi vertikal yang lebih lega khas folio cetak.
* **Footer Kedinasan**:
  - Memuat nama Dinas Pendidikan Pemerintah Dinas Provinsi Sulawesi Tenggara di bagian paling bawah dengan garis pembatas horizontal yang rapi.

---

## TAHAPAN RENCANA KERJA SAAT INI

1. **Konfirmasi & Finalisasi Blueprint**: User memeriksa prinsip orisinilitas, Sequential Focus, dan penambahan sistem adaptasi cerdas A4/F4 ini.
2. **Penerimaan Template Sampul**: Menunggu kiriman/upload template visual dari Ibu Yustiani Razak, S.Pd.
3. **Pemberhentian Sementara Kodifikasi**: Seluruh edit kode ditangguhkan sampai Instruksi Khusus Pembangunan (khusus Sampul) diberikan oleh user.
