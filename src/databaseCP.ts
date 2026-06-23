import { CPElement, AlokasiWaktuPendidikan } from './types';

export const LIST_MAPEL_UMUM = [
  "Kimia",
  "Fisika",
  "Biologi",
  "Bahasa Indonesia",
  "Matematika"
];

interface MapelDatabaseEntry {
  elemen: CPElement[];
  defaultMateri: {
    FaseE: Array<{ 
      topik: string; 
      lingkup: string; 
      jp: number; 
      tpText?: string;
      atpText?: string;
      iktpList?: string[];
      elemenId?: string;
      tingkatSOLO?: 'Unistructural' | 'Multistructural' | 'Relational' | 'Extended Abstract';
      semester?: 'Ganjil' | 'Genap';
    }>;
    FaseF: Array<{ 
      topik: string; 
      lingkup: string; 
      jp: number; 
      tpText?: string;
      atpText?: string;
      iktpList?: string[];
      elemenId?: string;
      tingkatSOLO?: 'Unistructural' | 'Multistructural' | 'Relational' | 'Extended Abstract';
      semester?: 'Ganjil' | 'Genap';
    }>;
  };
}

export const MAPEL_CP_DATABASE: Record<string, MapelDatabaseEntry> = {
  "Kimia": {
    elemen: [
      {
        id: "kim-el-1",
        namaElemen: "Pemahaman Kimia",
        deskripsiCP: "Menganalisis partikel penyusun materi dan menerapkan konsep stoikiometri dalam berbagai aspek kuantitatif reaksi kimia; dan menerapkan konsep IPA untuk mengatasi permasalahan berkaitan dengan perubahan iklim."
      },
      {
        id: "kim-el-2",
        namaElemen: "Keterampilan Proses",
        deskripsiCP: "Peserta didik terampil melakukan pengamatan fisis, merumuskan hipotesis, merancang eksperimen laboratorium terukur, mengumpulkan data kualitatif serta kuantitatif, menganalisis kesimpulan, serta menyusun desiminasi laporan ilmiah kimia berwawasan ekologis."
      }
    ],
    defaultMateri: {
      FaseE: [
        {
          topik: "Struktur Atom",
          lingkup: "Partikel Penyusun Materi",
          jp: 4,
          elemenId: "kim-el-1",
          tpText: "Menganalisis partikel penyusun materi (atom, molekul, dan ion)",
          atpText: "Menganalisis partikel penyusun materi (atom, molekul, dan ion)",
          semester: "Ganjil",
          tingkatSOLO: "Unistructural",
          iktpList: [
            "Mengidentifikasi contoh materi berbentuk atom, molekul, atau ion di lingkungan sekitar.",
            "Menjelaskan komponen pembentuk molekul unsur dan molekul senyawa.",
            "Mengklasifikasikan zat kimia harian ke dalam kelompok atom, molekul, atau ion."
          ]
        },
        {
          topik: "Struktur Atom",
          lingkup: "Perkembangan Teori Atom",
          jp: 6,
          elemenId: "kim-el-1",
          tpText: "Menganalisis perkembangan model atom dari masa ke masa.",
          atpText: "Menganalisis perkembangan model atom dari masa ke masa.",
          semester: "Ganjil",
          tingkatSOLO: "Multistructural",
          iktpList: [
            "Mengenali ilmuwan pencetus teori-teori atom utama dalam sejarah kimia.",
            "Menggambar model geometris atom mulai dari teori Dalton hingga Mekanika Kuantum.",
            "Mendaftar kelebihan dan kelemahan yang dimiliki oleh masing-masing teori atom.",
            "Membandingkan lintasan elektron Bohr dengan konsep awan elektron (orbital) modern.",
            "Menganalisis fakta eksperimen yang melandasi runtuhnya teori atom Rutherford oleh Bohr.",
            "Merefleksikan bagaimana perkembangan teknologi memengaruhi evolusi model atom."
          ]
        },
        {
          topik: "Struktur Atom",
          lingkup: "Partikel Dasar Penyusun Atom",
          jp: 6,
          elemenId: "kim-el-1",
          tpText: "Menganalisis partikel dasar penyusun atom",
          atpText: "Menganalisis partikel dasar penyusun atom",
          semester: "Ganjil",
          tingkatSOLO: "Relational",
          iktpList: [
            "Menemukan letak nomor atom dan nomor massa suatu unsur pada tabel periodik.",
            "Menghitung jumlah proton, neutron, dan elektron pada atom netral maupun bermuatan (ion).",
            "Membedakan istilah isotop, isobar, dan isoton melalui analisis data notasi atom.",
            "Menganalisis hubungan antara nomor atom dengan identitas unik suatu unsur.",
            "Menganalisis kemiripan sifat kimia unsur kelompok isotop berdasarkan jumlah protonnya.",
            "Menggeneralisasi penentuan massa atom relatif (Ar) berdasarkan kelimpahan isotop di alam."
          ]
        },
        {
          topik: "Sistem Periodik Unsur",
          lingkup: "Pengelompokan SPU & Konfigurasi",
          jp: 6,
          elemenId: "kim-el-1",
          tpText: "Menganalisis pengelompokan unsur-unsur dalam sistem periodik berdasarkan konfigurasi elektronnya.",
          atpText: "Menganalisis pengelompokan unsur-unsur dalam sistem periodik berdasarkan konfigurasi elektronnya.",
          semester: "Ganjil",
          tingkatSOLO: "Relational",
          iktpList: [
            "Mengidentifikasi lajur vertikal (golongan) dan horizontal (periode) pada tabel SPU.",
            "Menuliskan konfigurasi elektron model kulit (Bohr) untuk unsur golongan utama.",
            "Menentukan jumlah elektron valensi suatu atom berdasarkan konfigurasi elektronnya.",
            "Menghubungkan konfigurasi elektron (jumlah kulit dan elektron valensi) dengan letak golongan/periode.",
            "Membandingkan tren sifat keperiodikan unsur (jari-jari, energi ionisasi) dalam satu golongan.",
            "Menggeneralisasi reaktivitas kimia suatu unsur berdasarkan posisinya di tabel periodik."
          ]
        },
        {
          topik: "Stoikiometri",
          lingkup: "Lambang Unsur & Tata Nama",
          jp: 4,
          elemenId: "kim-el-1",
          tpText: "Menerapkan penulisan lambang unsur dan aturan tata nama senyawa kimia.",
          atpText: "Menerapkan penulisan lambang unsur dan aturan tata nama senyawa kimia.",
          semester: "Genap",
          tingkatSOLO: "Multistructural",
          iktpList: [
            "Meniru penulisan lambang unsur berdasarkan aturan baku Berzelius.",
            "Mencocokkan nama populer senyawa kimia harian dengan rumus kimianya.",
            "Memisahkan kation dan anion pembentuk dari rumus senyawa ion poliatomik.",
            "Menerapkan aturan IUPAC untuk menamai senyawa kovalen biner non-logam.",
            "Menerapkan aturan IUPAC dalam menamai senyawa ionik yang mengandung logam transisi.",
            "Menyusun peta konsep klasifikasi senyawa berdasarkan tata nama senyawa asam, basa, dan garam."
          ]
        },
        {
          topik: "Stoikiometri",
          lingkup: "Rumus Empiris & Molekul",
          jp: 6,
          elemenId: "kim-el-1",
          tpText: "Menerapkan konsep rumus empiris dan rumus molekul dalam rumus kimia zat.",
          atpText: "Menerapkan konsep rumus empiris dan rumus molekul dalam rumus kimia zat.",
          semester: "Genap",
          tingkatSOLO: "Relational",
          iktpList: [
            "Mengidentifikasi nilai indeks atom dalam sebuah rumus kimia.",
            "Menjelaskan perbedaan mendasar antara rumus empiris dengan rumus molekul.",
            "Membuat garis besar penyederhanaan rumus molekul menjadi rumus empiris.",
            "Menghubungkan massa molar (Mr) dengan kelipatan rumus empiris untuk mencari rumus molekul.",
            "Menerapkan data persentase komposisi massa unsur untuk memecahkan rumus empiris senyawa.",
            "Berteori mengenai alasan senyawa ionik hanya memiliki rumus empiris tanpa rumus molekul nyata."
          ]
        },
        {
          topik: "Stoikiometri",
          lingkup: "Ciri Reaksi & Penyetaraan",
          jp: 4,
          elemenId: "kim-el-1",
          tpText: "Menganalisis ciri-ciri, proses, dan penyetaraan persamaan reaksi kimia.",
          atpText: "Menganalisis ciri-ciri, proses, dan penyetaraan persamaan reaksi kimia.",
          semester: "Genap",
          tingkatSOLO: "Relational",
          iktpList: [
            "Mengenali tanda fisis terjadinya reaksi (perubahan warna, suhu, gas, endapan)",
            "Melaporkan lambang wujud zat (s, l, g, aq) secara tepat dalam persamaan reaksi.",
            "Menghitung jumlah atom di ruas reaktan dan produk untuk menguji kesetaraan reaksi.",
            "Menerapkan metode penyetaraan reaksi kimia (langsung/aljabar) pada persamaan yang belum setara.",
            "Menganalisis hubungan koefisien reaksi sebagai perbandingan partikel zat yang bereaksi.",
            "Memecahkan penyetaraan reaksi kompleks yang terjadi pada fenomena lingkungan sekitar."
          ]
        },
        {
          topik: "Stoikiometri",
          lingkup: "Hukum Dasar Kimia",
          jp: 6,
          elemenId: "kim-el-1",
          tpText: "Menerapkan hukum-hukum dasar kimia dalam aspek kuantitatif reaksi.",
          atpText: "Menerapkan hukum-hukum dasar kimia dalam aspek kuantitatif reaksi.",
          semester: "Genap",
          tingkatSOLO: "Extended Abstract",
          iktpList: [
            "Mengutip bunyi Hukum Lavoisier, Hukum Proust, Hukum Dalton, dan Hukum Gay-Lussac.",
            "Melaporkan data eksperimen massa zat sebelum dan sesudah reaksi dalam ruang tertutup.",
            "Menghitung perbandingan massa unsur-unsur pembentuk senyawa berdasarkan Hukum Proust.",
            "Membuktikan berlakunya Hukum Kelipatan Perbandingan (Dalton) dari dua jenis senyawa serupa.",
            "Membandingkan volume gas reaktan dan produk berdasarkan Hipotesis Avogadro.",
            "Menggeneralisasi keterkaitan hukum dasar kimia sebagai pondasi perhitungan stoikiometri."
          ]
        },
        {
          topik: "Stoikiometri",
          lingkup: "Konsep Mol & Pereaksi Pembatas",
          jp: 6,
          elemenId: "kim-el-1",
          tpText: "Menerapkan konsep mol dan pereaksi pembatas dalam perhitungan kuantitatif kimia.",
          atpText: "Menerapkan konsep mol dan pereaksi pembatas dalam perhitungan kuantitatif kimia.",
          semester: "Genap",
          tingkatSOLO: "Extended Abstract",
          iktpList: [
            "Mengingat nilai tetapan Avogadro (6,02 x 10^23) dalam konversi jumlah partikel.",
            "Menghitung jumlah mol zat menggunakan jembatan mol (massa, volume STP, partikel).",
            "Menerapkan perbandingan koefisien persamaan reaksi setara untuk menghitung mol zat lain.",
            "Menganalisis zat yang bertindak sebagai pereaksi pembatas dalam suatu reaksi kimia.",
            "Memecahkan perhitungan massa atau volume produk sisa/akhir berdasarkan pereaksi pembatas.",
            "Memecahkan masalah efisiensi rendemen hasil reaksi nyata di laboratorium sekolah."
          ]
        },
        {
          topik: "Kimia Hijau",
          lingkup: "Mitigasi Iklim & Kimia Hijau",
          jp: 6,
          elemenId: "kim-el-1",
          tpText: "Menerapkan prinsip kimia hijau dan konsep IPA untuk memitigasi dampak perubahan iklim.",
          atpText: "Menerapkan prinsip kimia hijau dan konsep IPA untuk memitigasi dampak perubahan iklim.",
          semester: "Genap",
          tingkatSOLO: "Extended Abstract",
          iktpList: [
            "Mengidentifikasi gas-gas rumah kaca hasil aktivitas manusia yang memicu pemanasan global.",
            "Mendaftar 12 prinsip kimia hijau (green chemistry) sebagai pilar pelestarian lingkungan.",
            "Menjelaskan hubungan sebab-akibat emisi karbon industri terhadap perubahan iklim ekstrem.",
            "Menganalisis efektivitas penerapan kimia hijau (seperti plastik ramah lingkungan) di masyarakat.",
            "Menyusun rencana aksi nyata pengurangan jejak karbon personal di lingkungan sekolah SMAN 1 Amonggedo.",
            "Menciptakan solusi aplikatif kreatif menggunakan bahan alam lokal untuk memitigasi polusi lingkungan."
          ]
        }
      ],
      FaseF: [
        { topik: "Stoikiometri Larutan", lingkup: "Molaritas, pengenceran, pereaksi pembatas larutan", jp: 18 },
        { topik: "Laju Reaksi & Energi", lingkup: "Teori tumbukan, faktor suhu, entalpi reaksi fisis", jp: 22 },
        { topik: "Kesetimbangan Kimia", lingkup: "Tetapan Kc/Kp, asas Le Chatelier industri", jp: 20 }
      ]
    }
  },
  "Fisika": {
    elemen: [
      {
        id: "fis-el-1",
        namaElemen: "Pemahaman Fisika",
        deskripsiCP: "Peserta didik mampu memahami konsep energi terbarukan, kinematika gerak lurus dan melingkar, gelombang elektromagnetik, serta termodinamika fisis secara matematis konsep dasar."
      },
      {
        id: "fis-el-2",
        namaElemen: "Keterampilan Proses",
        deskripsiCP: "Siswa mampu mengukur besaran fisis menggunakan instrumen presisi, menganalisis ketidakpastian pengukuran, dan mempresentasikan hasil observasi fisis secara ilmiah."
      }
    ],
    defaultMateri: {
      FaseE: [
        { topik: "Pengukuran & Besaran", lingkup: "Alat ukur mikrometer, jangka sorong, angka penting", jp: 12 },
        { topik: "Energi Terbarukan", lingkup: "Konversi energi matahari, hidro, dan biogas", jp: 16 }
      ],
      FaseF: [
        { topik: "Kinematika Gerak Lurus", lingkup: "Kecepatan sesaat, GLB, GLBB terintegrasi", jp: 16 },
        { topik: "Termodinamika Gas", lingkup: "Hukum termodinamika I-II, efisiensi mesin Carnot", jp: 20 }
      ]
    }
  },
  "Biologi": {
    elemen: [
      {
        id: "bio-el-1",
        namaElemen: "Pemahaman Biologi",
        deskripsiCP: "Peserta didik memahami struktur seluler makhluk hidup, mekanisme transpor membran, pembelahan sel, serta keanekaragaman flora fauna Sulawesi Tenggara."
      },
      {
        id: "bio-el-2",
        namaElemen: "Keterampilan Proses",
        deskripsiCP: "Mengidentifikasi sel mikroskopis, menyusun herba kering, serta merancang kampanye konservasi hayati terarah lokal."
      }
    ],
    defaultMateri: {
      FaseE: [
        { topik: "Keanekaragaman Hayati", lingkup: "Klasifikasi makhluk hidup, keunikan Wallacea", jp: 14 },
        { topik: "Struktur Virus & Bakteri", lingkup: "Siklus replikasi virus, pencegahan pandemi", jp: 14 }
      ],
      FaseF: [
        { topik: "Struktur & Fungsi Sel", lingkup: "Organel sel hewan-tumbuhan, transpor aktif pasif", jp: 18 },
        { topik: "Fisiologi Sistem Tubuh", lingkup: "Sistem sirkulasi dan imunitas tubuh manusia", jp: 24 }
      ]
    }
  },
  "Bahasa Indonesia": {
    elemen: [
      {
        id: "ind-el-1",
        namaElemen: "Menyimak",
        deskripsiCP: "Peserta didik mampu mengevaluasi dan mengkreasi informasi berupa gagasan kritis dari menyimak monolog teks berita."
      },
      {
        id: "ind-el-2",
        namaElemen: "Membaca dan Memirsa",
        deskripsiCP: "Peserta didik memahami, menafsirkan, dan merefleksi teks sastra berupa hikayat kuno dan cerpen modern."
      }
    ],
    defaultMateri: {
      FaseE: [
        { topik: "Teks Laporan Hasil Observasi", lingkup: "Struktur teks LHO, deskripsi manfaat obyektif", jp: 12 },
        { topik: "Teks Anekdot Sindiran", lingkup: "Analisis makna tersirat humor kritik sosial", jp: 12 }
      ],
      FaseF: [
        { topik: "Menggali Teks Eksplanasi", lingkup: "Konjungsi kausalitas fisis fenomena alam", jp: 16 },
        { topik: "Resensi Cerpen Sastra", lingkup: "Kritik sastra, nilai intrinsik ekstrinsik hikayat", jp: 16 }
      ]
    }
  },
  "Matematika": {
    elemen: [
      {
        id: "mat-el-1",
        namaElemen: "Bilangan",
        deskripsiCP: "Peserta didik dapat menggeneralisasi pemahaman mengenai eksponen, bentuk akar, sistem fungsi logaritma keuangan."
      },
      {
        id: "mat-el-2",
        namaElemen: "Aljabar",
        deskripsiCP: "Peserta didik mampu menyelesaikan sistem persamaan linear tiga variabel dan sistem pertidaksamaan kuadrat kompleks."
      }
    ],
    defaultMateri: {
      FaseE: [
        { topik: "Eksponen & Bentuk Akar", lingkup: "Persamaan eksponensial dasar, penyederhanaan akar", jp: 14 },
        { topik: "Barisan & Deret", lingkup: "Aritmetika dan geometri pertumbuhan bunga majemuk", jp: 14 }
      ],
      FaseF: [
        { topik: "Fungsi Komposisi & Invers", lingkup: "Pemetaan fungsi g(f(x)), pengujian determinan invers", jp: 16 },
        { topik: "Geometri Lingkaran", lingkup: "Persamaan lingkaran, garis singgung lingkaran luar", jp: 20 }
      ]
    }
  }
};

