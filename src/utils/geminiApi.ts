import { SchoolIdentity, TPItem } from '../types';

interface GenerationResponse {
  tpList?: Array<{ tpText: string; lingkupMateri: string; alokasiWaktu: number; semester: string; tingkatSOLO: string }>;
  kriteria?: string;
  indikatorSOLO?: string;
  intervalNilai?: {
    perluBimbingan: string;
    cukup: string;
    baik: string;
    sangatBaik: string;
  };
  topik?: string;
  kompetensiAwal?: string;
  profilPancasila?: string[];
  saranaPrasarana?: string;
  targetPesertaDidik?: string;
  modelPembelajaran?: string;
  kegiatanPembuka?: string;
  kegiatanIntiMemahami?: string;
  kegiatanIntiMengaplikasi?: string;
  kegiatanIntiMerefleksi?: string;
  kegiatanPenutup?: string;
  asesmenDiagnostik?: string;
  asesmenFormatif?: string;
  asesmenSumatif?: string;
  lkpd?: string;
  bahanBacaan?: string;
  refleksiGuruDanSiswa?: string;
}

async function callGeminiProxy(prompt: string, jsonSchemaDesc: string): Promise<any> {
  const userApiKey = typeof window !== 'undefined' ? (window.localStorage.getItem('si_modaro_gemini_api_key') || "") : "";

  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "X-Gemini-API-Key": userApiKey
    },
    body: JSON.stringify({ prompt, systemInstruction: `You are an educational AI. Always return your response as a valid JSON object matching this schema: ${jsonSchemaDesc}. Do not warp under any extra strings outside of this JSON structure.` })
  });
  
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Koneksi Gemini gagal: ${errText || res.statusText}`);
  }
  
  const rawBytes = await res.json();
  const rawText = rawBytes.text || "";
  
  try {
    // Sanitizing json responses
    const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  } catch (e) {
    console.error("Gagal parse raw JSON response:", rawText);
    throw new Error("Format respons kecerdasan AI tidak valid JSON. Silakan coba kembali.");
  }
}

export async function generateTPFromCP(
  mataPelajaran: string,
  fase: 'E' | 'F',
  rawCPText: string,
  arahKhusus: string
): Promise<any[]> {
  const prompt = `
  Analisis Capaian Pembelajaran berikut untuk mata pelajaran "${mataPelajaran}" Fase ${fase}:
  
  ${rawCPText}
  
  Instruksi Tambahan Guru: "${arahKhusus || "Tidak ada"}"
  
  Tugas Anda:
  Pecah CP di atas menjadi 3-4 Tujuan Pembelajaran (TP) yang logis dan urutkan sebagai Alur Tujuan Pembelajaran (ATP).
  Untuk setiap TP, tentukan:
  1. Rumusan kalimat TP terperinci (tpText).
  2. Susun rumusan kalimat Alur Tujuan Pembelajaran (atpText), biasanya mirip dengan TP namun disesuaikan dengan konteks alur urutannya.
  3. Berikan list 3-5 kalimat Indikator Ketercapaian Tujuan Pembelajaran (iktpList) yang operasional dan terukur berdasarkan tingkatan SOLO Taxonomy.
  4. Lingkup materi esensial kaku (lingkupMateri).
  5. Alokasi waktu perkiraan JP genap (alokasiWaktu, contoh: 12, 16, 20).
  6. Distribusi semester ("Ganjil" atau "Genap").
  7. Tingkat SOLO Taxonomy ("Unistructural", "Multistructural", "Relational", atau "Extended Abstract").
  `;

  const schema = `
  {
    "tpList": [
      {
        "tpText": "string",
        "atpText": "string",
        "iktpList": ["string"],
        "lingkupMateri": "string",
        "alokasiWaktu": number,
        "semester": "Ganjil" | "Genap",
        "tingkatSOLO": "Unistructural" | "Multistructural" | "Relational" | "Extended Abstract"
      }
    ]
  }
  `;

  const response = await callGeminiProxy(prompt, schema);
  return response.tpList || [];
}

export async function generateKKTPForTP(
  identitas: SchoolIdentity,
  tp: TPItem
): Promise<any> {
  const prompt = `
  Rancang atau Perbaharui Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) berbasis standar Kurikulum Nasional terbaru untuk SMAN 1 Amonggedo:
  Mata Pelajaran: ${identitas.mataPelajaran}
  Tujuan Pembelajaran: ${tp.tpText}
  Tingkat SOLO Taxonomy: ${tp.tingkatSOLO} (Pre-structural / Unistructural / Multistructural / Relational / Extended Abstract)
  Lingkup Materi: ${tp.lingkupMateri}
  Fase/Kelas: ${identitas.fase} / ${identitas.kelas}

  Tugas Utama Anda:
  Buat dokumen analisis/instrumen penilaian KKTP yang solid dengan mengintegrasikan secara kuat antara Taksonomi SOLO dan prinsip Pembelajaran Mendalam (Deep Learning 3M: Memahami, Mengaplikasi, Merefleksi).
  
  Format Keluaran harus mengarah pada:
  1. "kriteria": Deskripsi singkat target kelulusan minimal / kriteria ketercapaian secara makro (contoh: "Siswa mencapai ketuntasan jika mampu menganalisis hubungan fisis, membedakan klasifikasi kualitatif, dan merefleksikan aplikasinya secara mandiri").
  2. "indikatorSOLO": Rubrik deskripsi pencapaian kualitatif yang menjabarkan tingkat ketuntasan berdasarkan tingkat SOLO Taxonomy (${tp.tingkatSOLO}) bersanding dengan aspek Pembelajaran Mendalam (Memahami untuk Unistructural/Multistructural, Mengaplikasi untuk Relational, atau Merefleksi untuk Extended Abstract). Berikan penjelasan detail kriteria performa siswa agar guru dapat menilainya dengan mudah.
  `;

  const schema = `
  {
    "kriteria": "string kriteria pencapaian makro berbasis Kurikulum Nasional",
    "indikatorSOLO": "string deskripsi rubrik rinci yang mengintegrasikan Taksonomi SOLO dan aspek Pembelajaran Mendalam secara substantif dan teoretis",
    "intervalNilai": {
      "perluBimbingan": "0 - 64",
      "cukup": "65 - 75",
      "baik": "76 - 88",
      "sangatBaik": "89 - 100"
    }
  }
  `;

  return await callGeminiProxy(prompt, schema);
}

export async function generateModulAjarAI(
  identitas: SchoolIdentity,
  tp: TPItem,
  customNotes: string,
  generationMode: 'TP' | 'LM' | 'PERT' = 'TP',
  allTps: TPItem[] = []
): Promise<any> {
  // Extract related TPs under the same Lingkup Materi for LM aggregation mode
  const relatedTps = allTps.filter(t => t.lingkupMateri.toLowerCase() === tp.lingkupMateri.toLowerCase());
  const formattedRelatedTps = relatedTps.map((t, i) => `${i+1}. [TP ${t.id}] ${t.tpText} (SOLO: ${t.tingkatSOLO})`).join('\n');

  const modeContext = {
    TP: `MODE SINGLE TP: Modul ajar ini fokus penuh pada 1 ikatan kompetensi tunggal: ${tp.tpText}.`,
    LM: `MODE LINGKUP MATERI (MULTI-TP): Modul ajar ini menggabungkan dan melingkupi seluruh rangkaian Tujuan Pembelajaran (TP) pada bab "${tp.lingkupMateri}" secara simultan. Berikut daftar TP terintegrasi:\n${formattedRelatedTps}\nSkenarionya mengalirkan transisi teoretis dan aplikatif antar TP tersebut.`,
    PERT: `MODE PERTATAP MUKA (PERTEMUAN MINGGUAN): Modul ajar ini dirancang sangat praktis untuk 1 pertemuan mengajar dari silabus Program Semester (Promes), berfokus khusus pada sub-sintaks operasional paling siap latih dari TP: "${tp.tpText}".`
  }[generationMode];

  const prompt = `
  Susun atau Perbaharui Rencana Pembelajaran (Modul Ajar) lengkap berpedoman pada standar Kurikulum Nasional Indonesia terbaru, metodologi "Deep Learning" (Sintaks 3M: Memahami, Mengaplikasi, Merefleksi) dan Strategi Diferensiasi:
  Sekolah: SMAN 1 Amonggedo
  Guru Penyusun: ${identitas.namaGuru}
  Tahun Penyusunan: ${identitas.tahunPelajaran}
  Mata Pelajaran: ${identitas.mataPelajaran}
  Fase / Kelas: ${identitas.fase} / ${identitas.kelas}
  Alokasi JP: ${tp.alokasiWaktu} JP
  Materi Esensial / Topik: ${tp.lingkupMateri}
  
  KONTEKS STRUKTUR PENYUSUNAN:
  ${modeContext}

  Instruksi Pembelajaran Khusus Guru: "${customNotes || "Silakan rancang aktivitas praktikum kontekstual yang mudah diimplementasikan."}"
  
  TUGAS UTAMA:
  Hasilkan seluruh komponen Rencana Pembelajaran SMAN 1 Amonggedo yang solid, bernilai estetika tinggi, terbit dalam Bahasa Indonesia yang formal, terstruktur, tanpa ada PLACEHOLDER ("tulis di sini", "[isi materi]", dll.). Teks harus presisi dan kognitif (justified).

  Pastikan Anda menghasilkan:
  1. Kompetensi Awal: Prasyarat pemahaman materi dasar yang harus dimiliki peserta didik.
  2. Profil Pelajar Pancasila: Pilih setidaknya 2 atau 3 dimensi yang paling relevan (misalnya: Kreativitas, Penalaran Kritis, Kolaboratif, Kemandirian, dll.).
  3. Nilai Karakter: Nilai karakter spesifik yang dikembangkan (misalkan: Ketelitian, Rasa Ingin Tahu, Objektif, Gotong Royong, dll.).
  4. Lintas Disiplin Ilmu: Hubungkan materi esensial ini dengan bidang ilmu lain (misalkan Fisika, Matematika, Biologi, Geografi, dll.).
  5. Desain Pembelajaran: Tentukan Model Pembelajaran Praktik Pedagogis (Problem Based Learning / Project Based Learning / Inquiry) dan Metode (Diskusi, Eksperimen Kelompok, Presentasi, Tanya Jawab).
  6. Lingkungan Pembelajaran & Pemanfaatan Digital: Ruang kelas yang fleksibel dan media digital / stimulasi (Simulasi PhET, AR, dll.) yang digunakan.
  7. Kemitraan Pembelajaran: Kolaborasi dengan praktisi, orang tua, atau eksternal yang dianjurkan.
  8. Skenario Langkah Pembelajaran (Kegiatan Pembuka, Inti 3M, dan Penutup) yang disesuaikan dengan struktur mode terpilih (${generationMode}):
     - Memahami (meaningful & joyful): Hubungkan pengetahuan baru, diskusikan, atau analisis miskonsepsi.
     - Mengaplikasi (real-world challenge): Kerja kelompok interaktif, unjuk kerja, demonstrasi, atau penggunaan molymod/alat simulatif.
     - Merefleksi (metacognitive reflection & self regulation): Diskusi evaluatif, presentasi produk, umpan balik konstruktif.
  9. Lembara Kerja Peserta Didik (LKPD): LKPD detail yang berjudul ramah, dengan Tujuan, Langkah Kegiatan terurut, dan sekumpulan Pertanyaan/Tugas Diskusi.
  10. Uraian Materi Bacaan Esensial (bahanBacaan): Teks ulasan materi esensial teoretis yang kaya untuk panduan guru & siswa.
  11. 3 Soal HOTS (hotsQuestions): Hubungkan dengan tingkat SOLO Taxonomy, siapkan 3 soal analisis evaluatif tingkat tinggi lengkap dengan kotak "Kunci Jawaban" argumentatif yang kuat.
  `;

  const schema = `
  {
    "topik": "string judul topik materi esensial",
    "kompetensiAwal": "string penjelasan teoretis rinci kompetensi awal prasyarat siswa",
    "profilPancasila": ["DPL2: Kreativitas", "DPL3: Penalaran Kritis", "DPL5: Kolaborasi"],
    "saranaPrasarana": "string penjelasan sarana prasarana yang digunakan",
    "targetPesertaDidik": "Peserta didik regular (visual, auditori, kinestetik) dengan minat digital tinggi",
    "modelPembelajaran": "string model (misal: Problem Based Learning)",
    "kegiatanPembuka": "string deskripsi aktivitas pembuka (Orientasi, Apersepsi, Motivasi)",
    "kegiatanIntiMemahami": "string sintaks aktivitas tahapan Memahami",
    "kegiatanIntiMengaplikasi": "string sintaks aktivitas tahapan Mengaplikasi secara kolaboratif",
    "kegiatanIntiMerefleksi": "string sintaks aktivitas tahapan Merefleksi secara metakognitif",
    "kegiatanPenutup": "string deskripsi aktivitas penutup (Umpan Balik, Simpulan, RTL)",
    "asesmenDiagnostik": "string deskripsi asesmen awal kognitif",
    "asesmenFormatif": "string deskripsi rubrik observasi proses diskusi dan interaksi kelompok",
    "asesmenSumatif": "string deskripsi tes esai akhir tingkat tinggi tertulis",
    "lkpd": "string isi lengkap Lembar Kerja Peserta Didik (LKPD), ramah, berisi: Tujuan, Langkah-Langkah, dan Petunjuk Praktikum/Diskusi serta Tugas Bahan Diskusi",
    "bahanBacaan": "string ringkasan materi bacaan esensial teoritis komprehensif tanpa placeholder",
    "refleksiGuruDanSiswa": "string pertanyaan pemantik evaluasi reflektif",
    "durasiPelajaran": "3x45 menit",
    "nilaiKarakter": "Ketelitian, rasa ingin tahu, dan objektif",
    "lintasDisiplinIlmu": "string disiplin ilmu terhubung",
    "lingkunganPembelajaran": "string deskripsi lingkungan kelas fleksibel",
    "pemanfaatanDigital": "string pemanfaatan app digital simulatif",
    "kemitraanPembelajaran": "string model kolaborasi kemitraan bersama ahli/orang tua/praktisi",
    "praktikPedagogisModel": "Problem Based Learning (PBL) atau model dipilih",
    "praktikPedagogisMetode": "Diskusi kelompok, eksperimen digital, presentasi, tanya jawab",
    "hotsQuestions": [
      {
        "question": "string rincian pertanyaan soal 1 analisa kognitif (HOTS)",
        "answer": "string kunci jawaban argumentatif berbasis konsep mendalam untuk soal 1"
      },
      {
        "question": "string rincian pertanyaan soal 2 analisa kognitif (HOTS)",
        "answer": "string kunci jawaban argumentatif berbasis konsep mendalam untuk soal 2"
      },
      {
        "question": "string rincian pertanyaan soal 3 analisa kognitif (HOTS)",
        "answer": "string kunci jawaban argumentatif berbasis konsep mendalam untuk soal 3"
      }
    ]
  }
  `;

  return await callGeminiProxy(prompt, schema);
}
