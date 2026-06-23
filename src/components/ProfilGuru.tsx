import React, { useState } from 'react';
import { SchoolIdentity } from '../types';
import { LIST_MAPEL_UMUM } from '../databaseCP';
import { UserCircle, Plus, BookOpen } from 'lucide-react';

interface ProfilGuruProps {
  identitas?: SchoolIdentity;
  onIdentitasChange?: (field: keyof SchoolIdentity, val: string) => void;
  darkMode: boolean;
  onCreateNew?: (mapel: string, fase: 'E' | 'F', kelas?: 'X' | 'XI' | 'XII', tahunPelajaran?: string) => void;
}

export default function ProfilGuru({ identitas, onIdentitasChange, darkMode, onCreateNew }: ProfilGuruProps) {
  const [newMapel, setNewMapel] = useState<string>("Kimia");
  const [newFase, setNewFase] = useState<'E' | 'F'>('E');
  const [newKelas, setNewKelas] = useState<'X' | 'XI' | 'XII'>('X');
  const [newTahunPelajaran, setNewTahunPelajaran] = useState<string>('2026/2027');

  const handleFaseChange = (fase: 'E' | 'F') => {
    setNewFase(fase);
    if (fase === 'E') setNewKelas('X');
    if (fase === 'F') setNewKelas('XI');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onCreateNew) {
      onCreateNew(newMapel, newFase, newKelas, newTahunPelajaran);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center border-b pb-3 dark:border-slate-800">
        <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono">
          <UserCircle className="w-6 h-6 text-emerald-400" />
          PROFIL SEKOLAH & GURU
        </h3>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Kolom Kiri: Profil & Identitas (Hanya tampil jika ada draf aktif) */}
        {identitas && onIdentitasChange ? (
          <div className="p-5 rounded-2xl border dark:bg-slate-900/40 border-slate-800 space-y-6">
            
            {/* Identitas Guru */}
            <div>
              <h4 className="text-sm font-bold text-emerald-400 border-b border-emerald-500/20 pb-2 mb-4">Identitas Guru (Penyusun)</h4>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Nama Guru:</label>
                  <input 
                    type="text" 
                    value={identitas.namaGuru} 
                    onChange={(e) => onIdentitasChange('namaGuru', e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">NIP Guru:</label>
                  <input 
                    type="text" 
                    value={identitas.nip} 
                    onChange={(e) => onIdentitasChange('nip', e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-200 font-mono focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Identitas Kepala Sekolah */}
            <div>
              <h4 className="text-sm font-bold text-sky-400 border-b border-sky-500/20 pb-2 mb-4">Identitas Kepala Sekolah (Validator)</h4>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Nama Kepala Sekolah:</label>
                  <input 
                    type="text" 
                    value={identitas.namaValidator} 
                    onChange={(e) => onIdentitasChange('namaValidator', e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-200 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">NIP Kepala Sekolah:</label>
                  <input 
                    type="text" 
                    value={identitas.nipValidator || ''} 
                    onChange={(e) => onIdentitasChange('nipValidator', e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-200 font-mono focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Format Penanda Tanganan */}
            <div>
              <h4 className="text-sm font-bold text-amber-400 border-b border-amber-500/20 pb-2 mb-4">Format Penanda Tanganan</h4>
              <div>
                <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Tempat & Tanggal (Contoh: Amonggedo,      Juli 2026):</label>
                <input 
                  type="text" 
                  value={identitas.formatTandaTangan || ''} 
                  onChange={(e) => onIdentitasChange('formatTandaTangan', e.target.value)}
                  placeholder="Amonggedo,      Juli 2026"
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all"
                />
              </div>
            </div>

          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl border border-dashed dark:border-slate-800 dark:bg-slate-900/20">
            <BookOpen className="w-8 h-8 mx-auto text-slate-500 mb-2" />
            <p className="text-sm text-slate-400 font-bold">Belum Ada Draf Aktif</p>
            <p className="text-xs text-slate-500 mt-1">Gunakan panel formulir di samping untuk merancang perangkat ajar baru.</p>
          </div>
        )}

        {/* Kolom Kanan: Buat Perangkat Baru (Hanya jika onCreateNew tersedia) */}
        {onCreateNew && (
          <div id="buat-perangkat-baru-panel" className="p-6 rounded-2xl border dark:bg-slate-900/40 border-slate-800 flex flex-col h-fit">
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono pb-2 border-b border-slate-800">
                <Plus className="w-5 h-5 text-emerald-400" />
                BUAT PERANGKAT BARU
              </h3>
              
              <div>
                <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider">Mata Pelajaran SMA:</label>
                <select 
                  value={newMapel}
                  onChange={(e) => setNewMapel(e.target.value)}
                  className="w-full mt-1.5 p-2.5 rounded-lg bg-slate-800 text-xs border border-slate-700 text-slate-200 focus:border-emerald-500 focus:outline-none"
                >
                  {LIST_MAPEL_UMUM.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider">Fase Kurikulum:</label>
                  <select
                    value={newFase}
                    onChange={(e) => handleFaseChange(e.target.value as 'E' | 'F')}
                    className="w-full mt-1.5 p-2.5 rounded-lg bg-slate-800 text-xs border border-slate-700 text-slate-300 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="E">Fase E (SMA Kelas X)</option>
                    <option value="F">Fase F (SMA Kelas XI & XII)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider">Tingkat Kelas SMA:</label>
                  <select
                    value={newKelas}
                    onChange={(e) => setNewKelas(e.target.value as 'X' | 'XI' | 'XII')}
                    className="w-full mt-1.5 p-2.5 rounded-lg bg-slate-800 text-xs border border-slate-700 text-slate-300 focus:border-emerald-500 focus:outline-none"
                  >
                    {newFase === 'E' ? (
                      <option value="X">Kelas X</option>
                    ) : (
                      <>
                        <option value="XI">Kelas XI</option>
                        <option value="XII">Kelas XII</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider">Tahun Pelajaran (e.g. 2026/2027):</label>
                <input
                  type="text"
                  value={newTahunPelajaran}
                  onChange={(e) => setNewTahunPelajaran(e.target.value)}
                  placeholder="2026/2027"
                  required
                  className="w-full mt-1.5 p-2.5 rounded-lg bg-slate-800 text-xs border border-slate-700 text-slate-300 focus:border-emerald-500 focus:outline-none font-semibold"
                />
              </div>

              <button 
                type="submit"
                className="w-full mt-3 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-white font-bold text-xs shadow-md transition cursor-pointer"
              >
                Mulai Rancang Perangkat
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
