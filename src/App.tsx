import React, { useState, useEffect } from 'react';
import { DrafPerangkat, SchoolIdentity, CPElement, TPItem, AlokasiWaktuPendidikan, ProtaItem, PromesItem, KKTPItem, ModulAjarContent, PanduanAkademik } from './types';
import { LIST_MAPEL_UMUM, MAPEL_CP_DATABASE, DEFAULT_ALOKASI_WAKTU } from './databaseCP';
import { saveDrafPerangkat, getAllDrafPerangkat, getDrafPerangkatById, deleteDrafPerangkat } from './utils/indexedDB';
import { generateTPFromCP, generateKKTPForTP, generateModulAjarAI } from './utils/geminiApi';

// Subcomponents imports
import Dashboard from './components/Dashboard';
import IdentitasCP from './components/IdentitasCP';
import ProfilGuru from './components/ProfilGuru';
import AnalisisCP from './components/AnalisisCP';
import AlokasiWaktu from './components/AlokasiWaktu';
import ProtaPromes from './components/ProtaPromes';
import KKTP from './components/KKTP';
import ModulAjar from './components/ModulAjar';
import AdminPanduan from './components/AdminPanduan';
import AdminDashboard from './components/AdminDashboard';

import { syncDraftToCloud, logTeacherLogin, findSharedTemplate, loadCentralKaldik, saveCentralKaldik } from './utils/cloudSync';

import { BookOpen, Award, Share2, Wifi, WifiOff, Sun, Moon, Menu, ChevronDown, ChevronRight, LayoutDashboard, Folder, FileText, RefreshCw, CloudLightning, Palette, UserCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Firebase & Google Drive imports
import { signInWithPopup, signOut, onAuthStateChanged, GoogleAuthProvider, User } from 'firebase/auth';
import { auth, googleProvider } from './utils/firebase';
import { saveToGoogleDrive, loadFromGoogleDrive } from './utils/googleDrive';

const makeId = () => Math.random().toString(36).substring(2, 9);

export interface ThemePreset {
  id: string;
  name: string;
  isDark: boolean;
  bgClass: string;          // Root background color (eg. slate-950, zinc-950, emerald-950, sand-50, slate-100)
  cardClass: string;        // Inner card backgrounds (eg. slate-900/40, zinc-900, emerald-900/35, white, etc)
  sidebarClass: string;     // Sidebar color (no longer plain white! Fits the theme beautifully!)
  textClass: string;        // Text style rule color for perfect visual crispiness!
  accentColor: string;      // Accent theme highlight (emerald, teal, amber, violet, navy, rose)
  accentHex: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'emerald-deep',
    name: 'Emerald Deep (Bawaan SMAN 1)',
    isDark: true,
    bgClass: 'bg-slate-950 text-slate-100',
    cardClass: 'bg-slate-900/35 border-slate-800 text-slate-100',
    sidebarClass: 'bg-slate-900/90 border-r border-slate-800/85 text-slate-200',
    textClass: 'text-slate-100',
    accentColor: 'emerald',
    accentHex: '#10b981'
  },
  {
    id: 'royal-navy',
    name: 'Royal Navy (Samudra)',
    isDark: true,
    bgClass: 'bg-[#0B1226] text-slate-100',
    cardClass: 'bg-[#152040]/70 border-[#263563] text-slate-100',
    sidebarClass: 'bg-[#080D1D] border-r border-[#152040] text-slate-200',
    textClass: 'text-slate-100',
    accentColor: 'blue',
    accentHex: '#3b82f6'
  },
  {
    id: 'cosmic-orchid',
    name: 'Cosmic Orchid (Galaxy)',
    isDark: true,
    bgClass: 'bg-[#0D0714] text-purple-100',
    cardClass: 'bg-[#1D112B]/75 border-purple-900/30 text-purple-100',
    sidebarClass: 'bg-[#07030C] border-r border-purple-950/40 text-purple-300',
    textClass: 'text-zinc-100',
    accentColor: 'violet',
    accentHex: '#8b5cf6'
  },
  {
    id: 'light-pure',
    name: 'Terang Bersih (Anti-Kabur)',
    isDark: false,
    bgClass: 'bg-[#E2E8F0] text-[#0F172A]',
    cardClass: 'bg-white border-slate-350 shadow-md text-[#0F172A]',
    sidebarClass: 'bg-[#1E293B] border-r border-slate-350 text-slate-100',
    textClass: 'text-[#0F172A] font-extrabold leading-relaxed text-justify',
    accentColor: 'emerald',
    accentHex: '#059669'
  },
  {
    id: 'warm-sepia',
    name: 'Warm Sepia (Kertas Tradisional)',
    isDark: false,
    bgClass: 'bg-[#FAF4E8] text-[#3A220F]',
    cardClass: 'bg-[#FFFDF9] border-[#DFCFB0] shadow-sm text-[#3A220F]',
    sidebarClass: 'bg-[#3A220F] border-r border-[#DFCFB0]/50 text-[#FAF4E8]',
    textClass: 'text-[#3A220F] font-bold leading-relaxed text-justify',
    accentColor: 'amber',
    accentHex: '#d97706'
  },
  {
    id: 'teal-royal',
    name: 'Teal Academics (Akademik)',
    isDark: true,
    bgClass: 'bg-[#021F21] text-teal-100',
    cardClass: 'bg-[#06393C]/80 border-teal-805 text-teal-150',
    sidebarClass: 'bg-[#011415] border-r border-teal-900 text-teal-350',
    textClass: 'text-teal-50',
    accentColor: 'teal',
    accentHex: '#14b8a6'
  }
];