export const DEFAULT_ALOKASI_WAKTU = (semesterMode: string): AlokasiWaktuPendidikan => {
  return {
    jamPerMinggu: 3,
    bulanGanjil: [
      { namaBulan: "Juli", mingguTotal: 5, mingguEfektif: 1 },
      { namaBulan: "Agustus", mingguTotal: 4, mingguEfektif: 4 },
      { namaBulan: "September", mingguTotal: 4, mingguEfektif: 4 },
      { namaBulan: "Oktober", mingguTotal: 5, mingguEfektif: 5 },
      { namaBulan: "November", mingguTotal: 4, mingguEfektif: 4 },
      { namaBulan: "Desember", mingguTotal: 5, mingguEfektif: 0 }
    ],
    bulanGenap: [
      { namaBulan: "Januari", mingguTotal: 4, mingguEfektif: 4 },
      { namaBulan: "Februari", mingguTotal: 4, mingguEfektif: 3 },
      { namaBulan: "Maret", mingguTotal: 4, mingguEfektif: 2 },
      { namaBulan: "April", mingguTotal: 5, mingguEfektif: 5 },
      { namaBulan: "Mei", mingguTotal: 4, mingguEfektif: 4 },
      { namaBulan: "Juni", mingguTotal: 5, mingguEfektif: 0 }
    ],
    kegiatanGanjil: [
      { id: "act-ganjil-1", bulan: "Juli", kegiatan: "PPDB/MPLS", minggu: 3 },
      { id: "act-ganjil-2", bulan: "Juli", kegiatan: "Kegiatan Awal Masuk Sekolah", minggu: 1 },
      { id: "act-ganjil-3", bulan: "Desember", kegiatan: "Ulangan Praktek, Sumatif Akhir Semester", minggu: 2 },
      { id: "act-ganjil-4", bulan: "Desember", kegiatan: "Porseni", minggu: 1 },
      { id: "act-ganjil-5", bulan: "Desember", kegiatan: "Libur Semester", minggu: 2 }
    ],
    kegiatanGenap: [
      { id: "act-genap-1", bulan: "Februari", kegiatan: "Libur Awal Puasa", minggu: 1 },
      { id: "act-genap-2", bulan: "Maret", kegiatan: "Libur Idul Fitri", minggu: 2 },
      { id: "act-genap-3", bulan: "Juni", kegiatan: "Ulangan Praktek, Penilaian Sumatif", minggu: 2 },
      { id: "act-genap-4", bulan: "Juni", kegiatan: "Persiapan Penerimaan Raport", minggu: 1 },
      { id: "act-genap-5", bulan: "Juni", kegiatan: "Libur Semester", minggu: 1 }
    ],
    jamCadanganGanjil: 3,
    jamCadanganGenap: 0
  };
};
