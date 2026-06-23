export interface SchoolIdentity {
  namaSekolah: string;
  namaGuru: string;
  namaValidator: string;
  nip: string;
  nipValidator?: string;
  formatTandaTangan?: string;
  mataPelajaran: string;
  fase: 'E' | 'F';
  kelas: string;
  semester: string;
  tahunPelajaran: string;
  jpPerTahun?: string;
  logoProvinsi?: string;
  logoSekolah?: string;
  pemerintahDaerah?: string; // PEMERINTAH PROVINSI SULAWESI TENGGARA
  dinasPendidikan?: string;     // DINAS PENDIDIKAN
  alamatSekolahLengkap?: string; // Jalan Poros ...
  headerKaldikLine1?: string;
  headerKaldikLine2?: string;
  headerKaldikLine3?: string;
  headerKaldikLine4?: string;
  titleKaldik?: string;
  namaKepalaSekolah?: string;
  nipKepalaSekolah?: string;
  cityKaldik?: string;
  dateKaldik?: string;
}

export interface CPElement {
  id: string;
  namaElemen: string;
  deskripsiCP: string;
}

export interface TPItem {
  id: string;
  elemenId: string;
  tpText: string;
  lingkupMateri: string;
  alokasiWaktu: number;
  semester: 'Ganjil' | 'Genap';
  tingkatSOLO: 'Unistructural' | 'Multistructural' | 'Relational' | 'Extended Abstract';
  atpText?: string;
  iktpList?: string[];
}

export interface AlokasiWaktuBulan {
  namaBulan: string;
  mingguTotal: number;
  mingguEfektif: number;
}

export interface KegiatanTidakEfektif {
  id: string;
  bulan: string;
  kegiatan: string;
  minggu: number;
  targetKelas?: string; // e.g. "Semua", "X", "XI", "XII", or comma-separated for specific classes
}

export interface CustomLocalDateOverride {
  id: string; // unique identifier
  bulan: string; // month name, e.g. "Juli"
  tanggal: number; // e.g. 13
  kegiatan: string; // e.g. "Hari Pertama Masuk Sekolah (HPS)"
  warnaBgPreset: string; // can be a preset like 'holiday', or 'custom'
  customBgColor?: string; // custom hex/rgb color e.g. "#FF0000"
  customTextColor?: string; // custom hex/rgb color e.g. "#FFFFFF"
}

export interface AlokasiWaktuPendidikan {
  jamPerMinggu: number;
  bulanGanjil: AlokasiWaktuBulan[];
  bulanGenap: AlokasiWaktuBulan[];
  kegiatanGanjil?: KegiatanTidakEfektif[];
  kegiatanGenap?: KegiatanTidakEfektif[];
  jamCadanganGanjil?: number;
  jamCadanganGenap?: number;
  dateOverrides?: CustomLocalDateOverride[];
}

export interface ProtaItem {
  id: string;
  tpId: string;
  semester: 'Ganjil' | 'Genap';
  alokasiJP: number;
}

export interface PromesMingguMap {
  bulanIdx: number; // 0-5 for ganjil (Jul-Des), 6-11 for genap (Jan-Jun)
  mingguKe: number; // 1-5
  terisi: boolean;
}

export interface PromesItem {
  tpId: string;
  mingguMap: PromesMingguMap[];
}

export interface KKTPItem {
  id: string;
  tpId: string;
  kriteria: string;
  indikatorSOLO: string;
  intervalNilai: {
    perluBimbingan: string; // e.g. "0-64"
    cukup: string; // e.g. "65-75"
    baik: string; // e.g. "76-88"
    sangatBaik: string; // e.g. "89-100"
  };
}

export interface ModulAjarContent {
  id: string;
  tpId: string;
  topik: string;
  pertemuanKe: number;
  alokasiJP: number;
  kompetensiAwal: string;
  profilPancasila: string[];
  saranaPrasarana: string;
  targetPesertaDidik: string;
  modelPembelajaran: string;
  kegiatanPembuka: string;
  kegiatanIntiMemahami: string;  // Deep learning Memahami stage
  kegiatanIntiMengaplikasi: string; // Deep learning Mengaplikasi stage
  kegiatanIntiMerefleksi: string;   // Deep learning Merefleksi stage
  kegiatanPenutup: string;
  asesmenDiagnostik: string;
  asesmenFormatif: string;
  asesmenSumatif: string;
  lkpd: string;
  bahanBacaan: string;
  refleksiGuruDanSiswa: string;
  // SMAN 1 Amonggedo specific fields matching PDF template
  durasiPelajaran?: string;
  nilaiKarakter?: string;
  lintasDisiplinIlmu?: string;
  lingkunganPembelajaran?: string;
  pemanfaatanDigital?: string;
  kemitraanPembelajaran?: string;
  praktikPedagogisModel?: string;
  praktikPedagogisMetode?: string;
  hotsQuestions?: { question: string; answer: string }[];
}

export interface PanduanAkademik {
  id: string;
  mataPelajaran: string;
  kelas: string;
  namaFile: string;
  ukuranFile: string;
  tanggalUnggah: string;
  ringkasanMateri?: string;
  fileData?: string; // base64 or simulated content
}

export interface DrafPerangkat {
  id: string;
  tanggalDibuat: string;
  identitas: SchoolIdentity;
  elemenCP: CPElement[];
  tujuanPembelajaran: TPItem[];
  alokasiWaktu: AlokasiWaktuPendidikan;
  protaList: ProtaItem[];
  promesList: PromesItem[];
  kktpList: KKTPItem[];
  modulAjarList: ModulAjarContent[];
  documentPanduanList?: PanduanAkademik[];
}
