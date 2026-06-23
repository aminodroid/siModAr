import React, { useState } from 'react';
import { Calendar, FileSpreadsheet, Plus, Trash2, ArrowRightLeft, Layout, Sparkles, Sliders, CheckCircle, HelpCircle, FileText, Printer, FileDown, ChevronDown, RefreshCw, AlertTriangle, Info, CloudLightning } from 'lucide-react';
import { AlokasiWaktuPendidikan, SchoolIdentity, TPItem, KegiatanTidakEfektif } from '../types';
import { saveCentralKaldik } from '../utils/cloudSync';
import { exportToWord, printElement } from '../utils';

interface AlokasiWaktuProps {
  identitas: SchoolIdentity;
  alokasiWaktu: AlokasiWaktuPendidikan;
  tujuanPembelajaran: TPItem[];
  darkMode: boolean;
  userRole: 'guru' | 'admin';
  onWeeksChange: (semester: 'ganjil' | 'genap', idx: number, field: 'mingguTotal' | 'mingguEfektif', val: number) => void;
  onJamChange: (val: number) => void;
  onUpdateTP: (id: string, field: keyof TPItem, val: any) => void;
  onUpdateAlokasiWaktu: (val: AlokasiWaktuPendidikan) => void;
  onIdentitasChange?: (field: keyof SchoolIdentity, val: string) => void;
}

const indonesianMonths: { [key: string]: { index: number; year: number } } = {
  juli: { index: 6, year: 2026 },
  agustus: { index: 7, year: 2026 },
  september: { index: 8, year: 2026 },
  oktober: { index: 9, year: 2026 },
  nopember: { index: 10, year: 2026 },
  november: { index: 10, year: 2026 },
  desember: { index: 11, year: 2026 },
  januari: { index: 0, year: 2027 },
  februari: { index: 1, year: 2027 },
  maret: { index: 2, year: 2027 },
  april: { index: 3, year: 2027 },
  mei: { index: 4, year: 2027 },
  juni: { index: 5, year: 2027 }
};

const isNationalHoliday = (monthName: string, dayNum: number) => {
  const m = monthName.toLowerCase().trim();
  if (m === 'agustus') {
    return dayNum === 17 || dayNum === 25;
  }
  if (m === 'desember') {
    return dayNum === 25;
  }
  if (m === 'januari') {
    return dayNum === 1 || dayNum === 5;
  }
  if (m === 'februari') {
    return dayNum === 6;
  }
  if (m === 'maret') {
    return dayNum === 9 || dayNum === 10 || dayNum === 11 || dayNum === 26;
  }
  if (m === 'mei') {
    return dayNum === 1 || dayNum === 6;
  }
  if (m === 'juni') {
    return dayNum === 1;
  }
  return false;
};

const getMonthCalendarGrid = (monthName: string) => {
  const norm = monthName.toLowerCase().trim();
  const info = indonesianMonths[norm];
  if (!info) {
    return Array.from({ length: 7 }, () => Array(6).fill(null));
  }
  
  const { index, year } = info;
  const grid: (number | null)[][] = Array.from({ length: 7 }, () => Array(6).fill(null));
  
  const firstDay = new Date(year, index, 1);
  const totalDays = new Date(year, index + 1, 0).getDate();
  
  let currentColumn = 0;
  for (let day = 1; day <= totalDays; day++) {
    const d = new Date(year, index, day);
    const dayOfWeek = d.getDay();
    
    if (day > 1 && dayOfWeek === 0) {
      currentColumn++;
    }
    
    if (currentColumn < 6) {
      grid[dayOfWeek][currentColumn] = day;
    }
  }
  return grid;
};