export default function App() {
  const [themePresetId, setThemePresetId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('si_modaro_theme_preset') || 'emerald-deep';
    }
    return 'emerald-deep';
  });

  const activeTheme = THEME_PRESETS.find(p => p.id === themePresetId) || THEME_PRESETS[0];
  const darkMode = activeTheme.isDark;
  
  const handlePresetChange = (id: string) => {
    setThemePresetId(id);
    localStorage.setItem('si_modaro_theme_preset', id);
    triggerToast(`Tema diganti ke: ${THEME_PRESETS.find(p => p.id === id)?.name}`, 'success');
  };

  const [online, setOnline] = useState<boolean>(navigator.onLine);
  
  const [allDrafs, setAllDrafs] = useState<DrafPerangkat[]>([]);
  const [selectedDrafId, setSelectedDrafId] = useState<string | null>(null);
  const [currentDraf, setCurrentDraf] = useState<DrafPerangkat | null>(null);
  
  const [activeStep, setActiveStep] = useState<number>(0); // 0 corresponds to Dashboard
  
  const [userRole, setUserRole] = useState<'guru' | 'admin'>('guru');
  const [isAdminSession, setIsAdminSession] = useState<boolean>(false);
  const [sharedTemplateCandidate, setSharedTemplateCandidate] = useState<DrafPerangkat | null>(null);

  const [isGeneratingTP, setIsGeneratingTP] = useState<boolean>(false);
  const [isGeneratingKKTP, setIsGeneratingKKTP] = useState<string | null>(null); 
  const [isGeneratingMA, setIsGeneratingMA] = useState<string | null>(null);   
  const [tpArahInput, setTpArahInput] = useState<string>("");
  const [toast, setToast] = useState<{ type: 'success' | 'err' | 'info'; text: string } | null>(null);

  // Google Drive Integration state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState<boolean>(false);

  // Gemini API Key State with localStorage synchronization
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('si_modaro_gemini_api_key') || '';
    }
    return '';
  });

  const handleSaveGeminiApiKey = (key: string) => {
    setGeminiApiKey(key);
    localStorage.setItem('si_modaro_gemini_api_key', key);
    if (key) {
      triggerToast("Kunci API Gemini Anda berhasil disimpan secara lokal!", "success");
    } else {
      triggerToast("Kunci API Gemini dilepas.", "info");
    }
  };

  useEffect(() => {
    const handleOnline = () => { setOnline(true); triggerToast("Koneksi internet terdeteksi! siModArO online.", "success"); };
    const handleOffline = () => { setOnline(false); triggerToast("Koneksi internet terputus. Menggunakan database lokal.", "info"); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    loadDrafs();

    // Firebase Auth observer
    const unsubscribeAuth = onAuthStateChanged(auth, (usr) => {
      setGoogleUser(usr);
      if (usr) {
        const emailLower = (usr.email || '').toLowerCase();
        const isAdminEmail = emailLower === 'nursamsi.muslim@gmail.com' ||
                             emailLower === 'nursamsimuslimwiduri@gmail.com' ||
                             emailLower === 'yustianirazak@gmail.com' ||
                             emailLower === 'yustianirazak.spd@gmail.com' ||
                             emailLower.includes('nursamsi') ||
                             emailLower.includes('yustiani');

        if (isAdminEmail) {
          setIsAdminSession(true);
          setUserRole('admin');
          triggerToast("Masuk Sebagai Wakasek Kurikulum SMAN 1 Amonggedo!", "success");
        } else {
          setIsAdminSession(false);
          setUserRole('guru');
          logTeacherLogin(usr.email || '', usr.displayName || 'Guru SMAN 1 Amonggedo');
        }
      } else {
        setGoogleToken(null);
        setIsAdminSession(false);
        setUserRole('guru');
      }
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribeAuth();
    };
  }, []);

  const triggerToast = (text: string, type: 'success' | 'err' | 'info' = 'success') => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadDrafs = async () => {
    try {
      const list = await getAllDrafPerangkat();
      setAllDrafs(list);
      if (list.length > 0) {
        // Jika belum ada draf yang aktif dipilih, pilih draf pertama secara pasif agar ada konteks valid di belakang layar
        if (!selectedDrafId) {
          const first = await getDrafPerangkatById(list[0].id);
          if (first) {
            setCurrentDraf(first);
            setSelectedDrafId(first.id);
          }
        }
      } else {
        // Jika kosong, pasang otomatis benih draf acuan Kimia Fase E SMAN 1 Amonggedo agar guru & admin tidak masuk ke layout hampa
        await handleSeedDraf();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSeedDraf = async () => {
    const id = "draf-acuan-kimia-e";
    const mapelData = MAPEL_CP_DATABASE["Kimia"];
    
    const initialIdentitas: SchoolIdentity = {
      namaSekolah: "SMAN 1 Amonggedo",
      namaGuru: "Ibu Yustiani Razak, S.Pd.",
      namaValidator: "Nursamsi Muslim Widuri",
      nip: "19830512 200903 2 004", 
      mataPelajaran: "Kimia",
      fase: "E",
      kelas: "X",
      semester: 'Satu Tahun',
      tahunPelajaran: "2026/2027",
      pemerintahDaerah: "PEMERINTAH PROVINSI SULAWESI TENGGARA",
      dinasPendidikan: "DINAS PENDIDIKAN",
      alamatSekolahLengkap: "Jalan Poros Amonggedo – Meluhu Kel. Amonggedo Baru, Kab. Konawe 93463\nemail: sman1amonggedo@yahoo.co.id"
    };

    const initialCP = mapelData.elemen;
    const defaultMateris = mapelData.defaultMateri.FaseE;
    const initialTPs: TPItem[] = defaultMateris.map((m, idx) => ({
      id: "tp-" + idx + makeId(),
      elemenId: initialCP[0]?.id || "el-1",
      tpText: m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
      lingkupMateri: m.topik,
      alokasiWaktu: m.jp,
      semester: m.semester || (idx % 2 === 0 ? 'Ganjil' : 'Genap'),
      tingkatSOLO: m.tingkatSOLO || (idx === 0 ? 'Unistructural' : idx === 1 ? 'Multistructural' : 'Relational'),
      atpText: m.atpText || m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
      iktpList: m.iktpList || []
    }));

    const newDraf: DrafPerangkat = {
      id,
      tanggalDibuat: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      identitas: initialIdentitas,
      elemenCP: initialCP,
      tujuanPembelajaran: initialTPs,
      alokasiWaktu: DEFAULT_ALOKASI_WAKTU('Satu Tahun'),
      protaList: initialTPs.map(t => ({ id: "prot-" + makeId(), tpId: t.id, semester: t.semester, alokasiJP: t.alokasiWaktu })),
      promesList: [],
      kktpList: [],
      modulAjarList: [],
      documentPanduanList: []
    };

    await saveDrafPerangkat(newDraf);
    setAllDrafs([newDraf]);
    setCurrentDraf(newDraf);
    setSelectedDrafId(id);
  };

  const handleCreateNewDraf = async (mapel: string, fase: 'E' | 'F', kelas?: 'X' | 'XI' | 'XII', tahunPelajaran?: string) => {
    const id = "draf-" + makeId();
    const mapelData = MAPEL_CP_DATABASE[mapel] || MAPEL_CP_DATABASE["Kimia"];
    
    const initialIdentitas: SchoolIdentity = {
      namaSekolah: "SMAN 1 Amonggedo",
      namaGuru: "Ibu Yustiani Razak, S.Pd.",
      namaValidator: "Nursamsi Muslim Widuri",
      nip: "19830512 200903 2 004", 
      mataPelajaran: mapel,
      fase,
      kelas: kelas || (fase === 'E' ? 'X' : 'XI'),
      semester: 'Satu Tahun',
      tahunPelajaran: tahunPelajaran || "2026/2027",
      pemerintahDaerah: "PEMERINTAH PROVINSI SULAWESI TENGGARA",
      dinasPendidikan: "DINAS PENDIDIKAN",
      alamatSekolahLengkap: "Jalan Poros Amonggedo – Meluhu Kel. Amonggedo Baru, Kab. Konawe 93463\nemail: sman1amonggedo@yahoo.co.id"
    };

    const initialCP = mapelData.elemen;
    const defaultMateris = fase === 'E' ? mapelData.defaultMateri.FaseE : mapelData.defaultMateri.FaseF;
    const initialTPs: TPItem[] = defaultMateris.map((m, idx) => ({
      id: "tp-" + idx + makeId(),
      elemenId: initialCP[0]?.id || "el-1",
      tpText: m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
      lingkupMateri: m.topik,
      alokasiWaktu: m.jp,
      semester: m.semester || (idx % 2 === 0 ? 'Ganjil' : 'Genap'),
      tingkatSOLO: m.tingkatSOLO || (idx === 0 ? 'Unistructural' : idx === 1 ? 'Multistructural' : 'Relational'),
      atpText: m.atpText || m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
      iktpList: m.iktpList || []
    }));

    const newDraf: DrafPerangkat = {
      id,
      tanggalDibuat: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      identitas: initialIdentitas,
      elemenCP: initialCP,
      tujuanPembelajaran: initialTPs,
      alokasiWaktu: DEFAULT_ALOKASI_WAKTU('Satu Tahun'),
      protaList: initialTPs.map(t => ({ id: "prot-" + makeId(), tpId: t.id, semester: t.semester, alokasiJP: t.alokasiWaktu })),
      promesList: [],
      kktpList: [],
      modulAjarList: [],
      documentPanduanList: []
    };

    await saveDrafPerangkat(newDraf);
    setSelectedDrafId(id);
    setCurrentDraf(newDraf);
    setActiveStep(1); 
    triggerToast("Berhasil merancang perangkat baru!", "success");
    await loadDrafs();
  };


  const handleSelectDraf = async (id: string) => {
    const d = await getDrafPerangkatById(id);
    if (d) {
      setSelectedDrafId(id);
      setCurrentDraf(d);
      setActiveStep(1);
      triggerToast("Draf berhasil dibuka.", "success");
    }
  };

  const handleDeleteDraf = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Hapus draf perangkat pembelajaran ini secara permanen dari IndexedDB?")) {
      await deleteDrafPerangkat(id);
      triggerToast("Perangkat berhasil dihapus.", "info");
      if (selectedDrafId === id) {
        setSelectedDrafId(null);
        setCurrentDraf(null);
        setActiveStep(0);
      }
      loadDrafs();
    }
  };

  const updateDraft = (updater: (prev: DrafPerangkat) => DrafPerangkat) => {
    if (!currentDraf) return;
    const next = updater(currentDraf);
    setCurrentDraf(next);
    saveDrafPerangkat(next).then(() => {
      loadDrafs();
      if (online) {
        syncDraftToCloud(next, googleUser?.email || undefined, googleUser?.displayName || undefined);
      }
    });
  };

  const handleAdminManualLogin = (username: string, pass: string): boolean => {
    if (username === 'admin' && pass === 'Nurazzahra123@') {
      setIsAdminSession(true);
      setUserRole('admin');
      setGoogleUser({
        email: 'nursamsi.muslim@gmail.com',
        displayName: 'Wakasek SMAN 1 Amonggedo',
        uid: 'hardcoded-admin'
      } as any);
      triggerToast("Sesi Admin Wakasek Berhasil Diaktifkan!", "success");
      return true;
    } else {
      triggerToast("User atau Kata Sandi Admin Salah!", "err");
      return false;
    }
  };

  const handleSignOutAdmin = () => {
    setIsAdminSession(false);
    setUserRole('guru');
    setGoogleUser(null);
    setGoogleToken(null);
    signOut(auth);
    triggerToast("Sesi Administrator dinonaktifkan.", "info");
  };

  // 1. Centralized Kaldik synchronization hook (Decoupled school calendar from teacher's Jam Pekan)
  useEffect(() => {
    if (online && selectedDrafId) {
      loadCentralKaldik().then((centralKaldik) => {
        if (centralKaldik) {
          updateDraft(prev => {
            const curK = prev.alokasiWaktu;
            const updatedBulanGanjil = centralKaldik.bulanGanjil || curK.bulanGanjil;
            const updatedBulanGenap = centralKaldik.bulanGenap || curK.bulanGenap;
            const updatedKegiatanGanjil = centralKaldik.kegiatanGanjil || curK.kegiatanGanjil;
            const updatedKegiatanGenap = centralKaldik.kegiatanGenap || curK.kegiatanGenap;

            if (
              JSON.stringify(curK.bulanGanjil) !== JSON.stringify(updatedBulanGanjil) ||
              JSON.stringify(curK.bulanGenap) !== JSON.stringify(updatedBulanGenap) ||
              JSON.stringify(curK.kegiatanGanjil || []) !== JSON.stringify(updatedKegiatanGanjil || []) ||
              JSON.stringify(curK.kegiatanGenap || []) !== JSON.stringify(updatedKegiatanGenap || [])
            ) {
              return {
                ...prev,
                alokasiWaktu: {
                  ...prev.alokasiWaktu,
                  bulanGanjil: updatedBulanGanjil,
                  bulanGenap: updatedBulanGenap,
                  kegiatanGanjil: updatedKegiatanGanjil,
                  kegiatanGenap: updatedKegiatanGenap
                }
              };
            }
            return prev;
          });
        }
      });
    }
  }, [online, selectedDrafId]);

  // 2. Intelligent sharing and duplicated entry optimizer
  useEffect(() => {
    if (online && currentDraf && userRole === 'guru') {
      const mapel = currentDraf.identitas.mataPelajaran;
      const fase = currentDraf.identitas.fase;
      const kelas = currentDraf.identitas.kelas;
      
      findSharedTemplate(mapel, fase, kelas, currentDraf.id).then((found) => {
        if (found) {
          setSharedTemplateCandidate(found);
        } else {
          setSharedTemplateCandidate(null);
        }
      });
    } else {
      setSharedTemplateCandidate(null);
    }
  }, [online, currentDraf?.identitas.mataPelajaran, currentDraf?.identitas.fase, currentDraf?.identitas.kelas, userRole]);

  // Google Drive & Local Backup Handlers
  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;
      if (token) {
        setGoogleToken(token);
        triggerToast("Berhasil terhubung ke Google Drive cloud!", "success");
      } else {
        triggerToast("Gagal memperoleh token akses Google Drive.", "err");
      }
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      triggerToast(`Autentikasi gagal: ${err.message}`, "err");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setIsGoogleLoading(true);
    try {
      await signOut(auth);
      setGoogleToken(null);
      setGoogleUser(null);
      triggerToast("Koneksi cloud Google Drive diputus.", "info");
    } catch (err: any) {
      triggerToast(`Gagal keluar: ${err.message}`, "err");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleBackupToDrive = async () => {
    if (!googleToken) {
      triggerToast("Silakan hubungkan akun Google Anda terlebih dahulu.", "err");
      return;
    }
    setIsGoogleLoading(true);
    try {
      const list = await getAllDrafPerangkat();
      await saveToGoogleDrive(googleToken, "siModArO_Backup.json", list);
      triggerToast("Seluruh draf berhasil dicadangkan ke Google Drive SMAN 1 Amonggedo!", "success");
    } catch (err: any) {
      console.error(err);
      triggerToast(`Sikronisasi bermasalah: ${err.message}`, "err");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleRestoreFromDrive = async () => {
    if (!googleToken) {
      triggerToast("Silakan hubungkan akun Google Anda terlebih dahulu.", "err");
      return;
    }
    if (!confirm("Peringatan: Pemulihan ini akan mengganti seluruh draf data lokal di IndexedDB dengan dokumen cadangan dari Google Drive Anda. Lanjutkan?")) {
      return;
    }
    setIsGoogleLoading(true);
    try {
      const restoredData = await loadFromGoogleDrive(googleToken, "siModArO_Backup.json");
      if (Array.isArray(restoredData)) {
        for (const draf of restoredData) {
          await saveDrafPerangkat(draf);
        }
        await loadDrafs();
        if (restoredData.length > 0) {
          const first = await getDrafPerangkatById(restoredData[0].id);
          if (first) {
            setCurrentDraf(first);
            setSelectedDrafId(first.id);
          }
        }
        triggerToast("Workspace siModArO berhasil dipulihkan dari Google Drive!", "success");
      } else {
        triggerToast("Berkas backup di Google Drive Anda tidak berbentuk array cadangan siModArO yang valid.", "err");
      }
    } catch (err: any) {
      console.error(err);
      triggerToast(`Gagal memulihkan dokumen cadangan: ${err.message}`, "err");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleExportLocalBackup = async () => {
    try {
      const data = await getAllDrafPerangkat();
      const sData = JSON.stringify(data, null, 2);
      const blob = new Blob([sData], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", url);
      downloadAnchor.setAttribute("download", "siModArO_Backup_SMAN1Amonggedo.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      URL.revokeObjectURL(url);
      triggerToast("Cadangan berkas berhasil diunduh!", "success");
    } catch (err: any) {
      triggerToast("Gagal mengunduh cadangan lokal ke media penyimpanan.", "err");
    }
  };

  const handleImportLocalBackup = async (fileContent: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(fileContent);
      const draftsToLoad = Array.isArray(parsed) ? parsed : [parsed];
      
      if (draftsToLoad.length === 0 || !draftsToLoad[0].identitas) {
        triggerToast("Struktur JSON tidak dikenal atau bukan bentuk cadangan siModArO V.1.", "err");
        return false;
      }

      for (const draf of draftsToLoad) {
        await saveDrafPerangkat(draf);
      }
      
      await loadDrafs();
      if (draftsToLoad.length > 0) {
        const first = await getDrafPerangkatById(draftsToLoad[0].id);
        if (first) {
          setCurrentDraf(first);
          setSelectedDrafId(first.id);
        }
      }
      triggerToast("Penyelarasan cadangan manual berhasil diunggah!", "success");
      return true;
    } catch (err) {
      triggerToast("Gagal mengurai dokumen. Pastikan dokumen .json Anda terstruktur dengan benar.", "err");
      return false;
    }
  };


  const handleIdentitasChange = (field: keyof SchoolIdentity, val: string) => {
    updateDraft(prev => {
      const nextIdentitas = { ...prev.identitas, [field]: val };
      let nextElemen = prev.elemenCP;
      let nextTPs = prev.tujuanPembelajaran;

      if (field === 'mataPelajaran') {
        const data = MAPEL_CP_DATABASE[val];
        if (data) {
          nextElemen = data.elemen;
          const defaultMateris = nextIdentitas.fase === 'E' ? data.defaultMateri.FaseE : data.defaultMateri.FaseF;
          nextTPs = defaultMateris.map((m, idx) => ({
            id: "tp-" + idx + makeId(),
            elemenId: nextElemen[0]?.id || "el-1",
            tpText: m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
            lingkupMateri: m.topik,
            alokasiWaktu: m.jp,
            semester: m.semester || (idx % 2 === 0 ? 'Ganjil' : 'Genap'),
            tingkatSOLO: m.tingkatSOLO || (idx === 0 ? 'Unistructural' : idx === 1 ? 'Multistructural' : 'Relational'),
            atpText: m.atpText || m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
            iktpList: m.iktpList || []
          }));
        }
      } else if (field === 'fase') {
        const data = MAPEL_CP_DATABASE[nextIdentitas.mataPelajaran];
        if (data) {
          nextIdentitas.kelas = val === 'E' ? 'X' : 'XI';
          const defaultMateris = val === 'E' ? data.defaultMateri.FaseE : data.defaultMateri.FaseF;
          nextTPs = defaultMateris.map((m, idx) => ({
            id: "tp-" + idx + makeId(),
            elemenId: prev.elemenCP[0]?.id || "el-1",
            tpText: m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
            lingkupMateri: m.topik,
            alokasiWaktu: m.jp,
            semester: m.semester || (idx % 2 === 0 ? 'Ganjil' : 'Genap'),
            tingkatSOLO: m.tingkatSOLO || (idx === 0 ? 'Unistructural' : idx === 1 ? 'Multistructural' : 'Relational'),
            atpText: m.atpText || m.tpText || `Menganalisis konsep esensial ${m.topik} mencakup ${m.lingkup} secara terarah.`,
            iktpList: m.iktpList || []
          }));
        }
      }

      const nextProta = nextTPs.map(t => ({ id: "prot-" + makeId(), tpId: t.id, semester: t.semester, alokasiJP: t.alokasiWaktu }));
      return { ...prev, identitas: nextIdentitas, elemenCP: nextElemen, tujuanPembelajaran: nextTPs, protaList: nextProta };
    });
  };

  const handleCPElementChange = (idx: number, field: keyof CPElement, val: string) => {
    updateDraft(prev => {
      const next = [...prev.elemenCP];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, elemenCP: next };
    });
  };

  const handleAddTP = () => {
    const newTP: TPItem = {
      id: "tp-" + makeId(),
      elemenId: currentDraf?.elemenCP[0]?.id || "",
      tpText: "Mengidentifikasi kompetensi kualitatif baru secara analitis.",
      lingkupMateri: "Materi Baru",
      alokasiWaktu: 4,
      semester: 'Ganjil',
      tingkatSOLO: 'Unistructural'
    };
    updateDraft(prev => ({
      ...prev,
      tujuanPembelajaran: [...prev.tujuanPembelajaran, newTP],
      protaList: [...prev.protaList, { id: "prot-" + makeId(), tpId: newTP.id, semester: 'Ganjil', alokasiJP: 4 }]
    }));
    triggerToast("TP baru telah ditambahkan.", "success");
  };

  const handleUpdateTP = (tpId: string, field: keyof TPItem, val: any) => {
    updateDraft(prev => {
      const list = prev.tujuanPembelajaran.map(t => t.id === tpId ? { ...t, [field]: val } : t);
      const nextProta = prev.protaList.map(p => {
        const item = list.find(t => t.id === p.tpId);
        return item ? { ...p, semester: item.semester, alokasiJP: item.alokasiWaktu } : p;
      });
      return { ...prev, tujuanPembelajaran: list, protaList: nextProta };
    });
  };

  const handleDeleteTP = (tpId: string) => {
    updateDraft(prev => ({
      ...prev,
      tujuanPembelajaran: prev.tujuanPembelajaran.filter(t => t.id !== tpId),
      protaList: prev.protaList.filter(p => p.tpId !== tpId)
    }));
    triggerToast("TP berhasil dihapus.", "info");
  };

  const handleAIGenerateTP = async () => {
    if (!currentDraf) return;
    setIsGeneratingTP(true);
    triggerToast("Gemini meramu TP BSKAP...", "info");
    try {
      const list = await generateTPFromCP(
        currentDraf.identitas.mataPelajaran,
        currentDraf.identitas.fase,
        currentDraf.elemenCP.map(e => `${e.namaElemen}: ${e.deskripsiCP}`).join('\n'),
        tpArahInput
      );
      if (list && list.length > 0) {
        updateDraft(prev => {
          const mapped: TPItem[] = list.map((r, i) => ({
            id: "tp-ai-" + i + makeId(),
            elemenId: prev.elemenCP[0]?.id || "el-1",
            tpText: r.tpText || "",
            lingkupMateri: r.lingkupMateri || "Konsep AI",
            alokasiWaktu: Number(r.alokasiWaktu) || 4,
            semester: r.semester === "Ganjil" ? "Ganjil" : "Genap",
            tingkatSOLO: r.tingkatSOLO || "Relational",
            atpText: r.atpText || r.tpText || "",
            iktpList: r.iktpList || []
          }));
          return {
            ...prev,
            tujuanPembelajaran: mapped,
            protaList: mapped.map(t => ({ id: "prot-" + makeId(), tpId: t.id, semester: t.semester, alokasiJP: t.alokasiWaktu }))
          };
        });
        triggerToast("Penjanaan TP tuntas!", "success");
      }
    } catch (e: any) {
      triggerToast(e.message, "err");
    } finally {
      setIsGeneratingTP(false);
    }
  };

  const handleWeeksChange = (semester: 'ganjil' | 'genap', idx: number, field: 'mingguTotal' | 'mingguEfektif', val: number) => {
    updateDraft(prev => {
      const nextTime = { ...prev.alokasiWaktu };
      if (semester === 'ganjil') {
        const m = { ...nextTime.bulanGanjil[idx] };
        m[field] = val;
        if (m.mingguEfektif > m.mingguTotal) m.mingguEfektif = m.mingguTotal;
        nextTime.bulanGanjil[idx] = m;
      } else {
        const m = { ...nextTime.bulanGenap[idx] };
        m[field] = val;
        if (m.mingguEfektif > m.mingguTotal) m.mingguEfektif = m.mingguTotal;
        nextTime.bulanGenap[idx] = m;
      }
      return { ...prev, alokasiWaktu: nextTime };
    });
  };

  const handleJamChange = (val: number) => {
    updateDraft(prev => ({ ...prev, alokasiWaktu: { ...prev.alokasiWaktu, jamPerMinggu: val } }));
  };

  const handleUpdatePromes = (tpId: string, bulanIdx: number, mingguKe: number, checked: boolean) => {
    updateDraft(prev => {
      const filterPromes = prev.promesList.filter(p => p.tpId !== tpId);
      const currentItem = prev.promesList.find(p => p.tpId === tpId) || { tpId, mingguMap: [] };
      let map = currentItem.mingguMap.filter(m => !(m.bulanIdx === bulanIdx && m.mingguKe === mingguKe));
      if (checked) {
        map.push({ bulanIdx, mingguKe, terisi: true });
      }
      return { ...prev, promesList: [...filterPromes, { tpId, mingguMap: map }] };
    });
  };

  const handleBulkUpdatePromes = (newPromesList: PromesItem[]) => {
    updateDraft(prev => ({ ...prev, promesList: newPromesList }));
  };

  const handleAddKKTP = async (tpId: string) => {
    if (!currentDraf) return;
    const tp = currentDraf.tujuanPembelajaran.find(t => t.id === tpId);
    if (!tp) return;
    setIsGeneratingKKTP(tpId);
    try {
      const res = await generateKKTPForTP(currentDraf.identitas, tp);
      const newK: KKTPItem = {
        id: "kktp-" + makeId(),
        tpId,
        kriteria: res.kriteria || "Kriteria minimal target",
        indikatorSOLO: res.indikatorSOLO || "Mampu menghubungkan konsep fisis",
        intervalNilai: res.intervalNilai || { perluBimbingan: "0-64", cukup: "65-75", baik: "76-88", sangatBaik: "89-100" }
      };
      updateDraft(prev => ({ ...prev, kktpList: [...prev.kktpList.filter(k => k.tpId !== tpId), newK] }));
      triggerToast("KKTP berhasil dibuat.", "success");
    } catch (e: any) {
      triggerToast(e.message, "err");
    } finally {
      setIsGeneratingKKTP(null);
    }
  };

  const handleUpdateInterval = (id: string, stage: 'perluBimbingan' | 'cukup' | 'baik' | 'sangatBaik', val: string) => {
    updateDraft(prev => ({
      ...prev,
      kktpList: prev.kktpList.map(k => k.id === id ? { ...k, intervalNilai: { ...k.intervalNilai, [stage]: val } } : k)
    }));
  };

  const handleUpdateText = (id: string, field: 'kriteria' | 'indikatorSOLO', val: string) => {
    updateDraft(prev => ({
      ...prev,
      kktpList: prev.kktpList.map(k => k.id === id ? { ...k, [field]: val } : k)
    }));
  };

  const handleDeleteKKTP = (id: string) => {
    updateDraft(prev => ({ ...prev, kktpList: prev.kktpList.filter(k => k.id !== id) }));
  };

  const handleGenerateMA = async (tp: TPItem, customNotes: string, generationMode: 'TP' | 'LM' | 'PERT' = 'TP') => {
    if (!currentDraf) return;
    setIsGeneratingMA(tp.id);
    triggerToast("Gemini meramu Modul Ajar...", "info");
    try {
      const res = await generateModulAjarAI(
        currentDraf.identitas, 
        tp, 
        customNotes, 
        generationMode, 
        currentDraf.tujuanPembelajaran
      );
      const newM: ModulAjarContent = {
        id: "ma-" + makeId(),
        tpId: tp.id,
        topik: res.topik || tp.lingkupMateri,
        pertemuanKe: 1,
        alokasiJP: tp.alokasiWaktu,
        kompetensiAwal: res.kompetensiAwal || "",
        profilPancasila: res.profilPancasila || ["Kreativitas"],
        saranaPrasarana: res.saranaPrasarana || "",
        targetPesertaDidik: res.targetPesertaDidik || "Siswa",
        modelPembelajaran: res.modelPembelajaran || "Inkuiri",
        kegiatanPembuka: res.kegiatanPembuka || "",
        kegiatanIntiMemahami: res.kegiatanIntiMemahami || "",
        kegiatanIntiMengaplikasi: res.kegiatanIntiMengaplikasi || "",
        kegiatanIntiMerefleksi: res.kegiatanIntiMerefleksi || "",
        kegiatanPenutup: res.kegiatanPenutup || "",
        asesmenDiagnostik: res.asesmenDiagnostik || "",
        asesmenFormatif: res.asesmenFormatif || "",
        asesmenSumatif: res.asesmenSumatif || "",
        lkpd: res.lkpd || "",
        bahanBacaan: res.bahanBacaan || "",
        refleksiGuruDanSiswa: res.refleksiGuruDanSiswa || "",
        durasiPelajaran: res.durasiPelajaran || "",
        nilaiKarakter: res.nilaiKarakter || "",
        lintasDisiplinIlmu: res.lintasDisiplinIlmu || "",
        lingkunganPembelajaran: res.lingkunganPembelajaran || "",
        pemanfaatanDigital: res.pemanfaatanDigital || "",
        kemitraanPembelajaran: res.kemitraanPembelajaran || "",
        praktikPedagogisModel: res.praktikPedagogisModel || "",
        praktikPedagogisMetode: res.praktikPedagogisMetode || "",
        hotsQuestions: res.hotsQuestions || []
      };
      updateDraft(prev => ({ ...prev, modulAjarList: [...prev.modulAjarList.filter(m => m.tpId !== tp.id), newM] }));
      triggerToast("Modul Ajar Pembelajaran Mendalam siap!", "success");
    } catch (e: any) {
      triggerToast(e.message, "err");
    } finally {
      setIsGeneratingMA(null);
    }
  };

  const handleUploadPanduan = (doc: PanduanAkademik) => {
    updateDraft(prev => ({
      ...prev,
      documentPanduanList: [...(prev.documentPanduanList || []), doc]
    }));
  };

  const handleDeletePanduan = (id: string) => {
    updateDraft(prev => ({
      ...prev,
      documentPanduanList: (prev.documentPanduanList || []).filter(d => d.id !== id)
    }));
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    'Buku Kerja 1': true,
    'Buku Kerja 2': true,
    'Administrasi': true
  });
  const toggleSidebarMenu = (menu: string) => setOpenMenus(p => ({ ...p, [menu]: !p[menu] }));

  const [isSyncingSidebar, setIsSyncingSidebar] = useState<boolean>(false);

  const handleResetCalendarSidebar = () => {
    if (!currentDraf) {
      triggerToast("Tidak ada draf aktif untuk mereset kalender!", "err");
      return;
    }
    const defaultAW = DEFAULT_ALOKASI_WAKTU('Ganjil');
    updateDraft(prev => ({
      ...prev,
      alokasiWaktu: defaultAW
    }));
    triggerToast("Kalender sukses direset ke default Dinas Sultra 2026/2027!", "success");
  };

  const handleSyncCalendarSidebar = async () => {
    if (!currentDraf) {
      triggerToast("Tidak ada draf aktif untuk disinkronkan!", "err");
      return;
    }
    setIsSyncingSidebar(true);
    try {
      await saveCentralKaldik(currentDraf.alokasiWaktu);
      triggerToast("Kalender sukses disinkronkan ke server pusat!", "success");
    } catch (e) {
      console.error(e);
      triggerToast("Gagal melakukan sinkronisasi kalender!", "err");
    } finally {
      setIsSyncingSidebar(false);
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${activeTheme.bgClass}`}>
      
      {/* Sidebar */}
      <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 z-50 ${activeTheme.sidebarClass} ${isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
        <div className="p-4 flex items-center gap-3 border-b border-slate-700/50 h-[73px]">
          <div className="p-1.5 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex-shrink-0">
            <BookOpen className="w-5 h-5 animate-pulse" />
          </div>
          <div className="overflow-hidden">
            <h1 className="text-base font-bold tracking-tight whitespace-nowrap text-inherit">siModArO V.1</h1>
            <p className="text-[10px] opacity-75 font-mono whitespace-nowrap">Modul Ajar Praktis</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 scrollbar-thin scrollbar-thumb-slate-700">
          <nav className="space-y-1 px-2">
            <button
              onClick={() => setActiveStep(0)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeStep === 0 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveStep(11)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeStep === 11 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
            >
              <UserCircle className="w-4 h-4" />
              <span>Profil Sekolah & Guru</span>
            </button>

            {userRole === 'admin' ? (
              <div className="pt-4">
                <button
                  onClick={() => toggleSidebarMenu('Administrasi')}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider hover:text-slate-300"
                >
                  <span className="flex items-center gap-2">
                    <Folder className="w-4 h-4" />
                    Administrasi
                  </span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openMenus['Administrasi'] ? '' : '-rotate-90'}`} />
                </button>
                {openMenus['Administrasi'] && (
                  <div className="mt-1 ml-4 border-l pl-2 border-slate-700/50 space-y-1">
                    {[
                      { s: 10, label: "Monitor Profil Guru" },
                      { s: 4, label: "Analisis Kaldik" }
                    ].map(st => (
                      <button
                        key={st.s}
                        onClick={() => setActiveStep(st.s)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${activeStep === st.s ? 'bg-amber-500/10 text-amber-500' : 'text-slate-500 hover:bg-slate-800/30 hover:text-slate-300'}`}
                      >
                        {st.label}
                      </button>
                    ))}

                    {/* Copied Calendar Operations with Larger Layout */}
                    <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 pr-2">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono px-1">Aksi Kalender:</p>
                      
                      <button
                        onClick={handleResetCalendarSidebar}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 transition text-left cursor-pointer border border-amber-500/20"
                      >
                        <RefreshCw className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Reset Default</span>
                      </button>

                      <button
                        onClick={handleSyncCalendarSidebar}
                        disabled={isSyncingSidebar}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:opacity-50 transition text-left cursor-pointer shadow-sm"
                      >
                        <CloudLightning className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{isSyncingSidebar ? 'Menyinkronkan...' : 'Sinkronisasi'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : currentDraf ? (
              <>
                <div className="pt-2">
                  <button
                    onClick={() => toggleSidebarMenu('Buku Kerja 1')}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider hover:text-slate-300"
                  >
                    <span className="flex items-center gap-2">
                      <Folder className="w-4 h-4" />
                      Buku Kerja 1
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openMenus['Buku Kerja 1'] ? '' : '-rotate-90'}`} />
                  </button>
                  {openMenus['Buku Kerja 1'] && (
                    <div className="mt-1 flex flex-col items-start w-full">
                      {[
                        { s: 1, label: "1. Sampul" },
                        { s: 2, label: "2. CP Elemen" },
                        { s: 3, label: "3. Analisis CP (ATP)" },
                        { s: 4, label: "4. Alokasi Waktu" },
                        { s: 5, label: "5. Prota" },
                        { s: 6, label: "6. Promes" },
                        { s: 7, label: "7. KKTP" }
                      ].map(st => (
                        <button
                          key={st.s}
                          onClick={() => setActiveStep(st.s)}
                          className={`w-full text-left px-11 py-2 rounded-none border-l-2 text-sm transition-colors ${activeStep === st.s ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500' : 'border-transparent text-slate-500 hover:bg-slate-800/30 hover:text-slate-300'}`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => toggleSidebarMenu('Buku Kerja 2')}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider hover:text-slate-300"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Buku Kerja 2
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openMenus['Buku Kerja 2'] ? '' : '-rotate-90'}`} />
                  </button>
                  {openMenus['Buku Kerja 2'] && (
                    <div className="mt-1 flex flex-col items-start w-full">
                      <button
                        onClick={() => setActiveStep(8)}
                        className={`w-full text-left px-11 py-2 rounded-none border-l-2 text-sm transition-colors ${activeStep === 8 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500' : 'border-transparent text-slate-500 hover:bg-slate-800/30 hover:text-slate-300'}`}
                      >
                        8. Modul Ajar
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </nav>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative w-full">
        {/* Main Header Container */}
        <header className="sticky top-0 z-40 backdrop-blur-md bg-opacity-80 border-b p-4 flex items-center justify-between shadow-sm dark:bg-slate-950/80 dark:border-slate-800 bg-white/80 border-slate-200">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              <Menu className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
            {!isSidebarOpen && (
              <div className="flex items-center gap-2 md:hidden">
                <BookOpen className="w-5 h-5 text-emerald-500" />
                <h1 className="text-sm font-bold tracking-tight text-slate-800 dark:text-slate-100">siModArO V.1</h1>
              </div>
            )}
          </div>

        <div className="flex items-center gap-3 mt-2 sm:mt-0">
          {isAdminSession && (
            <div className="flex items-center bg-slate-800 dark:bg-slate-900 border border-slate-700 rounded-lg p-1">
              <button 
                onClick={async () => { 
                  setUserRole('guru'); 
                  if (!currentDraf) {
                    if (allDrafs.length > 0) {
                      const firstDraf = await getDrafPerangkatById(allDrafs[0].id);
                      if (firstDraf) {
                        setCurrentDraf(firstDraf);
                        setSelectedDrafId(firstDraf.id);
                        setActiveStep(1);
                      } else {
                        setActiveStep(0);
                      }
                    } else {
                      await handleCreateNewDraf("Kimia", "E");
                    }
                  } else {
                    setActiveStep(1);
                  }
                  triggerToast("Beralih ke Panel Guru SMAN 1 Amonggedo", "info"); 
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${userRole === 'guru' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Mode Guru
              </button>
              <button 
                onClick={async () => { 
                  setUserRole('admin'); 
                  if (!currentDraf) {
                    if (allDrafs.length > 0) {
                      const firstDraf = await getDrafPerangkatById(allDrafs[0].id);
                      if (firstDraf) {
                        setCurrentDraf(firstDraf);
                        setSelectedDrafId(firstDraf.id);
                      }
                    } else {
                      await handleCreateNewDraf("Kimia", "E");
                    }
                  }
                  setActiveStep(10); 
                  triggerToast("Beralih ke Panel Admin / Wakasek SMAN 1 Amonggedo", "info"); 
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${userRole === 'admin' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Mode Admin
              </button>
            </div>
          )}

          <div 
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-colors ${online ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/10 text-amber-500 border-amber-500/30'}`}
            style={{ color: '#020202', backgroundColor: '#0ce692' }}
          >
            {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {online ? "ONLINE" : "OFFLINE WORK"}
          </div>

          {/* Preset Theme Selector Dropdown */}
          <div className="flex items-center gap-1.5 no-print mr-1 bg-slate-800 border border-slate-700 rounded-xl p-1 px-2.5 shadow-lg">
            <Palette className="w-4 h-4 text-emerald-400 font-bold shrink-0" />
            <select
              value={themePresetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="bg-transparent text-xs font-sans font-bold border-none outline-none text-slate-100 cursor-pointer focus:ring-0 mr-1"
            >
              {THEME_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0E1528] text-white text-xs py-1">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {currentDraf && (
            <button onClick={() => { setActiveStep(0); triggerToast("Kembali ke List Draf", "info"); }} className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold hover:bg-slate-700 transition">
              Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Container */}
      <div className="flex-1 overflow-y-auto w-full">
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-6 pb-24">
        
        {/* Toast Notifier */}
        <AnimatePresence>
          {toast && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className={`fixed top-20 right-4 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border text-sm max-w-sm ${
                toast.type === 'success' ? 'bg-slate-900 border-emerald-500 text-emerald-400' :
                toast.type === 'err' ? 'bg-slate-900 border-rose-500 text-rose-400' : 'bg-slate-900 border-blue-500 text-blue-400'
              }`}
            >
              <Award className="w-5 h-5 flex-shrink-0 animate-bounce" />
              <div>
                <p className="font-semibold text-slate-200">siModArO V.1 (Aplikasi Modul Ajar Otomatis V.1)</p>
                <p className="text-xs text-slate-400 mt-0.5">{toast.text}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {activeStep === 0 ? (
          <Dashboard 
            online={online} 
            allDrafs={allDrafs} 
            darkMode={darkMode} 
            onCreateNew={handleCreateNewDraf} 
            onSelect={handleSelectDraf} 
            onDelete={handleDeleteDraf} 
            googleUser={googleUser}
            isGoogleLoading={isGoogleLoading}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onBackupToDrive={handleBackupToDrive}
            onRestoreFromDrive={handleRestoreFromDrive}
            onExportLocalBackup={handleExportLocalBackup}
            onImportLocalBackup={handleImportLocalBackup}
            geminiApiKey={geminiApiKey}
            onSaveGeminiApiKey={handleSaveGeminiApiKey}
            isAdminSession={isAdminSession}
            onAdminManualLogin={handleAdminManualLogin}
            onSignOutAdmin={handleSignOutAdmin}
          />
        ) : (
          <div className="space-y-6">

            {/* Intelligent shared template suggestion banner */}
            {sharedTemplateCandidate && (
              <div className="p-4 rounded-xl border border-amber-500/35 bg-amber-500/10 text-xs flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded bg-amber-500/15 text-amber-400 mt-0.5">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-amber-300">⚡ Data Rujukan SMAN 1 Amonggedo Terdeteksi!</h5>
                    <p className="text-slate-350 dark:text-slate-400 mt-0.5 max-w-3xl leading-relaxed text-justify">
                      Rekan sejawat Anda, <strong className="text-slate-200">{sharedTemplateCandidate.identitas.namaGuru}</strong>, telah melengkapi penyusunan administrasi ajar untuk <strong className="text-slate-200">{sharedTemplateCandidate.identitas.mataPelajaran} Kelas {sharedTemplateCandidate.identitas.kelas}</strong>.
                      Klik tombol untuk menyalin Kompetensi Dasar CP, Target TP/ATP, Kaldik, Prota, Promes, KKTP, dan Modul Ajar milik beliau secara instan! Anda hanya tinggal menyesuaikan nama dan profil draf Anda.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (confirm(`Apakah Anda yakin ingin menduplikasi draf milik ${sharedTemplateCandidate.identitas.namaGuru}? Ini akan menimpa data CP, TP, Kaldik, Prota, Promes, KKTP, dan Modul Ajar Anda agar tidak perlu lagi melakukan input ganda.`)) {
                      updateDraft(prev => ({
                        ...prev,
                        elemenCP: sharedTemplateCandidate.elemenCP || prev.elemenCP,
                        tujuanPembelajaran: sharedTemplateCandidate.tujuanPembelajaran || prev.tujuanPembelajaran,
                        alokasiWaktu: sharedTemplateCandidate.alokasiWaktu || prev.alokasiWaktu,
                        protaList: sharedTemplateCandidate.protaList || prev.protaList,
                        promesList: sharedTemplateCandidate.promesList || prev.promesList,
                        kktpList: sharedTemplateCandidate.kktpList || prev.kktpList,
                        modulAjarList: sharedTemplateCandidate.modulAjarList || prev.modulAjarList
                      }));
                      setSharedTemplateCandidate(null);
                      triggerToast("Sukses menyalin draf rujukan kooperatif!", "success");
                    }
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold tracking-tight whitespace-nowrap text-xs transition duration-150 shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Salin Draf Rujukan</span>
                </button>
              </div>
            )}
            


            {/* Document Render block */}
            {currentDraf && (
              <div className={`p-6 rounded-2xl border transition ${activeTheme.cardClass}`}>
                
                {/* Step 1 & 2: Sampul & Capaian Pembelajaran */}
                {(activeStep === 1 || activeStep === 2) && (
                  <IdentitasCP 
                    identitas={currentDraf.identitas} 
                    elemenCP={currentDraf.elemenCP} 
                    darkMode={darkMode} 
                    onIdentitasChange={handleIdentitasChange} 
                    onCPElementChange={handleCPElementChange} 
                    activeStep={activeStep} 
                  />
                )}

                {/* Step 3: Analisis CP (TP/ATP) */}
                {activeStep === 3 && (
                  <AnalisisCP 
                    identitas={currentDraf.identitas} 
                    elemenCP={currentDraf.elemenCP} 
                    tujuanPembelajaran={currentDraf.tujuanPembelajaran} 
                    tpArahInput={tpArahInput} 
                    setTpArahInput={setTpArahInput} 
                    isGeneratingTP={isGeneratingTP} 
                    online={online} 
                    onGenerateTP={handleAIGenerateTP} 
                    onAddTP={handleAddTP} 
                    onUpdateTP={handleUpdateTP} 
                    onDeleteTP={handleDeleteTP} 
                  />
                )}

                {/* Step 4: Alokasi Waktu */}
                {activeStep === 4 && (
                  <AlokasiWaktu 
                    identitas={currentDraf.identitas} 
                    alokasiWaktu={currentDraf.alokasiWaktu} 
                    tujuanPembelajaran={currentDraf.tujuanPembelajaran}
                    darkMode={darkMode} 
                    userRole={userRole}
                    onWeeksChange={handleWeeksChange} 
                    onJamChange={handleJamChange} 
                    onUpdateTP={handleUpdateTP}
                    onUpdateAlokasiWaktu={(nextAW) => updateDraft(prev => ({ ...prev, alokasiWaktu: nextAW }))}
                    onIdentitasChange={handleIdentitasChange}
                  />
                )}

                {/* Step 5 & 6: Prota & Promes */}
                {(activeStep === 5 || activeStep === 6) && (
                  <ProtaPromes 
                    identitas={currentDraf.identitas} 
                    tujuanPembelajaran={currentDraf.tujuanPembelajaran} 
                    alokasiWaktu={currentDraf.alokasiWaktu} 
                    protaList={currentDraf.protaList} 
                    promesList={currentDraf.promesList} 
                    activeStep={activeStep} 
                    onUpdatePromes={handleUpdatePromes} 
                    onBulkUpdatePromes={handleBulkUpdatePromes}
                    onUpdateTP={handleUpdateTP}
                    onIdentitasChange={handleIdentitasChange}
                  />
                )}

                {/* Step 7: KKTP (Kriteria SOLO) */}
                {activeStep === 7 && (
                  <KKTP 
                    identitas={currentDraf.identitas} 
                    tujuanPembelajaran={currentDraf.tujuanPembelajaran} 
                    kktpList={currentDraf.kktpList} 
                    onAddKKTP={handleAddKKTP} 
                    onUpdateInterval={handleUpdateInterval} 
                    onUpdateText={handleUpdateText} 
                    onDeleteKKTP={handleDeleteKKTP} 
                    onIdentitasChange={handleIdentitasChange}
                  />
                )}

                {/* Step 8: Modul Ajar (Deep Learning) */}
                {activeStep === 8 && (
                  <ModulAjar 
                    identitas={currentDraf.identitas} 
                    tujuanPembelajaran={currentDraf.tujuanPembelajaran} 
                    modulAjarList={currentDraf.modulAjarList} 
                    online={online} 
                    onGenerateMA={handleGenerateMA} 
                    isGeneratingMA={isGeneratingMA} 
                    onIdentitasChange={handleIdentitasChange}
                  />
                )}

                {/* Step 11: Profil Guru */}
                {activeStep === 11 && (
                  <ProfilGuru 
                    identitas={currentDraf?.identitas}
                    onIdentitasChange={currentDraf ? handleIdentitasChange : undefined}
                    darkMode={darkMode}
                    onCreateNew={handleCreateNewDraf}
                  />
                )}

                {/* Step 10: Admin Dashboard Portal (Only for Admin) */}
                {activeStep === 10 && (
                  <AdminDashboard 
                    darkMode={darkMode}
                    activeDraft={currentDraf}
                    onUpdateAlokasiWaktu={(nextAW) => updateDraft(prev => ({
                      ...prev,
                      alokasiWaktu: {
                        ...nextAW,
                        jamPerMinggu: prev.alokasiWaktu.jamPerMinggu
                      }
                    }))}
                    triggerToast={triggerToast}
                  />
                )}

              </div>
            )}
          </div>
        )}
      </main>
      </div>
      </div>
    </div>
  );
}
