import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, Clock, FileText, Cloud, Database, Download, UploadCloud, RefreshCw, Lock, Key, Check, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { LIST_MAPEL_UMUM } from '../databaseCP';
import { DrafPerangkat } from '../types';

interface DashboardProps {
  online: boolean;
  allDrafs: DrafPerangkat[];
  darkMode: boolean;
  onCreateNew: (mapel: string, fase: 'E' | 'F', kelas?: 'X' | 'XI' | 'XII', tahunPelajaran?: string) => void;
  onSelect: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  
  // Google Drive & Backup Integration Props
  googleUser: any;
  isGoogleLoading: boolean;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onBackupToDrive: () => Promise<void>;
  onRestoreFromDrive: () => Promise<void>;
  onExportLocalBackup: () => void;
  onImportLocalBackup: (fileContent: string) => Promise<boolean>;

  // Personal Gemini API Key Props
  geminiApiKey: string;
  onSaveGeminiApiKey: (key: string) => void;

  // New Admin specific props
  isAdminSession: boolean;
  onAdminManualLogin: (user: string, pass: string) => boolean;
  onSignOutAdmin: () => void;
}

export default function Dashboard({
  online,
  allDrafs,
  darkMode,
  onCreateNew,
  onSelect,
  onDelete,
  googleUser,
  isGoogleLoading,
  onGoogleSignIn,
  onGoogleSignOut,
  onBackupToDrive,
  onRestoreFromDrive,
  onExportLocalBackup,
  onImportLocalBackup,
  geminiApiKey,
  onSaveGeminiApiKey,
  isAdminSession,
  onAdminManualLogin,
  onSignOutAdmin
}: DashboardProps) {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [localLoading, setLocalLoading] = useState<boolean>(false);
  const [tempKey, setTempKey] = useState<string>(geminiApiKey);
  const [showKey, setShowKey] = useState<boolean>(false);

  // States for new draft phase and class setup cascading rules
  const [newFase, setNewFase] = useState<'E' | 'F'>('E');
  const [newKelas, setNewKelas] = useState<'X' | 'XI' | 'XII'>('X');
  const [newTahunPelajaran, setNewTahunPelajaran] = useState<string>('2026/2027');

  const handleFaseChange = (f: 'E' | 'F') => {
    setNewFase(f);
    if (f === 'E') {
      setNewKelas('X');
    } else {
      setNewKelas('XI');
    }
  };

  const handleKelasChange = (k: 'X' | 'XI' | 'XII') => {
    setNewKelas(k);
    if (k === 'X') {
      setNewFase('E');
    } else {
      setNewFase('F');
    }
  };

  // Sync tempKey when original prop geminiApiKey updates
  React.useEffect(() => {
    setTempKey(geminiApiKey);
  }, [geminiApiKey]);

  const handleSaveKey = () => {
    onSaveGeminiApiKey(tempKey.trim());
  };

  const handleDeleteKey = () => {
    if (confirm("Apakah Anda yakin ingin menghapus Kunci API Gemini yang tersimpan secara lokal?")) {
      onSaveGeminiApiKey("");
      setTempKey("");
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mapel = (document.getElementById('new-mapel-select') as HTMLSelectElement).value;
    onCreateNew(mapel, newFase, newKelas, newTahunPelajaran);
  };

  // Drag & Drop Area Event Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      await processBackupFile(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await processBackupFile(file);
    }
  };

  const processBackupFile = async (file: File) => {
    if (file.type !== "application/json" && !file.name.endsWith(".json")) {
      alert("Format berkas harus berupa dokumen JSON (.json) yang dikeluarkan oleh siModArO!");
      return;
    }

    setLocalLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const success = await onImportLocalBackup(text);
        if (success) {
          // File input recovery reset
          const input = document.getElementById('local-backup-upload-input') as HTMLInputElement;
          if (input) input.value = '';
        }
      } catch (err) {
        alert("Gagal membaca atau mengurai dokumen pencadangan.");
      } finally {
        setLocalLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 animate-fadeIn text-justify">
      
      {/* Informative Banner */}
      <div id="banner-si-modaro" className={`p-6 rounded-2xl border transition-colors ${darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
        <div className="max-w-3xl">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-3 py-1 rounded-full font-mono font-semibold">
            SISTEM INTEGRASI PEMBELAJARAN SMAN 1 AMONGGEDO
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight mt-3 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
            siModArO V.1 (Sistem Aplikasi Modul Ajar Otomatis Versi 1)
          </h2>
          <p className="text-xs text-slate-400 mt-2 font-medium italic">
            "Dokumen Lengkap, Setahun Tuntas"
          </p>
        </div>
      </div>

      {/* TAHAP AWAL: INTEGRASI AUTH & KUNCI API GEMINI */}
      <div id="tahap-awal-integrasi-panel" className={`p-6 rounded-2xl border transition-all ${
        darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
      } shadow-md`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono uppercase tracking-wide">
              <Key className="w-5 h-5 text-emerald-400" />
              TAHAP AWAL: AUTENTIKASI GURU & KONEKSI MESIN AI
            </h3>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {!googleUser ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-505 border border-amber-500/20 uppercase">
                <AlertTriangle className="w-3 h-3" /> G-Drive Off
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-450 border border-emerald-500/20 uppercase">
                <Check className="w-3 h-3" /> G-Drive On
              </span>
            )}

            {!geminiApiKey ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-505 border border-amber-500/20 uppercase">
                <AlertTriangle className="w-3 h-3" /> API Key Kosong
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-450 border border-emerald-500/20 uppercase">
                <Check className="w-3 h-3" /> API Key Tersimpan
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 pt-6 border-t border-dashed dark:border-slate-800">
          
          {/* Sub-panel 1: Google Account Binding */}
          <div className="p-4 rounded-xl bg-slate-950/20 border border-slate-800/60 flex flex-col justify-between">
            <div>
              <h4 
                className="text-xs font-bold text-slate-355 dark:text-slate-300 font-mono flex items-center gap-2"
                style={{ fontSize: '16px' }}
              >
                <span className="bg-sky-500/10 text-sky-400 text-[10px] px-1.5 py-0.5 rounded border border-sky-500/20">TAHAP 1</span>
                KONEKSI AKUN GOOGLE GURU
              </h4>
            </div>

            <div className="mt-4">
              {isGoogleLoading ? (
                <div className="flex items-center gap-2 text-xs text-slate-450 py-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
                  <span>Sedang memproses autentikasi...</span>
                </div>
              ) : !googleUser ? (
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-550 text-white font-bold text-xs transition shadow-md focus:outline-none"
                >
                  <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V14.4h6.887c-.274 1.57-1.797 4.613-6.887 4.613-4.414 0-8.01-3.656-8.01-8.156s3.596-8.156 8.01-8.156c2.515 0 4.2.103 5.171 1.028l3.257-3.137C18.571 1.57 15.657.9 12.24.9 6.072.9 1.1 5.86 1.1 12s4.972 11.1 11.14 11.1c6.429 0 10.714-4.513 10.714-10.9 0-.737-.086-1.3-.186-1.914H12.24z"></path>
                  </svg>
                  <span>Hubungkan Akun Google Guru</span>
                </button>
              ) : (
                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs uppercase">
                      {googleUser.displayName?.charAt(0) || "G"}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-355 dark:text-slate-200">{googleUser.displayName}</p>
                      <p className="text-[10px] text-slate-450 dark:text-slate-400">{googleUser.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onGoogleSignOut}
                    className="text-[10px] text-rose-455 hover:underline font-bold"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sub-panel 2: Personal Gemini API Key Config */}
          <div className="p-4 rounded-xl bg-slate-950/20 border border-slate-800/60 flex flex-col justify-between">
            <div className="space-y-1">
              <h4 
                className="text-xs font-bold text-slate-355 dark:text-slate-300 font-mono flex items-center gap-2"
                style={{ fontSize: '14px' }}
              >
                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded border border-emerald-500/20">TAHAP 2</span>
                KUNCI API GEMINI GRATIS (INDIVIDU)
              </h4>
            </div>

            <div className="mt-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showKey ? "text" : "password"}
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    placeholder="Masukkan Kunci API (AIzaSy...)"
                    className="w-full p-2.5 pr-9 rounded-lg bg-slate-900 border border-slate-850 text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-350"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSaveKey}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs transition"
                  style={{ backgroundColor: '#30cc4b' }}
                >
                  Simpan Kunci
                </button>
              </div>
              <div className="flex justify-between items-center mt-2.5 pt-1.5">
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-[10px] text-emerald-450 hover:underline inline-flex items-center gap-0.5"
                  style={{ height: '18px', fontSize: '12px' }}
                >
                  Dapatkan Kunci API gratis &rarr;
                </a>
                {geminiApiKey && (
                  <button
                    onClick={handleDeleteKey}
                    className="text-[10px] text-rose-400 hover:underline"
                  >
                    Hapus Kunci
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Sub-panel 3: Admin / Wakasek Portal Credentials */}
          <div className="p-4 rounded-xl bg-slate-950/20 border border-slate-800/60 flex flex-col justify-between">
            <div className="space-y-1">
              <h4 
                className="text-xs font-bold text-slate-355 dark:text-slate-300 font-mono flex items-center gap-2"
                style={{ fontSize: '16px' }}
              >
                <span className="bg-amber-500/10 text-amber-500 text-[10px] px-1.5 py-0.5 rounded border border-amber-500/20">ADMIN</span>
                LOGIN ADMIN
              </h4>
            </div>

            <div className="mt-4">
              {isAdminSession ? (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 font-mono">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                    </span>
                    Sesi Admin Aktif
                  </div>
                  <button
                    type="button"
                    onClick={onSignOutAdmin}
                    className="w-full mt-2 py-2 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white border border-rose-500/20 hover:border-transparent rounded-lg text-xs font-bold font-mono transition cursor-pointer"
                  >
                    Keluar Sesi Admin
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const username = (e.currentTarget.elements.namedItem('adminUser') as HTMLInputElement).value;
                  const password = (e.currentTarget.elements.namedItem('adminPass') as HTMLInputElement).value;
                  onAdminManualLogin(username, password);
                }} className="space-y-2">
                  <div className="grid grid-cols-1 gap-2">
                    <input
                      name="adminUser"
                      type="text"
                      placeholder="User Admin (admin)"
                      required
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 hover:border-slate-705 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                    <input
                      name="adminPass"
                      type="password"
                      placeholder="Sandi Admin"
                      required
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 hover:border-slate-705 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-amber-500 hover:bg-amber-450 text-slate-950 rounded-lg font-bold text-xs font-mono transition cursor-pointer"
                  >
                    Masuk Mode Admin
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Existing Drafts Workspace */}
        <div id="workspace-perangkat-panel" className="col-span-1 md:col-span-3 space-y-4">
          <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono">
            <FileText className="w-5 h-5 text-teal-400" />
            WORKSPACE PERANGKAT SMAN 1 AMONGGEDO
          </h3>
          
          {allDrafs.length === 0 ? (
            <div className={`p-12 text-center rounded-2xl border border-dashed ${darkMode ? 'border-slate-800' : 'border-slate-300'}`}>
              <Clock className="w-8 h-8 mx-auto text-slate-500 mb-2" />
              <p className="text-xs text-slate-400">Belum ada draf perangkat yang tersimpan di IndexedDB browser Anda.</p>
              <p className="text-[10px] text-slate-550 mt-1 uppercase font-semibold">Buka menu Profil Sekolah & Guru untuk merancang perangkat baru.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {allDrafs.map(draf => (
                <div 
                  key={draf.id}
                  onClick={() => onSelect(draf.id)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition transform hover:-translate-y-0.5 hover:shadow-lg flex flex-col justify-between h-36 ${
                    darkMode ? 'bg-slate-900/50 border-slate-800 hover:bg-slate-900/80 hover:border-slate-700' : 'bg-white border-slate-200 hover:bg-slate-100/50'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-bold font-mono bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded border border-teal-500/20 uppercase">
                        FASE {draf.identitas.fase}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{draf.tanggalDibuat}</span>
                    </div>
                    
                    <h4 className="text-sm font-extrabold text-slate-250 dark:text-slate-200 mt-2.5 truncate">
                      {draf.identitas.mataPelajaran} - Kelas {draf.identitas.kelas}
                    </h4>
                    <p className="text-xs text-slate-450 dark:text-slate-400 font-mono mt-0.5 truncate">
                      TP: {draf.tujuanPembelajaran.length} butir &bull; MA: {draf.modulAjarList.length} draf
                    </p>
                  </div>

                  <div className="flex justify-between items-center mt-2 border-t pt-2 dark:border-slate-800">
                    <span className="text-[10px] font-semibold font-mono text-emerald-400 truncate">
                      {draf.identitas.tahunPelajaran}
                    </span>
                    <button 
                      onClick={(e) => onDelete(draf.id, e)}
                      className="p-1 rounded bg-slate-850 dark:bg-slate-900 text-slate-500 hover:text-rose-400 transition"
                      title="Hapus permanen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cloud & Local Synchronization Engine */}
      <div id="cloud-sync-container-panel" className={`p-6 rounded-2xl border transition-colors ${darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
        <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono uppercase tracking-wider">
          <Cloud className="w-5 h-5 text-sky-400" />
          MANAJEMEN PENCADANGAN & SINKRONISASI DATA (siModArO V.1)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
          
          {/* Option 1: Google Drive Integration */}
          <div id="opsi-cloud-gdrive" className="space-y-4 border-r pr-0 md:pr-8 border-slate-800">
            <h4 className="text-sm font-bold text-slate-300 flex items-center gap-1.5 font-mono">
              <span className="bg-sky-500/10 text-sky-400 text-[10px] px-2 py-0.5 rounded border border-sky-500/20">OPSI 1</span>
              INTEGRASI GOOGLE DRIVE CLOUD
            </h4>

            {isGoogleLoading ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 py-3">
                <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
                <span>Menghubungkan layanan cloud...</span>
              </div>
            ) : !googleUser ? (
              <div className="py-2">
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  className="flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-755 border border-slate-700 text-slate-100 font-bold text-xs transition shadow-md focus:outline-none"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.274 1.57-1.797 4.613-6.887 4.613-4.414 0-8.01-3.656-8.01-8.156s3.596-8.156 8.01-8.156c2.515 0 4.2.103 5.171 1.028l3.257-3.137C18.571 1.57 15.657.9 12.24.9 6.072.9 1.1 5.86 1.1 12s4.972 11.1 11.14 11.1c6.429 0 10.714-4.513 10.714-10.9 0-.737-.086-1.3-.186-1.914H12.24z"></path>
                  </svg>
                  <span>Hubungkan dengan Google Drive</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                      {googleUser.displayName?.charAt(0) || "U"}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-200">{googleUser.displayName}</p>
                      <p className="text-[10px] text-slate-400">{googleUser.email}</p>
                    </div>
                  </div>
                  <span className="bg-emerald-500/15 text-emerald-400 text-[9px] px-2 py-0.5 rounded-full font-mono border border-emerald-500/20">
                    Aktif
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={onBackupToDrive}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Backup ke G-Drive
                  </button>
                  <button
                    onClick={onRestoreFromDrive}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] transition"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    Restore dari G-Drive
                  </button>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={onGoogleSignOut}
                    className="text-[10px] text-rose-400 hover:underline font-semibold"
                  >
                    Putuskan Koneksi Google
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Option 2: Local File Backup & Import */}
          <div id="opsi-offline-file" className="space-y-4">
            <h4 className="text-sm font-bold text-slate-300 flex items-center gap-1.5 font-mono">
              <span className="bg-amber-500/10 text-amber-400 text-[10px] px-2 py-0.5 rounded border border-amber-500/20">OPSI 2</span>
              BERKAS CADANGAN MANUAL MANDIRI (.JSON)
            </h4>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onExportLocalBackup}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition"
              >
                <Database className="w-4 h-4 text-amber-500" />
                Unduh Cadangan (.json)
              </button>

              <label 
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition"
              >
                <UploadCloud className="w-4 h-4 text-emerald-450" />
                <span>Pilih Berkas Manual</span>
                <input 
                  type="file" 
                  id="local-backup-upload-input"
                  accept=".json" 
                  onChange={handleFileSelect} 
                  className="hidden" 
                />
              </label>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`p-6 border-2 border-dashed rounded-xl transition flex flex-col items-center justify-center text-center ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-500/5'
                  : darkMode ? 'border-slate-850 hover:border-slate-700 bg-slate-900/15' : 'border-slate-300 hover:border-slate-400 bg-slate-50'
              }`}
            >
              <UploadCloud className={`w-8 h-8 mb-2 ${isDragging ? 'text-emerald-450 animate-bounce' : 'text-slate-500'}`} />
              <p className="text-xs font-bold text-slate-300">
                {isDragging ? "Lepaskan berkas di sini..." : "Seret dan Tempel Berkas Cadangan (.json) ke Sini"}
              </p>
              {localLoading && (
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 mt-2 font-mono">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Sedang memuat & menyinkronkan data...</span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