export default function AlokasiWaktu({
  identitas,
  alokasiWaktu,
  tujuanPembelajaran,
  darkMode,
  userRole,
  onWeeksChange,
  onJamChange,
  onUpdateTP,
  onUpdateAlokasiWaktu,
  onIdentitasChange
}: AlokasiWaktuProps) {

  // Layout Engine States
  const [paperFormat, setPaperFormat] = useState<'A4' | 'F4'>('F4');
  const [orientation, setOrientation] = useState<'Portrait' | 'Landscape'>('Landscape');
  const [activeSemesterTab, setActiveSemesterTab] = useState<'Ganjil' | 'Genap'>('Ganjil');
  const [viewMode, setViewMode] = useState<'table' | 'visual_kaldik'>('table');
  const [showCustomizer, setShowCustomizer] = useState<boolean>(false);

  // States and Handlers for Admin Date Customizations
  const [selectedDates, setSelectedDates] = useState<{ monthName: string; tanggal: number; }[]>([]);
  const [showMultiEditModal, setShowMultiEditModal] = useState(false);
  const [editKegiatanTxt, setEditKegiatanTxt] = useState('');
  const [editBgColor, setEditBgColor] = useState('#E21C26');
  const [editTextColor, setEditTextColor] = useState('#FFFFFF');

  const handleToggleDateSelection = (monthName: string, tanggal: number) => {
    if (userRole !== 'admin') return;
    
    setSelectedDates(prev => {
      const exists = prev.some(d => d.monthName.toLowerCase().trim() === monthName.toLowerCase().trim() && d.tanggal === tanggal);
      if (exists) {
        return prev.filter(d => !(d.monthName.toLowerCase().trim() === monthName.toLowerCase().trim() && d.tanggal === tanggal));
      } else {
        return [...prev, { monthName, tanggal }];
      }
    });
  };

  const handleSaveMultiOverrides = () => {
    if (selectedDates.length === 0) return;
    
    const overrides = alokasiWaktu.dateOverrides || [];
    let nextOverrides = overrides.filter(o => {
      return !selectedDates.some(d => d.monthName.toLowerCase().trim() === o.bulan.toLowerCase().trim() && d.tanggal === o.tanggal);
    });

    selectedDates.forEach(date => {
      nextOverrides.push({
        id: `${date.monthName}-${date.tanggal}-${Math.random().toString(36).substring(2,5)}`,
        bulan: date.monthName,
        tanggal: date.tanggal,
        kegiatan: editKegiatanTxt,
        warnaBgPreset: 'custom',
        customBgColor: editBgColor,
        customTextColor: editTextColor
      });
    });

    onUpdateAlokasiWaktu({
      ...alokasiWaktu,
      dateOverrides: nextOverrides
    });

    setSelectedDates([]);
    setShowMultiEditModal(false);
    setEditKegiatanTxt('');
  };

  const handleRemoveMultiOverrides = () => {
    if (selectedDates.length === 0) return;

    const overrides = alokasiWaktu.dateOverrides || [];
    const nextOverrides = overrides.filter(o => {
      return !selectedDates.some(d => d.monthName.toLowerCase().trim() === o.bulan.toLowerCase().trim() && d.tanggal === o.tanggal);
    });

    onUpdateAlokasiWaktu({
      ...alokasiWaktu,
      dateOverrides: nextOverrides
    });

    setSelectedDates([]);
    setShowMultiEditModal(false);
    setEditKegiatanTxt('');
  };

  const triggerLogoUpload = (field: 'logoProvinsi' | 'logoSekolah', file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onIdentitasChange(field, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Cloud sync states for admin
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'success' | 'error' | null>(null);

  // AI Upload States
  const [analyzingFile, setAnalyzingFile] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [selectedFileForAi, setSelectedFileForAi] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Local state for adding activities
  const [addMonth, setAddMonth] = useState<string>('Juli');
  const [addActivity, setAddActivity] = useState<string>('');
  const [addWeeks, setAddWeeks] = useState<number>(1);
  const [addTargetKelas, setAddTargetKelas] = useState<string>('Semua Kelas');

  // Fallback defaults for Kegiatan Tidak Efektif
  const defaultKegiatanGanjil: KegiatanTidakEfektif[] = [
    { id: "act-ganjil-1", bulan: "Juli", kegiatan: "PPDB/MPLS", minggu: 3 },
    { id: "act-ganjil-2", bulan: "Juli", kegiatan: "Kegiatan Awal Masuk Sekolah", minggu: 1 },
    { id: "act-ganjil-3", bulan: "Desember", kegiatan: "Ulangan Praktek, Sumatif Akhir Semester", minggu: 2 },
    { id: "act-ganjil-4", bulan: "Desember", kegiatan: "Porseni", minggu: 1 },
    { id: "act-ganjil-5", bulan: "Desember", kegiatan: "Libur Semester", minggu: 2 }
  ];

  const defaultKegiatanGenap: KegiatanTidakEfektif[] = [
    { id: "act-genap-1", bulan: "Februari", kegiatan: "Libur Awal Puasa", minggu: 1 },
    { id: "act-genap-2", bulan: "Maret", kegiatan: "Libur Idul Fitri", minggu: 2 },
    { id: "act-genap-3", bulan: "Juni", kegiatan: "Ulangan Praktek, Penilaian Sumatif", minggu: 2 },
    { id: "act-genap-4", bulan: "Juni", kegiatan: "Persiapan Penerimaan Raport", minggu: 1 },
    { id: "act-genap-5", bulan: "Juni", kegiatan: "Libur Semester", minggu: 1 }
  ];

  const kegiatanGanjil = alokasiWaktu.kegiatanGanjil || defaultKegiatanGanjil;
  const kegiatanGenap = alokasiWaktu.kegiatanGenap || defaultKegiatanGenap;

  const isKegiatanApplicable = (k: KegiatanTidakEfektif) => {
    if (!k.targetKelas || k.targetKelas === 'Semua Kelas' || k.targetKelas === '') return true;
    if ((userRole as string) === 'admin') return true; // Admin sees all deductions by default
    
    // Guru side: only deduct if it matches their specific class
    const teacherClass = (identitas.kelas || '').toUpperCase();
    const target = k.targetKelas.toUpperCase();
    
    if (target === 'X' && teacherClass.includes('X') && !teacherClass.includes('XI') && !teacherClass.includes('XII')) return true;
    if (target === 'XI' && teacherClass.includes('XI') && !teacherClass.includes('XII')) return true;
    if (target === 'XII' && teacherClass.includes('XII')) return true;
    
    return target.includes(teacherClass) || teacherClass.includes(target);
  };

  const getDayActivity = (monthName: string, weekIdx: number, dayNum: number) => {
    // Check custom overriding first
    const overrides = alokasiWaktu.dateOverrides || [];
    const override = overrides.find(o => o.bulan.toLowerCase().trim() === monthName.toLowerCase().trim() && o.tanggal === dayNum);
    if (override && override.kegiatan) {
      return { id: override.id, bulan: override.bulan, kegiatan: override.kegiatan, minggu: 1 };
    }

    const isGasal = ['juli', 'agustus', 'september', 'oktober', 'nopember', 'november', 'desember'].includes(monthName.toLowerCase());
    const activities = isGasal ? kegiatanGanjil : kegiatanGenap;
    
    // Find activities for this month
    const monthActs = activities.filter(a => a.bulan.toLowerCase().trim() === monthName.toLowerCase().trim() && isKegiatanApplicable(a));
    
    // Distribute weeks of activities in this month
    let weekOffset = 0;
    for (const act of monthActs) {
      const startWeek = weekOffset + 1;
      const endWeek = weekOffset + act.minggu;
      if (weekIdx >= startWeek && weekIdx <= endWeek) {
        return act;
      }
      weekOffset += act.minggu;
    }
    return null;
  };

  const getCellStyles = (monthName: string, weekIdx: number, dayNum: number, dayOfWeek: number) => {
    // Check if custom date overriding is present
    const overrides = alokasiWaktu.dateOverrides || [];
    const override = overrides.find(o => o.bulan.toLowerCase().trim() === monthName.toLowerCase().trim() && o.tanggal === dayNum);
    
    if (override && override.warnaBgPreset) {
      const preset = override.warnaBgPreset;
      if (preset === 'custom' || override.customBgColor || override.customTextColor) {
        const customStyle: React.CSSProperties = {
          backgroundColor: override.customBgColor || '#FFFFFF',
          color: override.customTextColor || '#000000',
          WebkitPrintColorAdjust: 'exact',
          colorAdjust: 'exact',
        } as any;
        return {
          bg: 'border border-black font-extrabold print:border-black',
          style: customStyle,
          label: `${dayNum}`
        };
      }
      if (preset === 'holiday') {
        return {
          bg: 'bg-[#E21C26] text-white font-black border border-black print:bg-[#E21C26] print:text-white',
          label: `${dayNum}`
        };
      }
      if (preset === 'sunday') {
        return {
          bg: 'bg-red-100 text-red-800 font-extrabold border border-black print:bg-red-100 print:text-red-800',
          label: `${dayNum}`
        };
      }
      if (preset === 'libur_khusus') {
        return {
          bg: 'bg-rose-500 text-white font-bold border border-black print:bg-rose-500 print:text-white',
          label: `${dayNum}`
        };
      }
      if (preset === 'ppdb_mpls') {
        return {
          bg: 'bg-blue-600 text-white font-bold border border-black print:bg-blue-600 print:text-white',
          label: `${dayNum}`
        };
      }
      if (preset === 'asesmen') {
        return {
          bg: 'bg-[#4CAF50] text-white font-black border border-black print:bg-[#4CAF50] print:text-white',
          label: `${dayNum}`
        };
      }
      if (preset === 'rapor') {
        return {
          bg: 'bg-yellow-400 text-black font-extrabold border border-black print:bg-yellow-400 print:text-black',
          label: `${dayNum}`
        };
      }
      if (preset === 'kegiatan_sekolah') {
        return {
          bg: 'bg-amber-400 text-black font-bold border border-black print:bg-amber-400 print:text-black',
          label: `${dayNum}`
        };
      }
      if (preset === 'standard_kbm') {
        return {
          bg: 'bg-white text-slate-900 border border-black',
          label: `${dayNum}`
        };
      }
    }

    // 1. Check if national holiday (vibrant Indonesian flag blood red)
    if (isNationalHoliday(monthName, dayNum)) {
      return {
        bg: 'bg-[#E21C26] text-white font-black border border-black print:bg-[#E21C26] print:text-white',
        label: `${dayNum}`
      };
    }
    
    // 2. Check if Sunday (distinct light red background, black text)
    if (dayOfWeek === 0) {
      return {
        bg: 'bg-red-100 text-red-800 font-extrabold border border-black print:bg-red-100 print:text-red-800',
        label: `${dayNum}`
      };
    }
    
    // 3. Check school activities
    const act = getDayActivity(monthName, weekIdx, dayNum);
    if (act) {
      const name = act.kegiatan.toLowerCase();
      if (name.includes('libur')) {
        return {
          bg: 'bg-rose-500 text-white font-bold border border-black print:bg-rose-500 print:text-white',
          label: `${dayNum}`
        };
      }
      if (name.includes('ppdb') || name.includes('mpls') || name.includes('awal')) {
        return {
          bg: 'bg-blue-600 text-white font-bold border border-black print:bg-blue-600 print:text-white',
          label: `${dayNum}`
        };
      }
      if (name.includes('penilaian') || name.includes('ujian') || name.includes('sumatif') || name.includes('ulangan') || name.includes('asesmen')) {
        return {
          bg: 'bg-[#4CAF50] text-white font-black border border-black print:bg-[#4CAF50] print:text-white', // banana leaf green
          label: `${dayNum}`
        };
      }
      if (name.includes('rapor') || name.includes('raport') || name.includes('pbr') || name.includes('buku')) {
        return {
          bg: 'bg-yellow-400 text-black font-extrabold border border-black print:bg-yellow-400 print:text-black',
          label: `${dayNum}`
        };
      }
      // Other activities
      return {
        bg: 'bg-amber-400 text-black font-bold border border-black print:bg-amber-400 print:text-black',
        label: `${dayNum}`
      };
    }
    
    // Standard school day
    return {
      bg: 'bg-white text-slate-900 border border-black',
      label: `${dayNum}`
    };
  };

  const getMonthlyTidakEfektifWeeks = (namaBulan: string, kegList: KegiatanTidakEfektif[]) => {
    return kegList
      .filter(k => k.bulan.toLowerCase() === namaBulan.toLowerCase())
      .filter(isKegiatanApplicable)
      .reduce((sum, k) => sum + (k.minggu || 0), 0);
  };

  const computedBulanGanjil = alokasiWaktu.bulanGanjil.map(b => ({
    ...b,
    mingguEfektif: Math.max(0, b.mingguTotal - getMonthlyTidakEfektifWeeks(b.namaBulan, kegiatanGanjil))
  }));

  const computedBulanGenap = alokasiWaktu.bulanGenap.map(b => ({
    ...b,
    mingguEfektif: Math.max(0, b.mingguTotal - getMonthlyTidakEfektifWeeks(b.namaBulan, kegiatanGenap))
  }));

  // SMAN 1 Amonggedo Reference Calibration Data Sultra 2026/2027
  const resetToOfficialCalendar = () => {
    onUpdateAlokasiWaktu({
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
      kegiatanGanjil: defaultKegiatanGanjil,
      kegiatanGenap: defaultKegiatanGenap,
      jamCadanganGanjil: 3,
      jamCadanganGenap: 0
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFileForAi(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFileForAi(e.dataTransfer.files[0]);
    }
  };

  const processAIAnalysis = async () => {
    if (!selectedFileForAi) {
      alert("Pilih file Kalender Pendidikan terlebih dahulu!");
      return;
    }

    setAnalyzingFile(true);
    setAiProgress(10);
    
    try {
      const reader = new FileReader();
      
      const fileData = await new Promise<string>((resolve, reject) => {
        reader.onloadend = () => {
          const base64Data = reader.result?.toString().split(',')[1];
          if (base64Data) resolve(base64Data);
          else reject(new Error("Gagal membaca file"));
        };
        reader.onerror = reject;
        reader.readAsDataURL(selectedFileForAi);
      });
      
      setAiProgress(30);

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
           prompt: 'Ekstrak',
           contents: [
              "Analisis kalender pendidikan dalam dokumen/gambar ini. Hitung jumlah total minggu per bulan dari Juli hingga Juni, serta minggu yang efektif dan tidak efektif. Ekstrak data kegiatan libur, sumatif, dsb. Jika ada kegiatan yang SPESIFIK hanya untuk Kelas tertentu (contoh: Ujian Akhir hanya Kelas XII), tentukan di targetKelas. Tulis 'X', 'XI', atau 'XII', atau gabungannya. Jika berlaku umum, isi dengan 'Semua Kelas'. Kembalikan data murni berupa JSON dengan skema persis seperti ini: { \"bulanGanjil\": [{\"namaBulan\": \"Juli\", \"mingguTotal\": 5, \"mingguEfektif\": 1}], \"bulanGenap\": [], \"kegiatanGanjil\": [{\"id\": \"act-ai-1\", \"bulan\": \"Juli\", \"kegiatan\": \"Liburan Awal\", \"minggu\": 2, \"targetKelas\": \"Semua Kelas\"}], \"kegiatanGenap\": [] }",
              { inlineData: { data: fileData, mimeType: selectedFileForAi.type } }
           ],
           systemInstruction: "Anda adalah asisten data. Tugas Anda mengekstrak Kalender Pendidikan ke dalam JSON. JANGAN sertakan markdown, markdown blocks (```json), atau teks pengantar/penutup apapun. HANYA OUTPUT JSON VALID MURNI.",
        }),
      });

      setAiProgress(70);

      const raw = await response.json();
      
      if (raw.error) {
        alert('Error: ' + raw.error);
        setAnalyzingFile(false);
        setAiProgress(0);
        return;
      }
      
      setAiProgress(90);

      let cleaned = raw.text.replace(/```json/g, '').replace(/```/g, '').trim();
      const data = JSON.parse(cleaned);

      onUpdateAlokasiWaktu({
        ...alokasiWaktu,
        bulanGanjil: data.bulanGanjil || computedBulanGanjil,
        bulanGenap: data.bulanGenap || computedBulanGenap,
        kegiatanGanjil: data.kegiatanGanjil || kegiatanGanjil,
        kegiatanGenap: data.kegiatanGenap || kegiatanGenap
      });
      
      setAiProgress(100);
      setTimeout(() => {
        alert("Berhasil menganalisis Kalender Pendidikan dengan AI Gemini!");
        setSelectedFileForAi(null);
        setAiProgress(0);
        setAnalyzingFile(false);
      }, 500);

    } catch (err: any) {
      console.error(err);
      alert("Gagal menganalisis file. Periksa format file Anda.");
      setAnalyzingFile(false);
      setAiProgress(0);
    }
  };

  // Mutators for Kegiatan Tidak Efektif
  const handleAddKegiatan = () => {
    if (!addActivity.trim()) return;
    const list = activeSemesterTab === 'Ganjil' ? [...kegiatanGanjil] : [...kegiatanGenap];
    list.push({
      id: "act-custom-" + Math.random().toString(36).substring(2, 9),
      bulan: addMonth,
      kegiatan: addActivity,
      minggu: addWeeks,
      targetKelas: addTargetKelas
    });

    if (activeSemesterTab === 'Ganjil') {
      onUpdateAlokasiWaktu({ ...alokasiWaktu, kegiatanGanjil: list });
    } else {
      onUpdateAlokasiWaktu({ ...alokasiWaktu, kegiatanGenap: list });
    }
    setAddActivity('');
  };

  const handleDeleteKegiatan = (id: string) => {
    if (activeSemesterTab === 'Ganjil') {
      const filtered = kegiatanGanjil.filter(k => k.id !== id);
      onUpdateAlokasiWaktu({ ...alokasiWaktu, kegiatanGanjil: filtered });
    } else {
      const filtered = kegiatanGenap.filter(k => k.id !== id);
      onUpdateAlokasiWaktu({ ...alokasiWaktu, kegiatanGenap: filtered });
    }
  };

  // Filtered lists for current user view
  const applicableKegiatanGanjil = kegiatanGanjil.filter(isKegiatanApplicable);
  const applicableKegiatanGenap = kegiatanGenap.filter(isKegiatanApplicable);

  // Math totals for calendars
  const sumTotalWeeks = (bulanList: any[]) => bulanList.reduce((acc, b) => acc + (b.mingguTotal || 0), 0);
  const sumEfektifWeeks = (bulanList: any[]) => bulanList.reduce((acc, b) => acc + (b.mingguEfektif || 0), 0);

  const ganjilTotalWeeks = sumTotalWeeks(computedBulanGanjil);
  const ganjilEfektifWeeks = sumEfektifWeeks(computedBulanGanjil);
  const ganjilTidakEfektifWeeks = ganjilTotalWeeks - ganjilEfektifWeeks;

  const genapTotalWeeks = sumTotalWeeks(computedBulanGenap);
  const genapEfektifWeeks = sumEfektifWeeks(computedBulanGenap);
  const genapTidakEfektifWeeks = genapTotalWeeks - genapEfektifWeeks;

  // Constants
  const jamPerMinggu = alokasiWaktu.jamPerMinggu || 3;

  // Semester Ganjil Precise Year Calculations
  const ganjilBanyaknyaJP = ganjilEfektifWeeks * jamPerMinggu;
  const tpsForGanjil = tujuanPembelajaran.filter(t => t.semester === 'Ganjil');
  const distributionGanjilMap: { [topic: string]: { jp: number; tpIds: string[] } } = {};
  tpsForGanjil.forEach(tp => {
    const topic = tp.lingkupMateri || "Tanpa Topik";
    if (!distributionGanjilMap[topic]) {
      distributionGanjilMap[topic] = { jp: 0, tpIds: [] };
    }
    distributionGanjilMap[topic].jp += tp.alokasiWaktu || 0;
    distributionGanjilMap[topic].tpIds.push(tp.id);
  });
  const distributedGanjilTopics = Object.keys(distributionGanjilMap).map(topic => ({
    topic,
    jp: distributionGanjilMap[topic].jp,
    tpIds: distributionGanjilMap[topic].tpIds
  }));
  const totalDistributedGanjilJP = distributedGanjilTopics.reduce((acc, d) => acc + d.jp, 0);
  const computedGanjilJamCadangan = Math.max(0, ganjilBanyaknyaJP - totalDistributedGanjilJP);
  const jamPelajaranEfektifGanjilBersih = ganjilBanyaknyaJP - computedGanjilJamCadangan;

  // Semester Genap Precise Year Calculations
  const genapBanyaknyaJP = genapEfektifWeeks * jamPerMinggu;
  const tpsForGenap = tujuanPembelajaran.filter(t => t.semester === 'Genap');
  const distributionGenapMap: { [topic: string]: { jp: number; tpIds: string[] } } = {};
  tpsForGenap.forEach(tp => {
    const topic = tp.lingkupMateri || "Tanpa Topik";
    if (!distributionGenapMap[topic]) {
      distributionGenapMap[topic] = { jp: 0, tpIds: [] };
    }
    distributionGenapMap[topic].jp += tp.alokasiWaktu || 0;
    distributionGenapMap[topic].tpIds.push(tp.id);
  });
  const distributedGenapTopics = Object.keys(distributionGenapMap).map(topic => ({
    topic,
    jp: distributionGenapMap[topic].jp,
    tpIds: distributionGenapMap[topic].tpIds
  }));
  const totalDistributedGenapJP = distributedGenapTopics.reduce((acc, d) => acc + d.jp, 0);
  const computedGenapJamCadangan = Math.max(0, genapBanyaknyaJP - totalDistributedGenapJP);
  const jamPelajaranEfektifGenapBersih = genapBanyaknyaJP - computedGenapJamCadangan;

  // Active inputs corresponding to activeSemesterTab (UI ONLY)
  const activeTotalWeeks = activeSemesterTab === 'Ganjil' ? ganjilTotalWeeks : genapTotalWeeks;
  const activeEfektifWeeks = activeSemesterTab === 'Ganjil' ? ganjilEfektifWeeks : genapEfektifWeeks;
  const activeTidakEfektifWeeks = activeSemesterTab === 'Ganjil' ? ganjilTidakEfektifWeeks : genapTidakEfektifWeeks;
  const activeKegiatanList = activeSemesterTab === 'Ganjil' ? kegiatanGanjil : kegiatanGenap;
  const activeBanyaknyaJP = activeSemesterTab === 'Ganjil' ? ganjilBanyaknyaJP : genapBanyaknyaJP;
  const totalDistributedJP = activeSemesterTab === 'Ganjil' ? totalDistributedGanjilJP : totalDistributedGenapJP;
  const distributedTopics = activeSemesterTab === 'Ganjil' ? distributedGanjilTopics : distributedGenapTopics;
  const computedJamCadangan = activeSemesterTab === 'Ganjil' ? computedGanjilJamCadangan : computedGenapJamCadangan;
  const jamPelajaranEfektifBersih = activeSemesterTab === 'Ganjil' ? jamPelajaranEfektifGanjilBersih : jamPelajaranEfektifGenapBersih;

  // Handle inline change of topic alokasi waktu
  const handleTopicJPChange = (tpIds: string[], nextJP: number) => {
    // Distribute nextJP equally among grouped TPs or allocate to the first one and reset others
    if (tpIds.length === 0) return;
    const share = Math.floor(nextJP / tpIds.length);
    const remainder = nextJP % tpIds.length;

    tpIds.forEach((id, index) => {
      onUpdateTP(id, 'alokasiWaktu', share + (index === 0 ? remainder : 0));
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn text-justify">
      
      {/* Dynamic CSS injecting precise layout style rules for realistic print engine */}
      <style>{`
        @media print {
          @page {
            size: ${paperFormat === 'F4' ? '330mm 215mm' : '297mm 210mm'} ${orientation.toLowerCase()};
            margin: 10mm 10mm 10mm 30mm !important; /* Binding margin kiri 30mm */
          }
          
          body {
            background-color: white !important;
            color: black !important;
          }
          
          body * {
            visibility: hidden;
          }
          
          /* Unblock container overflow limiters so it handles pagination and doesn't cut off */
          html, body, #root, .min-h-screen, main, div {
            height: auto !important;
            overflow: visible !important;
            max-height: none !important;
          }

          /* Clean ancestor background/borders during printing to prevent dark blocks and overlaps */
          body, #root, html {
            background: transparent !important;
            background-color: transparent !important;
          }
          
          /* Target outer divs and reset them to prevent theme coloring or spacing issues, excluding target sections */
          div:not(#print-section-school-calendar):not(#print-section-school-calendar *):not(#print-section-4):not(#print-section-4 *) {
            background-color: transparent !important;
            background-image: none !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          ${viewMode === 'table' ? `
            #print-section-4, #print-section-4 * {
              visibility: visible !important;
            }
            #print-section-4 {
              display: block !important;
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              max-width: none !important;
              box-shadow: none !important;
              padding: 0 !important;
              margin: 0 !important;
              border: none !important;
              background: white !important;
              color: black !important;
              font-size: ${paperFormat === 'A4' ? '9px' : '10.5px'} !important;
            }
          ` : `
            #print-section-school-calendar, #print-section-school-calendar * {
              visibility: visible !important;
            }
            #print-section-school-calendar {
              display: block !important;
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              max-width: none !important;
              box-shadow: none !important;
              padding: 0 !important;
              margin: 0 !important;
              border: none !important;
              background: white !important;
              color: black !important;
              font-size: 8.5px !important;
            }
          `}

          /* Force browser color reproduction for custom RGB calendar dates and preset markings */
          #print-section-school-calendar,
          #print-section-school-calendar table,
          #print-section-school-calendar td,
          #print-section-school-calendar th,
          #print-section-school-calendar div,
          #print-section-school-calendar span,
          #print-section-4,
          #print-section-4 table,
          #print-section-4 td,
          #print-section-4 th,
          #print-section-4 div {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          .printable-table th {
            padding: ${paperFormat === 'A4' ? '4px 6px' : '8px 10px'} !important;
            font-size: ${paperFormat === 'A4' ? '9px' : '10px'} !important;
            background-color: #f1f5f9 !important;
            border: 1px solid #718096 !important;
          }
          .printable-table td {
            padding: ${paperFormat === 'A4' ? '4px 6px' : '7px 9px'} !important;
            font-size: ${paperFormat === 'A4' ? '8.5px' : '10px'} !important;
            border: 1px solid #718096 !important;
            page-break-inside: avoid !important;
          }
          tr {
            page-break-inside: avoid !important;
          }
          thead {
            display: table-header-group !important;
          }
          .signature-box {
            page-break-inside: avoid !important;
            margin-top: 25px !important;
          }
          .print-page {
            page-break-after: always !important;
          }
          .print-page:last-child {
            page-break-after: avoid !important;
          }
        }
      `}</style>

      {/* Title block */}
      <div className="flex justify-between items-start lg:items-center flex-col lg:flex-row gap-4 border-b pb-3 dark:border-slate-800">
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono uppercase">
            <Calendar className="w-5 h-5 text-emerald-400" />
            ANALISIS KALENDER PENDIDIKAN
          </h3>
          <p className="text-[11px] text-slate-400">Analisis Alokasi Hari & Minggu Efektif Berdasarkan Kalender Pendidikan Provinsi.</p>
        </div>
        
        {userRole === 'admin' && (
          <div className="flex items-center gap-3">
            <button 
              onClick={resetToOfficialCalendar}
              className="flex items-center gap-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-2 rounded-lg text-xs font-mono font-bold hover:bg-amber-500/20 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Kalender Default
            </button>
            <div className="flex items-center gap-2">
              <button 
                onClick={async () => {
                  setSyncing(true);
                  try {
                    const payload: AlokasiWaktuPendidikan = {
                      ...alokasiWaktu,
                      bulanGanjil: computedBulanGanjil,
                      bulanGenap: computedBulanGenap,
                      kegiatanGanjil,
                      kegiatanGenap
                    };
                    await saveCentralKaldik(payload);
                    onUpdateAlokasiWaktu(payload);
                    setSyncStatus('success');
                    setTimeout(() => setSyncStatus(null), 3500);
                  } catch (err) {
                    setSyncStatus('error');
                    setTimeout(() => setSyncStatus(null), 3500);
                  } finally {
                    setSyncing(false);
                  }
                }}
                disabled={syncing}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold px-4 py-2 rounded-lg text-xs uppercase tracking-wider transition shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
              >
                <CloudLightning className="w-4 h-4" />
                {syncing ? 'Menyinkronkan...' : 'Sinkronisasi Kalender'}
              </button>
              
              {syncStatus === 'success' && (
                <span className="text-xs text-emerald-400 font-mono font-bold animate-pulse">✓ Terkirim</span>
              )}
              {syncStatus === 'error' && (
                <span className="text-xs text-rose-400 font-mono font-bold animate-pulse">✗ Gagal</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Admin and Wakasek Control Station */}
      <div className="p-5 rounded-2xl border bg-slate-900/60 border-slate-800 space-y-4">
        <div className="flex flex-col gap-4 border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-amber-400">
            <Sliders className="w-4.5 h-4.5" />
            <span className="text-xs font-bold uppercase font-mono tracking-wider">
              🛠️ Input & Pengenalan Otomatis Kalender Pendidikan (Panel Admin)
            </span>
          </div>
          {userRole === 'admin' && (
            <div className="w-full">
              {/* Upload & Drag Drop AI Analysis Area */}
              <div 
                className={`p-4 border-2 border-dashed rounded-xl transition-all ${dragOver ? 'border-indigo-400 bg-indigo-500/10' : 'border-slate-700 bg-slate-900'} relative`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
              >
                {!analyzingFile && aiProgress === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <Sparkles className="w-6 h-6 text-indigo-400" />
                    <p className="text-xs text-slate-300 font-bold">Upload Kalender Pendidikan atau tarik ke sini</p>
                    
                    <input 
                      type="file" 
                      accept="image/*,application/pdf"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="flex items-center gap-2 mt-1">
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1.5 bg-slate-800 text-indigo-400 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-700 transition cursor-pointer"
                      >
                        Pilih Dokumen
                      </button>
                      {selectedFileForAi && (
                        <button
                          onClick={processAIAnalysis}
                          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-500 transition cursor-pointer shadow-lg shadow-indigo-500/20"
                        >
                          <CloudLightning className="w-4 h-4" />
                          Analisa Kalender
                        </button>
                      )}
                    </div>
                    {selectedFileForAi && (
                      <p className="text-[10px] text-emerald-400 font-mono mt-2 flex items-center justify-center gap-1">
                        ✓ {selectedFileForAi.name}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-4 w-full">
                    <div className="flex justify-between items-center w-full max-w-md mb-1">
                      <span className="text-[10px] text-indigo-400 font-bold flex items-center gap-1 animate-pulse">
                        <Sparkles className="w-3 h-3" />
                        AI Sedang Memproses Dokumen...
                      </span>
                      <span className="text-xs text-indigo-300 font-mono">{aiProgress}%</span>
                    </div>
                    <div className="w-full max-w-md w-full bg-slate-800 rounded-full h-2 shadow-inner">
                      <div 
                        className="bg-indigo-500 h-2 rounded-full transition-all duration-300 ease-in-out" 
                        style={{ width: `${aiProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className={`grid grid-cols-1 ${userRole === 'admin' ? 'md:grid-cols-3' : 'md:grid-cols-4'} gap-4 pt-2`}>
          {userRole !== 'admin' && (
            <div>
              <label className="text-xxs block font-semibold text-slate-500 uppercase font-mono mb-1">JP per Minggu (Bidang Studi):</label>
              <input 
                type="number" 
                value={jamPerMinggu}
                onChange={(e) => onJamChange(Number(e.target.value))}
                className="w-full p-2 rounded-lg bg-slate-800 text-center font-extrabold text-xs border border-slate-700 text-slate-200 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          )}
          <div>
            <label className="text-xxs block font-semibold text-slate-500 uppercase font-mono mb-1">Total Minggu Terdata:</label>
            <div className="p-2 text-center text-xs font-extrabold bg-slate-800/40 border border-slate-800 text-slate-350 rounded-lg font-mono">
              {activeTotalWeeks} Minggu (Sem. {activeSemesterTab})
            </div>
          </div>
          <div>
            <label className="text-xxs block font-semibold text-slate-500 uppercase font-mono mb-1">Terhitung Tidak Efektif:</label>
            <div className="p-2 text-center text-xs font-extrabold bg-slate-800/40 border border-slate-800 text-slate-350 rounded-lg font-mono">
              {activeTidakEfektifWeeks} Minggu (Sem. {activeSemesterTab})
            </div>
          </div>
          <div>
            <label className="text-xxs block font-semibold text-slate-500 uppercase font-mono mb-1">Minggu Efektif KBM Bersih:</label>
            <div className="p-2 text-center text-xs font-extrabold bg-emerald-950/40 border border-emerald-900/40 text-emerald-400 rounded-lg font-mono">
              {activeEfektifWeeks} Minggu {userRole !== 'admin' && `(= ${activeBanyaknyaJP} JP)`}
            </div>
          </div>
        </div>
      </div>


      {/* View Mode Switcher: Documents vs Monthly Visual Grid */}
      <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl gap-1 no-print">
        <button
          onClick={() => setViewMode('table')}
          className={`flex-1 py-2.5 px-4 rounded-lg font-mono font-extrabold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            viewMode === 'table'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-300 hover:bg-slate-850/50'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>TABEL ANALISIS & MATERI AJAR</span>
        </button>
        <button
          onClick={() => setViewMode('visual_kaldik')}
          className={`flex-1 py-2.5 px-4 rounded-lg font-mono font-extrabold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            viewMode === 'visual_kaldik'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-300 hover:bg-slate-850/50'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>CETAK INSTAN KALDIK SEKOLAH (SMAN 1 AMONGGEDO)</span>
        </button>
      </div>

      {viewMode === 'table' ? (
        <>
          {/* Semester Tab Selection */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveSemesterTab('Ganjil')}
              className={`flex-1 p-3 rounded-xl border font-mono transition font-bold text-xs ${activeSemesterTab === 'Ganjil' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-900/30 border-slate-800 text-slate-500 hover:text-slate-400'}`}
            >
              SEMESTER GANJIL / GASAL
            </button>
            <button
              onClick={() => setActiveSemesterTab('Genap')}
              className={`flex-1 p-3 rounded-xl border font-mono transition font-bold text-xs ${activeSemesterTab === 'Genap' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-900/30 border-slate-800 text-slate-500 hover:text-slate-400'}`}
            >
              SEMESTER GENAP
            </button>
          </div>

      {/* Grid of inputs */}
      <div className={userRole === 'admin' ? "space-y-6" : "grid grid-cols-1 lg:grid-cols-2 gap-6"}>
        
        {/* Left Column: I. Jumlah Minggu per Bulan & II. Kegiatan Tidak Efektif */}
        <div className="space-y-6">
          
          {/* Section I */}
          <div className="p-5 bg-slate-900/30 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-extrabold text-slate-200 font-mono tracking-wide uppercase flex items-center justify-between">
              <span>I. Perincian Minggu Per Bulan</span>
              <span className="text-[10px] text-emerald-400 font-normal">Sum: {activeTotalWeeks} Minggu</span>
            </h4>
            
            <div className="overflow-x-auto border border-slate-800 rounded-xl">
              <table className="w-full text-left text-xxs font-mono">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase">
                    <th className="p-2.5">No</th>
                    <th className="p-2.5">Bulan</th>
                    <th className="p-2.5 text-center">Jml Minggu Total</th>
                    <th className="p-2.5 text-center">Jml Minggu Efektif</th>
                  </tr>
                </thead>
                <tbody>
                  {(activeSemesterTab === 'Ganjil' ? computedBulanGanjil : computedBulanGenap).map((b, idx) => (
                    <tr key={b.namaBulan} className="border-b border-slate-800 hover:bg-slate-800/10">
                      <td className="p-2.5 text-slate-500">{idx+1}</td>
                      <td className="p-2.5 font-bold text-slate-300">{b.namaBulan}</td>
                      <td className="p-2.5 text-center">
                        {userRole === 'admin' ? (
                          <input 
                            type="number" 
                            value={b.mingguTotal} 
                            onChange={(e) => onWeeksChange(activeSemesterTab.toLowerCase() as any, idx, 'mingguTotal', Number(e.target.value))}
                            className="w-12 p-1 text-center bg-slate-850 rounded border border-slate-700 text-slate-200 font-bold"
                          />
                        ) : (
                          <span className="text-slate-200 font-bold bg-slate-800/50 px-2 py-1 rounded">{b.mingguTotal}</span>
                        )}
                      </td>
                      <td className="p-2.5 text-center">
                        <span className="text-teal-405 font-bold bg-slate-850 border border-slate-800 px-2 py-1 rounded select-none font-mono" title="Otomatis dihitung dari Total Minggu dikurangi kegiatan tidak efektif bulan ini">
                          {b.mingguEfektif} Mgg
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section II */}
          <div className="p-5 bg-slate-900/30 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-extrabold text-slate-200 font-mono tracking-wide uppercase flex items-center justify-between">
              <span>II. Daftar Kegiatan Minggu Tidak Efektif</span>
              <span className="text-[10px] text-rose-400 font-normal">Sum: {activeTidakEfektifWeeks} Minggu</span>
            </h4>

            {/* List with Delete button */}
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {activeKegiatanList.map((item, i) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-850 border border-slate-800 text-xxs">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold font-mono text-slate-400">[{item.bulan}]</span>
                      {(item.targetKelas && item.targetKelas !== 'Semua Kelas' && item.targetKelas !== '') && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 font-mono text-[9px] font-bold">
                          Target: {item.targetKelas}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-250 font-sans">{item.kegiatan}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-rose-400 font-mono">{item.minggu} Minggu</span>
                    {userRole === 'admin' && (
                      <button 
                        onClick={() => handleDeleteKegiatan(item.id)}
                        className="p-1 rounded text-slate-500 hover:text-rose-450 hover:bg-rose-500/10 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {activeKegiatanList.length === 0 && (
                <p className="text-xxs text-slate-500 italic text-center py-4">Sempurna! Semua minggu terdata efektif.</p>
              )}
            </div>

            {/* Form for insertion */}
            {userRole === 'admin' && (
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <span className="text-[10px] font-bold text-amber-500 font-mono block uppercase">Sematkan Liburan/Kegiatan Khusus Baru:</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={addMonth}
                    onChange={(e) => setAddMonth(e.target.value)}
                    className="p-1.5 rounded bg-slate-800 text-xxs border border-slate-700 text-slate-200"
                  >
                    {(activeSemesterTab === 'Ganjil' ? ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'] : ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni']).map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <input 
                    type="text"
                    placeholder="Misal: Libur Idul Fitri"
                    value={addActivity}
                    onChange={(e) => setAddActivity(e.target.value)}
                    className="sm:col-span-2 p-1.5 rounded bg-slate-800 text-xxs border border-slate-700 text-slate-200"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 font-mono">Durasi:</span>
                      <input 
                        type="number"
                        value={addWeeks}
                        onChange={(e) => setAddWeeks(Number(e.target.value))}
                        className="w-12 p-1 text-center bg-slate-800 text-xxs rounded border border-slate-700 text-slate-200 font-bold"
                      />
                      <span className="text-[10px] text-slate-400 font-mono">Mgg</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 font-mono">Target:</span>
                      <select
                        value={addTargetKelas}
                        onChange={(e) => setAddTargetKelas(e.target.value)}
                        className="p-1 rounded bg-slate-800 text-xxs border border-slate-700 text-amber-400 outline-none font-bold"
                      >
                        <option value="Semua Kelas">Semua Tingkat</option>
                        <option value="X">Hanya Kelas X</option>
                        <option value="XI">Hanya Kelas XI</option>
                        <option value="XII">Hanya Kelas XII</option>
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={handleAddKegiatan}
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xxs p-1.5 px-3 rounded-lg transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Sematkan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: B. DISTRIBUSI ALOKASI WAKTU */}
        {userRole !== 'admin' && (
          <div className="p-5 bg-slate-900/30 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-xs font-extrabold text-slate-200 font-mono tracking-wide uppercase">
                B. Distribusi Alokasi Waktu (Sinkronisasi TP)
              </h4>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-550/15 text-emerald-400 border border-emerald-500/20 font-bold font-mono">
                Total: {totalDistributedJP} / {activeBanyaknyaJP} JP
              </span>
            </div>
            
            <p className="text-xxs text-slate-400 leading-normal">
              Daftar topik/materi pokok di bawah ini ditarik secara otomatis dari kompetensi <strong>Tujuan Pembelajaran (TP)</strong> yang aktif. Sesuaikan alokasi JP per topik untuk mencapai kesetimbangan jam kalender.
            </p>

            <div className="space-y-4">
              {distributedTopics.map((dt, i) => {
                const computedWeeks = (dt.jp / jamPerMinggu).toFixed(1);
                return (
                  <div key={dt.topic} className="p-3 rounded-xl bg-slate-850/60 border border-slate-850 space-y-2">
                    <div className="flex items-center justify-between text-xxs font-bold">
                      <span className="text-slate-200 font-mono bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-semibold">
                        Topik {i+1}: {dt.topic}
                      </span>
                      <span className="text-teal-400 font-mono">{computedWeeks} Minggu</span>
                    </div>
                    
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <input 
                          type="range"
                          min="0"
                          max="60"
                          step="1"
                          value={dt.jp}
                          onChange={(e) => handleTopicJPChange(dt.tpIds, Number(e.target.value))}
                          className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input 
                          type="number"
                          value={dt.jp}
                          onChange={(e) => handleTopicJPChange(dt.tpIds, Number(e.target.value))}
                          className="w-12 p-1 text-center bg-slate-800 text-xxs rounded border border-slate-700 text-slate-200 font-bold"
                        />
                        <span className="text-xxs text-slate-400 font-mono">JP</span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {distributedTopics.length === 0 && (
                <p className="text-xxs text-slate-500 italic text-center py-6">Belum ada materi terdaftar untuk Semester {activeSemesterTab}. Hubungkan elemen CP atau buat TP di halaman Langkah 3.</p>
              )}
            </div>

            {/* Mathematical verification summary block matching exactly the PDF calculations */}
            <div className="p-4 rounded-xl border border-dashed bg-slate-900/60 border-slate-800 text-xxs leading-relaxed text-slate-350 space-y-1.5">
              <span className="font-bold text-amber-500 uppercase font-mono block">Status Distribusi JP Ganesa:</span>
              <div className="flex justify-between border-b border-slate-800/40 pb-1">
                <span>Banyaknya Jam Pelajaran (Hari Kalender):</span>
                <span className="font-mono text-slate-300 font-bold">{activeEfektifWeeks} Minggu &times; {jamPerMinggu} JP = {activeBanyaknyaJP} JP</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/40 pb-1">
                <span>Materi Pokok Terdistribusi Efektif:</span>
                <span className="font-mono text-emerald-400 font-bold">{totalDistributedJP} JP</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>Jumlah Jam Cadangan (Reserve):</span>
                <span className={`font-mono font-extrabold ${computedJamCadangan > 0 ? 'text-amber-455' : 'text-slate-400'}`}>
                  {computedJamCadangan} JP
                </span>
              </div>
              {computedJamCadangan > 5 && (
                <div className="p-2 bg-amber-500/10 text-amber-500 border border-amber-550/20 rounded-md mt-2 flex items-start gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>Jam cadangan Anda terlalu besar ({computedJamCadangan} JP). Pengawas menganjurkan cadangan berada di kisaran 1-3 JP saja agar kurikulum padat.</span>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Modern Layout Print Configuration Dashboard & Preview (Hidden for Admin Role) */}
      {(userRole as string) !== 'admin' && (
        <>
          <div className="p-5 rounded-2xl border bg-slate-900/40 border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Layout className="w-4.5 h-4.5 text-amber-400" />
            <span className="text-xs font-extrabold uppercase font-mono text-slate-200">
              Konfigurasi Cetak Lembar Kerja Alokasi Waktu
            </span>
          </div>
          <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
            Optimasi SMAN 1 Amonggedo
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Format Ukuran Kertas:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setPaperFormat('F4')}
                className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${paperFormat === 'F4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div className="text-[10px]">
                  <p className="font-bold font-mono">F4 (Folio SMAN 1 Amonggedo)</p>
                </div>
                {paperFormat === 'F4' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>

              <button 
                onClick={() => setPaperFormat('A4')}
                className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${paperFormat === 'A4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div className="text-[10px]">
                  <p className="font-bold font-mono">A4 (Standard Dinas Sultra)</p>
                </div>
                {paperFormat === 'A4' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Orientasi Halaman Cetak:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setOrientation('Portrait')}
                className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${orientation === 'Portrait' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <p className="text-[10px] font-bold font-mono">Portrait (Tegak Standar)</p>
                {orientation === 'Portrait' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>

              <button 
                onClick={() => setOrientation('Landscape')}
                className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${orientation === 'Landscape' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <p className="text-[10px] font-bold font-mono">Landscape (Tidur Lebar)</p>
                {orientation === 'Landscape' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-3 rounded-xl">
          <p className="text-xxs text-slate-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-400" />
            Tekan tombol cetak di samping untuk mengekspor dokumen ini.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => exportToWord('print-section-4', 'Analisis_Alokasi_Waktu')}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-blue-900/20 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Download DOCX</span>
            </button>
            <button
              onClick={() => {
                alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
                printElement('print-section-4', 'Analisis_Alokasi_Waktu');
              }}
              className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-rose-900/20 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={() => printElement('print-section-4', 'Analisis_Alokasi_Waktu')}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-emerald-900/20 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>
        </>
      )}

      {/* Official printable document block matching exactly the uploaded screenshots */}
      <div 
        className="mt-8 border dark:border-slate-805 p-8 rounded-xl bg-white text-slate-950 shadow-2xl relative mx-auto print:shadow-none print:border-none print:p-0 text-justify" 
        id="print-section-4"
        style={{
          width: '100%',
          maxWidth: orientation === 'Landscape' 
            ? (paperFormat === 'F4' ? '1200px' : '1000px') 
            : '800px',
          boxSizing: 'border-box'
        }}
      >
        {/* HELAIAN 1: SEMESTER GANJIL */}
        <div className="print-page pb-12 print:pb-0 text-justify">
          <div className="text-center space-y-1 pb-4 border-b border-slate-400 text-sans">
            <h2 className="text-sm font-extrabold font-sans uppercase tracking-[0.2em] text-center">
              {userRole === 'admin' ? "ANALISIS MINGGU EFEKTIF MASTER SEKOLAH" : "ANALISIS ALOKASI WAKTU"} (SEMESTER GANJIL)
            </h2>
            <p className="text-[11px] italic font-sans text-center">Satuan Pendidikan: {identitas.namaSekolah}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 my-5 text-[10.5px] font-sans pb-3 border-b border-slate-200">
            <div>
              <table className="w-full text-left">
                <tbody>
                  {userRole !== 'admin' ? (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Mata Pelajaran</td>
                      <td className="py-0.5">: {identitas.mataPelajaran}</td>
                    </tr>
                  ) : (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Dinas Pendidikan</td>
                      <td className="py-0.5">: Provinsi Sulawesi Tenggara</td>
                    </tr>
                  )}
                  <tr>
                    <td className="w-5/12 font-bold py-0.5">Satuan Pendidikan</td>
                    <td className="py-0.5">: {identitas.namaSekolah}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div>
              <table className="w-full text-left">
                <tbody>
                  {userRole !== 'admin' ? (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Kelas/Semester</td>
                      <td className="py-0.5">: {identitas.kelas} / Ganjil</td>
                    </tr>
                  ) : (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Kabupaten / Lokasi</td>
                      <td className="py-0.5">: Konawe / Amonggedo</td>
                    </tr>
                  )}
                  <tr>
                    <td className="w-5/12 font-bold py-0.5">Tahun Pelajaran</td>
                    <td className="py-0.5">: {identitas.tahunPelajaran}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-emerald-600 text-white p-2.5 text-center rounded-sm font-bold text-xs uppercase tracking-wider mb-4">
            {userRole === 'admin' ? "ANALISIS KALENDER AKADEMIK & MINGGU EFEKTIF (SEMESTER GANJIL)" : "PERHITUNGAN MINGGU/JAM EFEKTIF (SEMESTER GANJIL)"}
          </div>

          <div className="space-y-4">
            <h3 className="text-[11px] font-extrabold uppercase text-slate-900 border-b pb-1 font-sans">
              {userRole === 'admin' ? "A. PERHITUNGAN MINGGU EFEKTIF" : "A. PERHITUNGAN JAM EFEKTIF"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[10px]">
              <div className="space-y-2">
                <h4 className="font-extrabold font-sans text-slate-800">I. Jumlah Minggu :</h4>
                <table className="w-full border-collapse border border-slate-400 printable-table">
                  <thead>
                    <tr className="bg-slate-100 font-bold uppercase text-center font-sans tracking-tight">
                      <th className="p-1.5 border border-slate-400 w-2/12">No</th>
                      <th className="p-1.5 border border-slate-400 w-6/12 text-left">Bulan</th>
                      <th className="p-1.5 border border-slate-400 w-4/12 text-center text-xs">Jml. Minggu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alokasiWaktu.bulanGanjil.map((b, idx) => (
                      <tr key={b.namaBulan} className="font-sans">
                        <td className="p-1.5 border border-slate-400 text-center">{idx + 1}</td>
                        <td className="p-1.5 border border-slate-400">{b.namaBulan}</td>
                        <td className="p-1.5 border border-slate-400 text-center font-bold">{b.mingguTotal}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100 font-extrabold text-center">
                      <td colSpan={2} className="p-2 border border-slate-400 text-right uppercase">Jumlah</td>
                      <td className="p-2 border border-slate-400">{ganjilTotalWeeks}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold font-sans text-slate-800">II. Jumlah Minggu Tidak Efektif :</h4>
                <table className="w-full border-collapse border border-slate-400 printable-table">
                  <thead>
                    <tr className="bg-slate-100 font-bold uppercase text-center font-sans tracking-tight">
                      <th className="p-1.5 border border-slate-400 w-4/12 text-left">Bulan</th>
                      <th className="p-1.5 border border-slate-400 w-5/12 text-left">Kegiatan</th>
                      <th className="p-1.5 border border-slate-400 w-3/12 text-center">Jml. Minggu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicableKegiatanGanjil.map((item) => (
                      <tr key={item.id} className="font-sans">
                        <td className="p-1.5 border border-slate-400">{item.bulan}</td>
                        <td className="p-1.5 border border-slate-400">
                          {item.kegiatan}
                          {(item.targetKelas && item.targetKelas !== 'Semua Kelas' && item.targetKelas !== '') && (
                            <span className="ml-1 text-[9px] font-bold">({item.targetKelas})</span>
                          )}
                        </td>
                        <td className="p-1.5 border border-slate-400 text-center font-bold">{item.minggu}</td>
                      </tr>
                    ))}
                    {applicableKegiatanGanjil.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-4 border border-slate-400 text-center italic text-slate-400">Belum ada minggu tidak efektif terdata</td>
                      </tr>
                    )}
                    <tr className="bg-slate-100 font-extrabold text-center">
                      <td colSpan={2} className="p-2 border border-slate-400 text-right uppercase">Jumlah</td>
                      <td className="p-2 border border-slate-400">{ganjilTidakEfektifWeeks}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="text-[10.5px] font-sans font-medium space-y-1.5 pt-2">
              <p className="flex items-center gap-1">
                <span className="font-bold uppercase w-60">III. Banyaknya Minggu Efektif</span>
                <span>: <strong>{ganjilTotalWeeks} – {ganjilTidakEfektifWeeks} = {ganjilEfektifWeeks} Minggu</strong></span>
              </p>
              {userRole !== 'admin' && (
                <p className="flex items-center gap-1">
                  <span className="font-bold uppercase w-60">IV. Banyaknya Jam Pelajaran</span>
                  <span>: <strong>{ganjilEfektifWeeks} Minggu &times; {jamPerMinggu} Jam Pelajaran = {ganjilBanyaknyaJP} Jam Pelajaran</strong></span>
                </p>
              )}
            </div>
          </div>

          {userRole !== 'admin' && (
            <div className="space-y-4 mt-8">
              <h3 className="text-[11px] font-extrabold uppercase text-slate-900 border-b pb-1 font-sans">
                B. DISTRIBUSI ALOKASI WAKTU
              </h3>

              <table className="w-full border-collapse border border-slate-400 printable-table text-[10px]">
                <thead>
                  <tr className="bg-slate-100 font-bold uppercase text-center font-sans tracking-tight">
                    <th className="p-2 border border-slate-400 w-1/12 font-bold">No</th>
                    <th className="p-2 border border-slate-400 w-7/12 text-left font-bold">Materi Pokok / Kompetensi Dasar</th>
                    <th className="p-2 border border-slate-400 w-2/12 text-center font-bold">Alokasi Waktu (Minggu)</th>
                    <th className="p-2 border border-slate-400 w-2/12 text-center font-bold">Alokasi Waktu (JP)</th>
                  </tr>
                </thead>
                <tbody>
                  {distributedGanjilTopics.map((dt, idx) => {
                    const computedWeeks = (dt.jp / jamPerMinggu).toFixed(1);
                    return (
                      <tr key={dt.topic} className="font-sans">
                        <td className="p-2 border border-slate-400 text-center font-bold">{idx + 1}</td>
                        <td className="p-2 border border-slate-400">{dt.topic}</td>
                        <td className="p-2 border border-slate-400 text-center font-mono font-bold">{computedWeeks}</td>
                        <td className="p-2 border border-slate-400 text-center font-mono font-extrabold">{dt.jp} JP</td>
                      </tr>
                    );
                  })}
                  {distributedGanjilTopics.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-6 border border-slate-400 text-center italic text-slate-400">Belum ada materi terdistribusi untuk semester ini</td>
                    </tr>
                  )}
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-slate-400 text-center"></td>
                    <td className="p-2 border border-slate-400 font-bold text-slate-800 uppercase">Jumlah Jam Cadangan</td>
                    <td className="border border-slate-400 text-center font-mono">
                      {(computedGanjilJamCadangan / jamPerMinggu).toFixed(1)}
                    </td>
                    <td className="p-2 border border-slate-400 text-center font-mono font-extrabold text-amber-900">{computedGanjilJamCadangan} JP</td>
                  </tr>
                </tbody>
              </table>

              <div className="pt-2 text-[10.5px] font-sans space-y-1.5 text-slate-900 leading-relaxed font-medium">
                <p className="flex items-center">
                  <span className="w-56 font-bold">Banyaknya Jam Pelajaran</span>
                  <span>: <strong>{ganjilEfektifWeeks} Minggu x {jamPerMinggu} Jam Pelajaran = {ganjilBanyaknyaJP} Jam Pelajaran</strong></span>
                </p>
                <p className="flex items-center">
                  <span className="w-56 font-bold">Jumlah Jam Cadangan</span>
                  <span>: <strong>{computedGanjilJamCadangan} Jam Pelajaran</strong></span>
                </p>
                <p className="flex items-center">
                  <span className="w-56 font-bold">Jumlah Jam Pelajaran Efektif</span>
                  <span>: <strong>{ganjilBanyaknyaJP} Jam Pelajaran - {computedGanjilJamCadangan} Jam Pelajaran</strong></span>
                </p>
                <p className="flex items-center pl-56">
                  <span>: <strong>{jamPelajaranEfektifGanjilBersih} Jam Pelajaran</strong></span>
                </p>
              </div>
            </div>
          )}

          <div className="mt-12 grid grid-cols-2 gap-10 text-[10.5px] text-slate-900 text-center font-sans font-medium signature-box" style={{ pageBreakInside: 'avoid' }}>
            <div className="space-y-12">
              <div>
                <p>Mengetahui,</p>
                <p className="font-bold font-sans">Kepala {identitas.namaSekolah}</p>
              </div>
              <div className="space-y-0.5">
                <p className="font-bold underline font-sans">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
                <p className="text-slate-600 font-mono text-[9.5px]">NIP. {identitas.nipValidator || "-"}</p>
              </div>
            </div>

            <div className="space-y-12">
              <div>
                <p>{identitas.formatTandaTangan || 'Amonggedo,       Juli 2026'}</p>
                <p className="font-bold font-sans">{userRole === 'admin' ? "Wakasek Kurikulum" : "Guru Mata Pelajaran"}</p>
              </div>
              <div className="space-y-0.5">
                <p className="font-bold underline font-sans">{userRole === 'admin' ? "Nursamsi Muslim Widuri, S.Pd." : identitas.namaGuru}</p>
                <p className="text-slate-600 font-mono text-[9.5px]">NIP. {userRole === 'admin' ? "198808142024212025" : (identitas.nip || "-")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* PRINT DIVIDER (SCREEN DISPLAY ONLY) */}
        <div className="my-10 py-6 border-t-2 border-dashed border-slate-300 text-center text-slate-500 font-mono text-[10px] flex items-center justify-center gap-2 select-none print:hidden">
          <ArrowRightLeft className="w-4 h-4 text-emerald-500 animate-pulse" />
          <span className="font-bold uppercase tracking-wider text-slate-700">HELAIAN 2 DIBAWAH INI (OTOMATIS BERPINDAH HALAMAN SAAT DICETAK)</span>
        </div>

        {/* HELAIAN 2: SEMESTER GENAP */}
        <div className="print-page text-justify">
          <div className="text-center space-y-1 pb-4 border-b border-slate-400 text-sans">
            <h2 className="text-sm font-extrabold font-sans uppercase tracking-[0.2em] text-center">
              {userRole === 'admin' ? "ANALISIS MINGGU EFEKTIF MASTER SEKOLAH" : "ANALISIS ALOKASI WAKTU"} (SEMESTER GENAP)
            </h2>
            <p className="text-[11px] italic font-sans text-center">Satuan Pendidikan: {identitas.namaSekolah}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 my-5 text-[10.5px] font-sans pb-3 border-b border-slate-200">
            <div>
              <table className="w-full text-left">
                <tbody>
                  {userRole !== 'admin' ? (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Mata Pelajaran</td>
                      <td className="py-0.5">: {identitas.mataPelajaran}</td>
                    </tr>
                  ) : (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Dinas Pendidikan</td>
                      <td className="py-0.5">: Provinsi Sulawesi Tenggara</td>
                    </tr>
                  )}
                  <tr>
                    <td className="w-5/12 font-bold py-0.5">Satuan Pendidikan</td>
                    <td className="py-0.5">: {identitas.namaSekolah}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div>
              <table className="w-full text-left">
                <tbody>
                  {userRole !== 'admin' ? (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Kelas/Semester</td>
                      <td className="py-0.5">: {identitas.kelas} / Genap</td>
                    </tr>
                  ) : (
                    <tr>
                      <td className="w-5/12 font-bold py-0.5">Kabupaten / Lokasi</td>
                      <td className="py-0.5">: Konawe / Amonggedo</td>
                    </tr>
                  )}
                  <tr>
                    <td className="w-5/12 font-bold py-0.5">Tahun Pelajaran</td>
                    <td className="py-0.5">: {identitas.tahunPelajaran}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-emerald-600 text-white p-2.5 text-center rounded-sm font-bold text-xs uppercase tracking-wider mb-4">
            {userRole === 'admin' ? "ANALISIS KALENDER AKADEMIK & MINGGU EFEKTIF (SEMESTER GENAP)" : "PERHITUNGAN MINGGU/JAM EFEKTIF (SEMESTER GENAP)"}
          </div>

          <div className="space-y-4">
            <h3 className="text-[11px] font-extrabold uppercase text-slate-900 border-b pb-1 font-sans">
              {userRole === 'admin' ? "A. PERHITUNGAN MINGGU EFEKTIF" : "A. PERHITUNGAN JAM EFEKTIF"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[10px]">
              <div className="space-y-2">
                <h4 className="font-extrabold font-sans text-slate-800">I. Jumlah Minggu :</h4>
                <table className="w-full border-collapse border border-slate-400 printable-table">
                  <thead>
                    <tr className="bg-slate-100 font-bold uppercase text-center font-sans tracking-tight">
                      <th className="p-1.5 border border-slate-400 w-2/12">No</th>
                      <th className="p-1.5 border border-slate-400 w-6/12 text-left">Bulan</th>
                      <th className="p-1.5 border border-slate-400 w-4/12 text-center text-xs">Jml. Minggu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alokasiWaktu.bulanGenap.map((b, idx) => (
                      <tr key={b.namaBulan} className="font-sans">
                        <td className="p-1.5 border border-slate-400 text-center">{idx + 1}</td>
                        <td className="p-1.5 border border-slate-400">{b.namaBulan}</td>
                        <td className="p-1.5 border border-slate-400 text-center font-bold">{b.mingguTotal}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100 font-extrabold text-center">
                      <td colSpan={2} className="p-2 border border-slate-400 text-right uppercase">Jumlah</td>
                      <td className="p-2 border border-slate-400">{genapTotalWeeks}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold font-sans text-slate-800">II. Jumlah Minggu Tidak Efektif :</h4>
                <table className="w-full border-collapse border border-slate-400 printable-table">
                  <thead>
                    <tr className="bg-slate-100 font-bold uppercase text-center font-sans tracking-tight">
                      <th className="p-1.5 border border-slate-400 w-4/12 text-left">Bulan</th>
                      <th className="p-1.5 border border-slate-400 w-5/12 text-left">Kegiatan</th>
                      <th className="p-1.5 border border-slate-400 w-3/12 text-center">Jml. Minggu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicableKegiatanGenap.map((item) => (
                      <tr key={item.id} className="font-sans">
                        <td className="p-1.5 border border-slate-400">{item.bulan}</td>
                        <td className="p-1.5 border border-slate-400">
                          {item.kegiatan}
                          {(item.targetKelas && item.targetKelas !== 'Semua Kelas' && item.targetKelas !== '') && (
                            <span className="ml-1 text-[9px] font-bold">({item.targetKelas})</span>
                          )}
                        </td>
                        <td className="p-1.5 border border-slate-400 text-center font-bold">{item.minggu}</td>
                      </tr>
                    ))}
                    {applicableKegiatanGenap.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-4 border border-slate-400 text-center italic text-slate-400">Belum ada minggu tidak efektif terdata</td>
                      </tr>
                    )}
                    <tr className="bg-slate-100 font-extrabold text-center">
                      <td colSpan={2} className="p-2 border border-slate-400 text-right uppercase">Jumlah</td>
                      <td className="p-2 border border-slate-400">{genapTidakEfektifWeeks}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="text-[10.5px] font-sans font-medium space-y-1.5 pt-2">
              <p className="flex items-center gap-1">
                <span className="font-bold uppercase w-60">III. Banyaknya Minggu Efektif</span>
                <span>: <strong>{genapTotalWeeks} – {genapTidakEfektifWeeks} = {genapEfektifWeeks} Minggu</strong></span>
              </p>
              {userRole !== 'admin' && (
                <p className="flex items-center gap-1">
                  <span className="font-bold uppercase w-60">IV. Banyaknya Jam Pelajaran</span>
                  <span>: <strong>{genapEfektifWeeks} Minggu &times; {jamPerMinggu} Jam Pelajaran = {genapBanyaknyaJP} Jam Pelajaran</strong></span>
                </p>
              )}
            </div>
          </div>

          {userRole !== 'admin' && (
            <div className="space-y-4 mt-8">
              <h3 className="text-[11px] font-extrabold uppercase text-slate-900 border-b pb-1 font-sans">
                B. DISTRIBUSI ALOKASI WAKTU
              </h3>

              <table className="w-full border-collapse border border-slate-400 printable-table text-[10px]">
                <thead>
                  <tr className="bg-slate-100 font-bold uppercase text-center font-sans tracking-tight">
                    <th className="p-2 border border-slate-400 w-1/12 font-bold">No</th>
                    <th className="p-2 border border-slate-400 w-7/12 text-left font-bold">Materi Pokok / Kompetensi Dasar</th>
                    <th className="p-2 border border-slate-400 w-2/12 text-center font-bold">Alokasi Waktu (Minggu)</th>
                    <th className="p-2 border border-slate-400 w-2/12 text-center font-bold">Alokasi Waktu (JP)</th>
                  </tr>
                </thead>
                <tbody>
                  {distributedGenapTopics.map((dt, idx) => {
                    const computedWeeks = (dt.jp / jamPerMinggu).toFixed(1);
                    return (
                      <tr key={dt.topic} className="font-sans">
                        <td className="p-2 border border-slate-400 text-center font-bold">{idx + 1}</td>
                        <td className="p-2 border border-slate-400">{dt.topic}</td>
                        <td className="p-2 border border-slate-400 text-center font-mono font-bold">{computedWeeks}</td>
                        <td className="p-2 border border-slate-400 text-center font-mono font-extrabold">{dt.jp} JP</td>
                      </tr>
                    );
                  })}
                  {distributedGenapTopics.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-6 border border-slate-400 text-center italic text-slate-400">Belum ada materi terdistribusi untuk semester ini</td>
                    </tr>
                  )}
                  <tr className="bg-slate-50 font-bold">
                    <td className="border border-slate-400 text-center"></td>
                    <td className="p-2 border border-slate-400 font-bold text-slate-800 uppercase">Jumlah Jam Cadangan</td>
                    <td className="border border-slate-400 text-center font-mono">
                      {(computedGenapJamCadangan / jamPerMinggu).toFixed(1)}
                    </td>
                    <td className="p-2 border border-slate-400 text-center font-mono font-extrabold text-amber-900">{computedGenapJamCadangan} JP</td>
                  </tr>
                </tbody>
              </table>

              <div className="pt-2 text-[10.5px] font-sans space-y-1.5 text-slate-900 leading-relaxed font-medium">
                <p className="flex items-center">
                  <span className="w-56 font-bold">Banyaknya Jam Pelajaran</span>
                  <span>: <strong>{genapEfektifWeeks} Minggu x {jamPerMinggu} Jam Pelajaran = {genapBanyaknyaJP} Jam Pelajaran</strong></span>
                </p>
                <p className="flex items-center">
                  <span className="w-56 font-bold">Jumlah Jam Cadangan</span>
                  <span>: <strong>{computedGenapJamCadangan} Jam Pelajaran</strong></span>
                </p>
                <p className="flex items-center">
                  <span className="w-56 font-bold">Jumlah Jam Pelajaran Efektif</span>
                  <span>: <strong>{genapBanyaknyaJP} Jam Pelajaran - {computedGenapJamCadangan} Jam Pelajaran</strong></span>
                </p>
                <p className="flex items-center pl-56">
                  <span>: <strong>{jamPelajaranEfektifGenapBersih} Jam Pelajaran</strong></span>
                </p>
              </div>
            </div>
          )}

          <div className="mt-12 grid grid-cols-2 gap-10 text-[10.5px] text-slate-900 text-center font-sans font-medium signature-box" style={{ pageBreakInside: 'avoid' }}>
            <div className="space-y-12">
              <div>
                <p>Mengetahui,</p>
                <p className="font-bold">Kepala {identitas.namaSekolah}</p>
              </div>
              <div className="space-y-0.5">
                <p className="font-bold underline">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
                <p className="text-slate-600 font-mono text-[9.5px]">NIP. {identitas.nipValidator || "-"}</p>
              </div>
            </div>

            <div className="space-y-12">
              <div>
                <p>{identitas.formatTandaTangan || 'Amonggedo,       Juli 2026'}</p>
                <p className="font-bold">{userRole === 'admin' ? "Wakasek Kurikulum" : "Guru Mata Pelajaran"}</p>
              </div>
              <div className="space-y-0.5">
                <p className="font-bold underline">{userRole === 'admin' ? "Nursamsi Muslim Widuri, S.Pd." : identitas.namaGuru}</p>
                <p className="text-slate-600 font-mono text-[9.5px]">NIP. {userRole === 'admin' ? "198808142024212025" : (identitas.nip || "-")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </>
    ) : null}

    {viewMode === 'visual_kaldik' && (
      <div className="space-y-6">
        {/* Calendar Explanatory Banner */}
        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs text-slate-400 leading-relaxed text-justify flex items-start gap-2.5 no-print">
          <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-emerald-300">📅 KALENDER PENDIDIKAN DAN KEGIATAN SATUAN PENDIDIKAN (KALD-SP)</p>
            <p className="mt-1">
              Visualisasi di bawah ini menampilkan kalender pendidikan paten SMAN 1 Amonggedo untuk Tahun Pelajaran 2026/2027. Warna sel dan notasi tanggal sinkron secara dinas dengan data kegiatan yang diinputkan oleh Admin di panel sebelah kiri demi akurasi pelaporan administrasi.
            </p>
          </div>
        </div>

        {/* Print config drawer shown on screen for convenience */}
        <div className="p-5 rounded-2xl border bg-slate-900/40 border-slate-800 space-y-4 no-print">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <div className="flex items-center gap-2">
              <Layout className="w-4.5 h-4.5 text-amber-400" />
              <span className="text-xs font-extrabold uppercase font-mono text-slate-200">
                Konfigurasi Cetak Kalender Pendidikan SMAN 1 Amonggedo
              </span>
            </div>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
              F4 Landscape Recommended
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Format Ukuran Kertas:</span>
              <div className="flex gap-2">
                <button 
                  onClick={() => setPaperFormat('F4')}
                  className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${paperFormat === 'F4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
                >
                  <p className="text-[10px] font-bold font-mono">F4 (Folio SMAN 1 Amonggedo)</p>
                  {paperFormat === 'F4' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>

                <button 
                  onClick={() => setPaperFormat('A4')}
                  className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${paperFormat === 'A4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
                >
                  <p className="text-[10px] font-bold font-mono">A4 (Standard Dinas Sultra)</p>
                  {paperFormat === 'A4' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Orientasi Halaman:</span>
              <div className="flex gap-2">
                <button 
                  onClick={() => setOrientation('Portrait')}
                  className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${orientation === 'Portrait' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
                >
                  <p className="text-[10px] font-bold font-mono">Portrait</p>
                  {orientation === 'Portrait' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>

                <button 
                  onClick={() => setOrientation('Landscape')}
                  className={`flex-1 p-2.5 rounded-lg border flex items-center justify-between transition text-left ${orientation === 'Landscape' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
                >
                  <p className="text-[10px] font-bold font-mono">Landscape (Tidur Lebar)</p>
                  {orientation === 'Landscape' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center bg-slate-900 border border-slate-850 p-3 rounded-xl">
            <p className="text-xxs text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-400" />
              Sistem akan merender kalender dalam 1 halaman paten resolusi tinggi. Anda dapat mengubah isi tulisan & logo di bawah.
            </p>
            <div className="flex items-center gap-2 font-sans">
              <button
                onClick={() => setShowCustomizer(!showCustomizer)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition font-extrabold text-xs cursor-pointer ${showCustomizer ? 'bg-emerald-650 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-350 border border-slate-700'}`}
              >
                <Sliders className="w-4 h-4 text-emerald-400" />
                {showCustomizer ? 'Tutup Pengaturan Kop & TTD' : 'Ubah Tulisan, Logo & TTD'}
              </button>
               <button
                onClick={() => exportToWord('print-section-school-calendar', 'Kalender_Pendidikan')}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-blue-900/20 cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Download DOCX</span>
              </button>
              <button
                onClick={() => {
                  alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
                  printElement('print-section-school-calendar', 'Kalender_Pendidikan');
                }}
                className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-rose-900/20 cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
              <button
                onClick={() => printElement('print-section-school-calendar', 'Kalender_Pendidikan')}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-emerald-900/20 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Collapsible customizer configuration form */}
          {showCustomizer && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mt-3 space-y-4 text-left animate-fadeIn">
              <h4 className="text-xs font-bold text-emerald-450 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                Konfigurasi Tulisan, Logo Kiri/Kanan & Tanda Tangan
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-widest font-bold">Logo 1: Provinsi Sultra (Kop Kiri)</label>
                    <div className="flex items-center gap-3 mt-1.5">
                      {identitas.logoProvinsi ? (
                        <img src={identitas.logoProvinsi} className="w-12 h-12 rounded object-contain border border-slate-700 bg-white" alt="Kop Sultra" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-12 h-12 rounded bg-slate-850 border border-slate-750 flex items-center justify-center text-[8px] text-slate-400 font-mono text-center leading-tight">Default SULTRA</div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            triggerLogoUpload('logoProvinsi', e.target.files[0]);
                          }
                        }}
                        className="text-xxs text-slate-450 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-slate-800 file:text-slate-300 hover:file:bg-slate-705 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-widest font-bold">Logo 2: Sekolah SMAN 1 Amonggedo (Kop Kanan & Sampul)</label>
                    <div className="flex items-center gap-3 mt-1.5">
                      {identitas.logoSekolah ? (
                        <img src={identitas.logoSekolah} className="w-12 h-12 rounded object-contain border border-slate-700 bg-white" alt="School logo" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-12 h-12 rounded bg-slate-850 border border-slate-750 flex items-center justify-center text-[8px] text-slate-400 font-mono text-center font-bold">Default Buku</div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            triggerLogoUpload('logoSekolah', e.target.files[0]);
                          }
                        }}
                        className="text-xxs text-slate-450 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-slate-800 file:text-slate-300 hover:file:bg-slate-705 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Baris Kop 1 (Dinas Provinsi):</label>
                    <input 
                      type="text"
                      value={identitas.headerKaldikLine1 || "PEMERINTAH PROVINSI SULAWESI TENGGARA"}
                      onChange={(e) => onIdentitasChange && onIdentitasChange('headerKaldikLine1', e.target.value)}
                      className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Baris Kop 2 (Dinas Kantor):</label>
                    <input 
                      type="text"
                      value={identitas.headerKaldikLine2 || "DINAS PENDIDIKAN DAN KEBUDAYAAN"}
                      onChange={(e) => onIdentitasChange && onIdentitasChange('headerKaldikLine2', e.target.value)}
                      className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Baris Kop 3 (Alamat/Kontak):</label>
                    <input 
                      type="text"
                      value={identitas.headerKaldikLine3 || "JL. Jend. A. Yani Nomor 02 Kendari 93117 Telp. (0401) 3121374"}
                      onChange={(e) => onIdentitasChange && onIdentitasChange('headerKaldikLine3', e.target.value)}
                      className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Baris Kop 4 (Email/Situs):</label>
                    <input 
                      type="text"
                      value={identitas.headerKaldikLine4 || "Email: infodikbudsultra@gmail.com | Website: www.disdikbud.sultraprov.go.id"}
                      onChange={(e) => onIdentitasChange && onIdentitasChange('headerKaldikLine4', e.target.value)}
                      className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Judul Kalender Pendidikan:</label>
                    <textarea 
                      rows={2}
                      value={identitas.titleKaldik || "KALENDER PENDIDIKAN SMA, SMK, DAN SLB TAHUN PELAJARAN 2026 - 2027"}
                      onChange={(e) => onIdentitasChange && onIdentitasChange('titleKaldik', e.target.value)}
                      className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded font-sans focus:border-emerald-500 focus:outline-none text-justify"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Nama Kepala Sekolah (Kaldik):</label>
                      <input 
                        type="text"
                        value={identitas.namaKepalaSekolah || "Drs. Daryanta, M.Pd."}
                        onChange={(e) => onIdentitasChange && onIdentitasChange('namaKepalaSekolah', e.target.value)}
                        className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">NIP Kepala Sekolah:</label>
                      <input 
                        type="text"
                        value={identitas.nipKepalaSekolah || "19660212 199412 1 002"}
                        onChange={(e) => onIdentitasChange && onIdentitasChange('nipKepalaSekolah', e.target.value)}
                        className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Kota TTD:</label>
                      <input 
                        type="text"
                        value={identitas.cityKaldik || "Amonggedo"}
                        onChange={(e) => onIdentitasChange && onIdentitasChange('cityKaldik', e.target.value)}
                        className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Tanggal TTD:</label>
                      <input 
                        type="text"
                        value={identitas.dateKaldik || "13 Juli 2026"}
                        onChange={(e) => onIdentitasChange && onIdentitasChange('dateKaldik', e.target.value)}
                        className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Official school-level printable calendar preview */}
        <div 
          className="border dark:border-slate-850 p-8 rounded-xl bg-white text-slate-950 shadow-2xl relative mx-auto print:shadow-none print:border-none print:p-0 text-justify animate-fadeIn" 
          id="print-section-school-calendar"
          style={{
            width: '100%',
            maxWidth: '1200px',
            fontFamily: 'Inter, system-ui, sans-serif',
            boxSizing: 'border-box'
          }}
        >
          {/* Kop Surat Dinas Pendidikan Provinsi SULTRA */}
          <div className="flex items-center gap-4 border-b-4 border-black pb-4 mb-5">
            {identitas.logoProvinsi ? (
              <img src={identitas.logoProvinsi} className="w-16 h-16 object-contain shrink-0" alt="Logo Prov Sultra" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-16 h-16 bg-slate-100 flex items-center justify-center rounded-lg border-2 border-black shrink-0 font-bold text-[8px] p-1 text-center font-sans tracking-tight leading-normal">
                KOP PROV SULTRA
              </div>
            )}
            <div className="flex-1 text-center font-serif leading-tight">
              <h2 className="text-xs font-extrabold tracking-wider uppercase">{identitas.headerKaldikLine1 || "PEMERINTAH PROVINSI SULAWESI TENGGARA"}</h2>
              <h1 className="text-sm font-black tracking-wider uppercase">{identitas.headerKaldikLine2 || "DINAS PENDIDIKAN DAN KEBUDAYAAN"}</h1>
              <p className="text-[9px] font-sans font-semibold text-slate-700">{identitas.headerKaldikLine3 || "JL. Jend. A. Yani Nomor 02 Kendari 93117 Telp. (0401) 3121374"}</p>
              <p className="text-[9px] font-sans font-semibold text-slate-700">{identitas.headerKaldikLine4 || "Email: infodikbudsultra@gmail.com | Website: www.disdikbud.sultraprov.go.id"}</p>
            </div>
            {identitas.logoSekolah ? (
              <img src={identitas.logoSekolah} className="w-16 h-16 object-contain shrink-0 ml-auto" alt="Logo Sekolah" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-16 h-16 rounded-lg border-2 border-dashed border-slate-400/80 flex items-center justify-center text-[7px] font-bold text-slate-500 shrink-0 ml-auto text-center p-1 no-print">
                Kop Logo Sekolah
              </div>
            )}
          </div>

          {/* Document Title */}
          <div className="text-center mb-5">
            <h2 className="text-xs font-black uppercase tracking-widest font-sans leading-relaxed text-center">
              {identitas.titleKaldik || "KALENDER PENDIDIKAN SMA, SMK, DAN SLB TAHUN PELAJARAN 2026 - 2027"}
            </h2>
            <p className="text-[10px] font-bold text-slate-800 mt-1 uppercase">SATUAN PENDIDIKAN: {identitas.namaSekolah || "SMAN 1 AMONGGEDO"}</p>
          </div>

          {/* TABLE 1: SEMESTER GASAL */}
          <div className="mb-6 overflow-x-auto">
            <table className="w-full text-center border-collapse text-[9px] font-mono leading-none border border-black" style={{ tableLayout: 'fixed' }}>
              <thead>
                <tr className="bg-slate-100 border border-black font-sans">
                  <th className="border border-black font-black uppercase tracking-wider p-1.5 text-center text-slate-800" colSpan={2} style={{ width: '13%' }}>Bulan</th>
                  {['Juli 2026', 'Agustus 2026', 'September 2026', 'Oktober 2026', 'Nopember 2026', 'Desember 2026'].map(m => (
                    <th key={m} className="border border-black font-black p-1.5 bg-slate-200 text-center" colSpan={6} style={{ width: '14.5%' }}>{m}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum\'at', 'Sabtu'].map((dayLabel, rIdx) => {
                  const isSunday = rIdx === 0;
                  return (
                    <tr key={dayLabel} className="border border-black">
                      {/* Spanning left vertical label */}
                      {rIdx === 0 && (
                        <td className="border border-black font-sans font-black uppercase text-[9px] bg-red-100 text-red-750 py-4 p-1 tracking-widest shrink-0 text-center" rowSpan={7} style={{ width: '3%' }}>
                          <div className="inline-block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>SEMESTER GASAL</div>
                        </td>
                      )}
                      <td className={`border border-black font-sans font-black text-left pl-1.5 p-1 ${isSunday ? 'text-red-700 bg-red-100' : 'bg-slate-50'}`} style={{ width: '10%' }}>
                        {dayLabel}
                      </td>
                      
                      {/* Generate cells for the 6 months in Semester Gasals */}
                      {['Juli', 'Agustus', 'September', 'Oktober', 'Nopember', 'Desember'].map((mName) => {
                        const grid = getMonthCalendarGrid(mName);
                        const weekCells = grid[rIdx]; // 6 items for the 6 week columns
                        
                        return weekCells.map((dayNum, wIdx) => {
                          if (!dayNum) {
                            return (
                              <td key={`${mName}-${wIdx}`} className="border border-black bg-slate-50/50 p-1 text-slate-350 text-center font-normal">
                                -
                              </td>
                            );
                          }
                          
                          const styles = getCellStyles(mName, wIdx + 1, dayNum, rIdx);
                          const currentAct = getDayActivity(mName, wIdx + 1, dayNum)?.kegiatan || 'KBM Efektif';
                          const isSelected = selectedDates.some(d => d.monthName.toLowerCase().trim() === mName.toLowerCase().trim() && d.tanggal === dayNum);
                          return (
                            <td 
                              key={`${mName}-${wIdx}-${dayNum}`} 
                              onClick={() => handleToggleDateSelection(mName, dayNum)}
                              style={styles.style}
                              className={`border border-black p-1 font-bold text-center transition-all ${styles.bg} ${isSelected ? 'ring-4 ring-fuchsia-600 ring-offset-1 scale-110 z-10 shadow-lg border-fuchsia-600' : ''} ${userRole === 'admin' ? 'cursor-pointer hover:bg-emerald-50/20 hover:ring-2 hover:ring-emerald-500 hover:ring-inset select-none' : ''}`}
                              title={`${mName} Pekan ${wIdx + 1}: ${currentAct}${userRole === 'admin' ? ' (Klik untuk pilih/batal pilih hari)' : ''}`}
                            >
                              {styles.label}
                            </td>
                          );
                        });
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* TABLE 2: SEMESTER GENAP */}
          <div className="mb-6 overflow-x-auto">
            <table className="w-full text-center border-collapse text-[9px] font-mono leading-none border border-black" style={{ tableLayout: 'fixed' }}>
              <thead>
                <tr className="bg-slate-100 border border-black font-sans">
                  <th className="border border-black font-black uppercase tracking-wider p-1.5 text-center text-slate-800" colSpan={2} style={{ width: '13%' }}>Bulan</th>
                  {['Januari 2027', 'Februari 2027', 'Maret 2027', 'April 2027', 'Mei 2027', 'Juni 2027'].map(m => (
                    <th key={m} className="border border-black font-black p-1.5 bg-slate-200 text-center" colSpan={6} style={{ width: '14.5%' }}>{m}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum\'at', 'Sabtu'].map((dayLabel, rIdx) => {
                  const isSunday = rIdx === 0;
                  return (
                    <tr key={dayLabel} className="border border-black">
                      {/* Spanning left vertical label */}
                      {rIdx === 0 && (
                        <td className="border border-black font-sans font-black uppercase text-[9px] bg-emerald-100 text-emerald-750 py-4 p-1 tracking-widest shrink-0 text-center" rowSpan={7} style={{ width: '3%' }}>
                          <div className="inline-block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>SEMESTER GENAP</div>
                        </td>
                      )}
                      <td className={`border border-black font-sans font-black text-left pl-1.5 p-1 ${isSunday ? 'text-red-750 bg-red-100' : 'bg-slate-50'}`} style={{ width: '10%' }}>
                        {dayLabel}
                      </td>
                      
                      {/* Generate cells for the 6 months in Semester Genap */}
                      {['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'].map((mName) => {
                        const grid = getMonthCalendarGrid(mName);
                        const weekCells = grid[rIdx]; // 6 items for the 6 week columns
                        
                        return weekCells.map((dayNum, wIdx) => {
                          if (!dayNum) {
                            return (
                              <td key={`${mName}-${wIdx}`} className="border border-black bg-slate-50/50 p-1 text-slate-350 text-center font-normal">
                                -
                              </td>
                            );
                          }
                          
                          const styles = getCellStyles(mName, wIdx + 1, dayNum, rIdx);
                          const currentAct = getDayActivity(mName, wIdx + 1, dayNum)?.kegiatan || 'KBM Efektif';
                          const isSelected = selectedDates.some(d => d.monthName.toLowerCase().trim() === mName.toLowerCase().trim() && d.tanggal === dayNum);
                          return (
                            <td 
                              key={`${mName}-${wIdx}-${dayNum}`} 
                              onClick={() => handleToggleDateSelection(mName, dayNum)}
                              style={styles.style}
                              className={`border border-black p-1 font-bold text-center transition-all ${styles.bg} ${isSelected ? 'ring-4 ring-fuchsia-600 ring-offset-1 scale-110 z-10 shadow-lg border-fuchsia-600' : ''} ${userRole === 'admin' ? 'cursor-pointer hover:bg-emerald-50/20 hover:ring-2 hover:ring-emerald-500 hover:ring-inset select-none' : ''}`}
                              title={`${mName} Pekan ${wIdx + 1}: ${currentAct}${userRole === 'admin' ? ' (Klik untuk pilih/batal pilih hari)' : ''}`}
                            >
                              {styles.label}
                            </td>
                          );
                        });
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Split Info: National Holidays (Left) and Legends + Sign-off (Right) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[8.5px] font-sans border-t-2 border-black pt-4">
            {/* Col 1: National Holidays */}
            <div className="space-y-3 text-justify">
              <div>
                <h4 className="font-extrabold uppercase text-[9px] border-b border-black pb-0.5 mb-1.5 text-slate-900 font-mono tracking-wider">Libur Nasional Tahun 2026</h4>
                <ul className="space-y-0.5 text-slate-800 leading-tight">
                  <li><strong>17 Agustus</strong> : Hari Proklamasi Kemerdekaan RI</li>
                  <li><strong>25 Agustus</strong> : Maulid Nabi Muhammad SAW</li>
                  <li><strong>25 Desember</strong> : Hari Natal</li>
                </ul>
              </div>
              <div>
                <h4 className="font-extrabold uppercase text-[9px] border-b border-black pb-0.5 mb-1.5 text-slate-900 font-mono tracking-wider">Libur Nasional Tahun 2027</h4>
                <ul className="space-y-0.5 text-slate-800 leading-tight">
                  <li><strong>1 Januari</strong> : Tahun Baru Masehi</li>
                  <li><strong>5 Januari</strong> : Isra Miraj Nabi Muhammad SAW</li>
                  <li><strong>6 Februari</strong> : Tahun Baru Imlek</li>
                  <li><strong>9 Maret</strong> : Hari Raya Nyepi</li>
                  <li><strong>10-11 Maret</strong> : Hari Raya Idul Fitri 1448 H</li>
                  <li><strong>26 Maret</strong> : Wafat Isa Almasih</li>
                  <li><strong>1 Mei</strong> : Hari Buruh Internasional</li>
                  <li><strong>6 Mei</strong> : Kenaikan Isa Almasih</li>
                  <li><strong>1 Juni</strong> : Hari Lahir Pancasila</li>
                </ul>
              </div>
            </div>

            {/* Col 2: Color Legends */}
            <div className="text-justify">
              <h4 className="font-extrabold uppercase text-[9px] border-b border-black pb-0.5 mb-1.5 text-slate-900 font-mono tracking-wider">Rujukan Keterangan Warna</h4>
              <div className="grid grid-cols-1 gap-1.5 text-slate-800 leading-tight">
                <div className="flex items-center gap-2 font-semibold">
                  <span className="w-5 h-4 border border-black bg-[#E21C26] shrink-0 inline-block"></span>
                  <span>Libur Nasional / Kalender Resmi</span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="w-5 h-4 border border-black bg-red-100 shrink-0 inline-block"></span>
                  <span>Hari Minggu</span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="w-5 h-4 border border-black bg-rose-500 shrink-0 inline-block"></span>
                  <span>Libur Khusus Semester Gasal & Genap</span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="w-5 h-4 border border-black bg-blue-600 shrink-0 inline-block"></span>
                  <span>Masa PPDB, MPLS, & Awal Masuk Kelas</span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="w-5 h-4 border border-black bg-[#4CAF50] shrink-0 inline-block"></span>
                  <span>Asesmen Semester / Ujian Akhir (Sumatif)</span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="w-5 h-4 border border-black bg-yellow-400 shrink-0 inline-block"></span>
                  <span>Penerimaan Buku Rapor (PBR)</span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="w-5 h-4 border border-black bg-amber-400 shrink-0 inline-block"></span>
                  <span>Kegiatan Non-Efektif Khusus Sekolah / OSIS</span>
                </div>
              </div>
            </div>

            {/* Col 3: Signatures (Kanan Bawah) */}
            <div className="text-center md:text-right leading-tight pr-4">
              <div className="inline-block text-left space-y-1">
                <p className="italic text-slate-800 text-[9px]">{identitas.cityKaldik || "Amonggedo"}, {identitas.dateKaldik || "13 Juli 2026"}</p>
                <p className="font-bold text-slate-950 text-[9px]">Mengetahui,</p>
                <p className="font-extrabold text-slate-950 text-[9px]">Kepala {identitas.namaSekolah || "SMAN 1 Amonggedo"}</p>
                <div className="h-16"></div>
                <p className="font-black underline text-slate-950 text-[9.5px] uppercase">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
                <p className="text-slate-850 font-mono text-[8.5px] font-bold">NIP. {identitas.nipValidator || "-"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Floating Date Selection Control Bar (no-print) */}
    {selectedDates.length > 0 && (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-emerald-500/30 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-5 animate-bounce no-print max-w-[90vw]">
        <div className="flex flex-col">
          <span className="text-[9px] font-extrabold text-emerald-400 tracking-wider uppercase">Mode Kustomisasi Tanggal</span>
          <span className="text-xs font-black">{selectedDates.length} Hari Terpilih</span>
        </div>
        <div className="flex gap-2 text-[10.5px]">
          <button
            onClick={() => {
              setEditKegiatanTxt('');
              setEditBgColor('#E21C26');
              setEditTextColor('#FFFFFF');
              setShowMultiEditModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl font-extrabold transition cursor-pointer shadow-lg"
          >
            Atur Kegiatan & Warna RGB ({selectedDates.length} Hari)
          </button>
          <button
            onClick={() => setSelectedDates([])}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-xl font-bold transition cursor-pointer"
          >
            Batalkan Pilihan
          </button>
        </div>
      </div>
    )}

    {/* Multi-Date Configuration Dialog */}
    {showMultiEditModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm no-print">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-left">
          {/* Header */}
          <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="font-extrabold text-xs text-slate-100">Kustomisasi Multi-Tanggal ({selectedDates.length} Hari)</h3>
                <p className="text-[10px] text-slate-400">Atur kegiatan dan warna RGB untuk semua tanggal terpilih sekaligus</p>
              </div>
            </div>
            <button 
              onClick={() => setShowMultiEditModal(false)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white text-xs transition cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Selected Days Overview */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Tanggal yang Akan Diubah:</span>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                {selectedDates.map((date, idx) => (
                  <span key={idx} className="bg-slate-800 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-slate-750">
                    {date.tanggal} {date.monthName}
                  </span>
                ))}
              </div>
            </div>

            {/* Input: Kegiatan */}
            <div className="space-y-1 block text-left">
              <label className="text-[10px] font-extrabold text-slate-350 uppercase tracking-wider block">Nama Kegiatan / Keterangan Libur</label>
              <input
                type="text"
                placeholder="Misal: Masa Pengenalan Lingkungan Sekolah (MPLS)"
                value={editKegiatanTxt}
                onChange={(e) => setEditKegiatanTxt(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-700 transition"
                maxLength={100}
              />
            </div>

            {/* Premium Custom RGB Color Picker */}
            <div className="space-y-2 text-left">
              <label className="text-[10px] font-extrabold text-slate-350 uppercase tracking-wider block">Kustomisasi Warna Lengkap (RGB)</label>
              <div className="grid grid-cols-2 gap-3">
                {/* Background color */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Warna Kotak (Bg)</span>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={editBgColor}
                      onChange={(e) => setEditBgColor(e.target.value)}
                      className="w-8 h-8 rounded border border-slate-755 cursor-pointer bg-transparent"
                    />
                    <input 
                      type="text"
                      value={editBgColor.toUpperCase()}
                      onChange={(e) => setEditBgColor(e.target.value)}
                      placeholder="#HEX"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[10px] text-white font-mono uppercase focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Text / Label color */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Warna Teks</span>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={editTextColor}
                      onChange={(e) => setEditTextColor(e.target.value)}
                      className="w-8 h-8 rounded border border-slate-755 cursor-pointer bg-transparent"
                    />
                    <input 
                      type="text"
                      value={editTextColor.toUpperCase()}
                      onChange={(e) => setEditTextColor(e.target.value)}
                      placeholder="#HEX"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[10px] text-white font-mono uppercase focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Fast Preset Colors */}
            <div className="space-y-1 block text-left">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Klik Pintasan Warna Preset:</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-950 p-2 rounded-xl border border-slate-800">
                {[
                  { bg: '#E21C26', fg: '#FFFFFF', label: 'Libur Nasional / Merah Bendera' },
                  { bg: '#FEE2E2', fg: '#991B1B', label: 'Hari Minggu / Merah Muda' },
                  { bg: '#F43F5E', fg: '#FFFFFF', label: 'Libur Khusus / Rose' },
                  { bg: '#2563EB', fg: '#FFFFFF', label: 'MPLS / Biru Terang' },
                  { bg: '#4CAF50', fg: '#FFFFFF', label: 'Asesmen & Ujian / Hijau' },
                  { bg: '#FACC15', fg: '#000000', label: 'Pembagian Rapor / Kuning' },
                  { bg: '#F59E0B', fg: '#000000', label: 'Sekolah & OSIS / Oranye' },
                  { bg: '#FFFFFF', fg: '#0F172A', label: 'Standard KBM / Putih Bersih' },
                ].map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setEditBgColor(p.bg);
                      setEditTextColor(p.fg);
                    }}
                    className="flex items-center gap-1.5 p-1 rounded hover:bg-slate-900 text-left text-[9px] font-bold text-slate-350 cursor-pointer"
                  >
                    <span className="w-3.5 h-3 rounded border border-slate-700 block shrink-0" style={{ backgroundColor: p.bg }} />
                    <span className="truncate">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Live Preview */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex items-center justify-between">
              <div className="text-left">
                <span className="text-[10px] font-bold text-slate-400 block">Pratinjau Kotak Kalender:</span>
                <span className="text-[9px] text-slate-500 block">Bagaimana tanggal akan ditampilkan di Kalender</span>
              </div>
              <div 
                className="w-10 h-10 rounded border border-black font-extrabold flex items-center justify-center text-xs shadow-md transition-all uppercase"
                style={{ backgroundColor: editBgColor, color: editTextColor }}
              >
                13
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="p-4 bg-slate-950/50 border-t border-slate-800 flex justify-between gap-2.5">
            <button
              onClick={handleRemoveMultiOverrides}
              className="px-3 py-2 text-[10px] bg-red-950/40 hover:bg-red-950/70 border border-red-900/30 text-red-400 rounded-xl font-bold transition flex items-center gap-1 cursor-pointer"
              title="Kembalikan semua tanggal terpilih ke KBM standar"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset KBM Biasa
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => setShowMultiEditModal(false)}
                className="px-3 py-2 text-[10px] bg-slate-800 hover:bg-slate-400 text-slate-300 rounded-xl font-bold transition cursor-pointer"
              >
                Kembali
              </button>
              <button
                onClick={handleSaveMultiOverrides}
                className="px-4 py-2 text-[10px] bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black shadow-lg transition cursor-pointer"
              >
                Terapkan untuk {selectedDates.length} Hari
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);
}
