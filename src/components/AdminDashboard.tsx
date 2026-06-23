import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  Calendar, 
  Download, 
  Trash2, 
  RefreshCw, 
  Search, 
  Sparkles, 
  BookOpen, 
  CloudLightning, 
  CheckCircle, 
  Info,
  Server,
  Lock
} from 'lucide-react';
import { DrafPerangkat, AlokasiWaktuPendidikan } from '../types';
import { 
  getAllTeacherSessions, 
  getAllCloudDrafts, 
  deleteCloudDraft, 
  saveCentralKaldik, 
  calculateDraftProgress,
  loadCentralKaldik
} from '../utils/cloudSync';

interface AdminDashboardProps {
  darkMode: boolean;
  activeDraft: DrafPerangkat | null;
  onUpdateAlokasiWaktu: (val: AlokasiWaktuPendidikan) => void;
  triggerToast: (text: string, type: 'success' | 'err' | 'info') => void;
}

export default function AdminDashboard({
  darkMode,
  activeDraft,
  onUpdateAlokasiWaktu,
  triggerToast
}: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'sessions' | 'database' | 'kaldik'>('sessions');
  const [sessions, setSessions] = useState<any[]>([]);
  const [cloudDrafts, setCloudDrafts] = useState<DrafPerangkat[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Kaldik States (Decoupled from jamPerMinggu which is teacher's sole right)
  const [bulanGanjil, setBulanGanjil] = useState<any[]>([
    { namaBulan: "Juli", mingguTotal: 4, mingguEfektif: 2 },
    { namaBulan: "Agustus", mingguTotal: 4, mingguEfektif: 4 },
    { namaBulan: "September", mingguTotal: 4, mingguEfektif: 4 },
    { namaBulan: "Oktober", mingguTotal: 5, mingguEfektif: 5 },
    { namaBulan: "November", mingguTotal: 4, mingguEfektif: 4 },
    { namaBulan: "Desember", mingguTotal: 4, mingguEfektif: 1 }
  ]);
  const [bulanGenap, setBulanGenap] = useState<any[]>([
    { namaBulan: "Januari", mingguTotal: 4, mingguEfektif: 4 },
    { namaBulan: "Februari", mingguTotal: 4, mingguEfektif: 3 },
    { namaBulan: "Maret", mingguTotal: 4, mingguEfektif: 2 },
    { namaBulan: "April", mingguTotal: 5, mingguEfektif: 4 },
    { namaBulan: "Mei", mingguTotal: 4, mingguEfektif: 4 },
    { namaBulan: "Juni", mingguTotal: 4, mingguEfektif: 0 }
  ]);

  const defaultKegiatanGanjil = [
    { id: "act-ganjil-1", bulan: "Juli", kegiatan: "PPDB, Pengenalan Lingkungan Sekolah (MPLS) & Hari Pertama Sekolah", minggu: 2 },
    { id: "act-ganjil-2", bulan: "Agustus", kegiatan: "Upacara Peringatan HUT RI & Maulid Nabi SAW", minggu: 1 },
    { id: "act-ganjil-3", bulan: "Desember", kegiatan: "Penilaian Sumatif Akhir Semester Gasal", minggu: 1 },
    { id: "act-ganjil-4", bulan: "Desember", kegiatan: "Penerimaan Buku Rapor (PBR) & Pengolahan Nilai", minggu: 1 },
    { id: "act-ganjil-5", bulan: "Desember", kegiatan: "Libur Akhir Semester Gasal", minggu: 1 }
  ];

  const defaultKegiatanGenap = [
    { id: "act-genap-1", bulan: "Februari", kegiatan: "Ujian Kompetensi Keahlian (UKK) / Asesmen", minggu: 1 },
    { id: "act-genap-2", bulan: "Maret", kegiatan: "Libur Awal Ramadan & Idul Fitri 1448 H", minggu: 2 },
    { id: "act-genap-3", bulan: "April", kegiatan: "Perkiraan TKA / Asesmen Akhir", minggu: 1 },
    { id: "act-genap-4", bulan: "Juni", kegiatan: "Penilaian Sumatif Akhir Tahun", minggu: 1 },
    { id: "act-genap-5", bulan: "Juni", kegiatan: "Persiapan Penerimaan Buku Rapor (PBR) Murid", minggu: 1 },
    { id: "act-genap-6", bulan: "Juni", kegiatan: "Libur Akhir Semester Genap/Akhir Tahun", minggu: 2 }
  ];

  const [kegiatanGanjil, setKegiatanGanjil] = useState<any[]>(defaultKegiatanGanjil);
  const [kegiatanGenap, setKegiatanGenap] = useState<any[]>(defaultKegiatanGenap);

  // States for adding activities centrally in admin panel
  const [addSemester, setAddSemester] = useState<'ganjil' | 'genap'>('ganjil');
  const [addMonth, setAddMonth] = useState<string>('Juli');
  const [addActivityText, setAddActivityText] = useState<string>('');
  const [addActivityWeeks, setAddActivityWeeks] = useState<number>(1);

  const loadData = async () => {
    setLoading(true);
    try {
      const getSess = await getAllTeacherSessions();
      setSessions(getSess);

      const getDrafs = await getAllCloudDrafts();
      setCloudDrafts(getDrafs);
    } catch (err) {
      console.error(err);
      triggerToast('Gagal terhubung ke database cloud.', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Realtime load school calendar settings from Centralized Database
    loadCentralKaldik().then((cent) => {
      if (cent) {
        if (cent.bulanGanjil) setBulanGanjil(cent.bulanGanjil);
        if (cent.bulanGenap) setBulanGenap(cent.bulanGenap);
        if (cent.kegiatanGanjil) setKegiatanGanjil(cent.kegiatanGanjil);
        if (cent.kegiatanGenap) setKegiatanGenap(cent.kegiatanGenap);
      } else if (activeDraft?.alokasiWaktu) {
        if (activeDraft.alokasiWaktu.bulanGanjil) setBulanGanjil(activeDraft.alokasiWaktu.bulanGanjil);
        if (activeDraft.alokasiWaktu.bulanGenap) setBulanGenap(activeDraft.alokasiWaktu.bulanGenap);
        if (activeDraft.alokasiWaktu.kegiatanGanjil) setKegiatanGanjil(activeDraft.alokasiWaktu.kegiatanGanjil);
        if (activeDraft.alokasiWaktu.kegiatanGenap) setKegiatanGenap(activeDraft.alokasiWaktu.kegiatanGenap);
      }
    });
  }, []); // Run on load so that the admin is initialized correctly without disrupting input flows

  const handleKaldikWeekChange = (semester: 'ganjil' | 'genap', idx: number, field: 'mingguTotal' | 'mingguEfektif', val: number) => {
    if (semester === 'ganjil') {
      const updated = [...bulanGanjil];
      updated[idx][field] = val;
      setBulanGanjil(updated);
    } else {
      const updated = [...bulanGenap];
      updated[idx][field] = val;
      setBulanGenap(updated);
    }
  };

  const handleAddCentralActivity = () => {
    if (!addActivityText.trim()) {
      triggerToast('Uraian kegiatan tidak boleh kosong.', 'info');
      return;
    }
    const newAct = {
      id: `act-central-${Math.random().toString(36).substring(2, 9)}`,
      bulan: addMonth,
      kegiatan: addActivityText,
      minggu: addActivityWeeks
    };

    if (addSemester === 'ganjil') {
      setKegiatanGanjil(prev => [...prev, newAct]);
    } else {
      setKegiatanGenap(prev => [...prev, newAct]);
    }
    setAddActivityText('');
    triggerToast('Sukses menambahkan kegiatan sekolah.', 'success');
  };

  const handleDeleteCentralActivity = (sem: 'ganjil' | 'genap', id: string) => {
    if (sem === 'ganjil') {
      setKegiatanGanjil(prev => prev.filter(k => k.id !== id));
    } else {
      setKegiatanGenap(prev => prev.filter(k => k.id !== id));
    }
    triggerToast('Kegiatan sekolah terhapus.', 'info');
  };

  const handleSaveKaldik = async () => {
    setLoading(true);
    try {
      // Create educational calendar calibration draft
      const kaldikPayload: AlokasiWaktuPendidikan = {
        jamPerMinggu: activeDraft?.alokasiWaktu?.jamPerMinggu || 3, // Preserve whatever teacher has local
        bulanGanjil,
        bulanGenap,
        kegiatanGanjil,
        kegiatanGenap,
        jamCadanganGanjil: activeDraft?.alokasiWaktu?.jamCadanganGanjil || 0,
        jamCadanganGenap: activeDraft?.alokasiWaktu?.jamCadanganGenap || 0
      };

      await saveCentralKaldik(kaldikPayload);
      onUpdateAlokasiWaktu(kaldikPayload);
      triggerToast('Kalender Pendidikan SMAN 1 Amonggedo Berhasil Disinkronkan!', 'success');
    } catch (err) {
      triggerToast('Gagal menyebarkan Kalender Pendidikan.', 'err');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDraft = (drf: DrafPerangkat) => {
    try {
      const jsonStr = JSON.stringify(drf, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `DraftDatabase_siModArO_${drf.identitas.mataPelajaran}_Kelas_${drf.identitas.kelas}_${drf.identitas.namaGuru.replace(/\s+/g, '_')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerToast('Dokumen JSON berhasil terunduh!', 'success');
    } catch (err) {
      triggerToast('Gagal mengunduh dokumen.', 'err');
    }
  };

  const handleDeleteCloudRecord = async (id: string) => {
    if (confirm('Hapus draf database cloud ini secara permanen? Catatan: Tindakan ini hanya menghapus salinan di server admin, file lokal guru tidak terpengaruh.')) {
      setLoading(true);
      try {
        await deleteCloudDraft(id);
        triggerToast('Dokumen cloud berhasil dihapus!', 'info');
        loadData();
      } catch (err) {
        triggerToast('Gagal menghapus dokumen cloud.', 'err');
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredDrafts = cloudDrafts.filter(d => {
    const query = searchQuery.toLowerCase();
    return (
      d.identitas.mataPelajaran.toLowerCase().includes(query) ||
      d.identitas.namaGuru.toLowerCase().includes(query) ||
      d.identitas.kelas.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-600/10 via-amber-500/5 to-slate-900 border border-amber-500/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wide">
              ADMIN CONTROL CENTER
            </span>
            <h2 className="text-xl font-extrabold tracking-tight text-amber-400 font-sans">
              DASHBOARD PENJAMINAN MUTU AKADEMIK SMAN 1 AMONGGEDO
            </h2>
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="px-4 py-2 bg-slate-800 text-slate-200 border border-slate-700 rounded-xl hover:bg-slate-750 text-xs font-bold font-mono transition flex items-center gap-1.5 self-start md:self-center"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            REFRESH DATABASE
          </button>
        </div>
      </div>

      {/* Admin Subtabs Selector */}
      <div className="flex border-b border-slate-800 pb-px gap-1">
        <button
          onClick={() => setActiveSubTab('sessions')}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition flex items-center gap-2 ${
            activeSubTab === 'sessions' 
              ? 'border-amber-500 text-amber-405 bg-amber-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Statistik Progres Guru ({sessions.length})
        </button>
        <button
          onClick={() => setActiveSubTab('database')}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition flex items-center gap-2 ${
            activeSubTab === 'database' 
              ? 'border-amber-500 text-amber-405 bg-amber-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          Arsip JSON & Database Shared ({cloudDrafts.length})
        </button>
      </div>

      {/* SUBTAB 1: LIVE SESSIONS LEADERS */}
      {activeSubTab === 'sessions' && (
        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} space-y-4`}>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-300">
              LOG AKTIVITAS & MONITOR PROGRES GURU REAL-TIME
            </h3>
            <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full font-mono">
              REAL-TIME SYNC
            </span>
          </div>

          {sessions.length === 0 ? (
            <div className="text-center py-10 border border-slate-800 border-dashed rounded-xl">
              <Users className="w-10 h-10 text-slate-600 mx-auto mb-2 animate-pulse" />
              <p className="text-xs text-slate-400 font-bold">Belum Ada Aktivitas Guru yang Direkam</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/40 border-b border-slate-800 text-slate-400 uppercase font-mono text-[9px] font-bold">
                    <th className="p-3">Nama Guru</th>
                    <th className="p-3">Mata Pelajaran</th>
                    <th className="p-3">Fase & Kelas</th>
                    <th className="p-3">Tingkat Progres</th>
                    <th className="p-3">Aktivitas Terakhir</th>
                    <th className="p-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {sessions.map((sess, idx) => (
                    <tr key={sess.id || idx} className="hover:bg-slate-850/30 transition">
                      <td className="p-3">
                        <div className="font-bold text-slate-200">{sess.namaGuru}</div>
                        <div className="text-[10px] font-mono text-slate-500">{sess.email}</div>
                      </td>
                      <td className="p-3 font-semibold text-slate-305">{sess.mataPelajaran}</td>
                      <td className="p-3">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-350 font-mono font-bold font-xs text-center inline-block">
                          Fase {sess.fase} - {sess.kelas}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="space-y-1 max-w-[200px]">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="font-bold text-emerald-400">{sess.progressPct || 0}%</span>
                            <span className="text-slate-500">Selesai</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-505" 
                              style={{ width: `${sess.progressPct || 0}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-[10px] font-mono text-slate-400">
                        {sess.lastActive ? new Date(sess.lastActive).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : 'Tidak tersedia'}
                      </td>
                      <td className="p-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                          AKTIF
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: CLOUD DOCUMENT COLLECTION & DOWNLOAD */}
      {activeSubTab === 'database' && (
        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono text-slate-300">
                DATABASE DOKUMEN BERSAMA SMAN 1 AMONGGEDO
              </h3>
            </div>
            
            {/* Search inputs */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Cari Mapel atau Nama Guru..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8.5 pr-4 py-1.5 bg-slate-950/60 rounded-xl text-xs border border-slate-800 focus:outline-none focus:border-amber-500 text-slate-200 w-64"
              />
            </div>
          </div>

          {filteredDrafts.length === 0 ? (
            <div className="text-center py-10 border border-slate-800 border-dashed rounded-xl">
              <Server className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-bold">Data Draft Server Kosong / Tidak Ditemukan</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDrafts.map((drf) => {
                const { pct, steps } = calculateDraftProgress(drf);
                return (
                  <div 
                    key={drf.id} 
                    className="p-4 rounded-xl border border-slate-800 bg-slate-950/20 hover:border-amber-500/25 transition space-y-3 relative group"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
                      <div>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-teal-500/10 border border-teal-500/20 text-teal-400 mr-1.5">
                          {drf.identitas.mataPelajaran}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-slate-800 text-slate-405">
                          Kelas {drf.identitas.kelas} (Fase {drf.identitas.fase})
                        </span>
                        <h4 className="text-xs font-bold text-slate-200 mt-1.5 font-sans">
                          {drf.identitas.namaGuru}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono">NIP: {drf.identitas.nip || '-'}</p>
                      </div>
                      
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleDownloadDraft(drf)}
                          className="p-1.5 rounded bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition"
                          title="Unduh JSON Draft sebagai Backup Sekolah"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCloudRecord(drf.id)}
                          className="p-1.5 rounded bg-rose-500/10 text-rose-455 hover:bg-rose-500/20 transition"
                          title="Hapus Dokumen Cloud"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-mono bg-slate-950/40 p-2 rounded-lg">
                      <div>
                        <span>TP disusun: </span>
                        <strong className="text-slate-200">{(drf.tujuanPembelajaran || []).length} butir</strong>
                      </div>
                      <div>
                        <span>Modul Ajar: </span>
                        <strong className="text-slate-205">{(drf.modulAjarList || []).length} Modul</strong>
                      </div>
                      <div className="col-span-2 flex items-center gap-1.5 mt-1 border-t border-slate-800/40 pt-1">
                        <span>Penyelesaian Dokumen:</span>
                        <strong className="text-emerald-450 font-bold">{pct}%</strong>
                      </div>
                    </div>

                    <div className="text-[9px] text-slate-500 italic mt-1 font-mono">
                      Last edited: {new Date(drf.tanggalDibuat).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
