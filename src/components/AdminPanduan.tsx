import React, { useState } from 'react';
import { PanduanAkademik, SchoolIdentity } from '../types';
import { Upload, FileText, Trash2, Plus, Search, Sparkles, FolderOpen, HeartHandshake, CheckCircle } from 'lucide-react';

interface AdminPanduanProps {
  identitas: SchoolIdentity;
  documentPanduanList: PanduanAkademik[];
  onUploadPanduan: (doc: PanduanAkademik) => void;
  onDeletePanduan: (id: string) => void;
  darkMode: boolean;
}

export default function AdminPanduan({
  identitas,
  documentPanduanList = [],
  onUploadPanduan,
  onDeletePanduan,
  darkMode
}: AdminPanduanProps) {
  const [mapelInput, setMapelInput] = useState<string>(identitas.mataPelajaran || 'Kimia');
  const [kelasInput, setKelasInput] = useState<string>('X');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [simulatedFileName, setSimulatedFileName] = useState<string>('');
  const [filterMapel, setFilterMapel] = useState<string>('Semua');

  // Simulated preset syllabus documents to make it super easy for admin to quick-upload demo files
  const presetFiles = [
    { name: 'KMA_Kimia_Fase_E_2026_SMAN1Amonggedo.pdf', size: '2.4 MB' },
    { name: 'Silabus_KTSP_KurMer_Kimia_Kelas_XI_Sultra.docx', size: '1.8 MB' },
    { name: 'Panduan_Pedagogi_SOLO_Taxonomy_Sultra.pdf', size: '3.1 MB' },
    { name: 'Kriteria_Minggu_Efektif_Dinas_SMAN_Amonggedo.pdf', size: '1.2 MB' }
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setSimulatedFileName(file.name);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setSimulatedFileName(file.name);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulatedFileName) return;

    const sizeStr = selectedFile 
      ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` 
      : presetFiles[Math.floor(Math.random() * presetFiles.length)].size;

    const newDoc: PanduanAkademik = {
      id: 'doc-' + Math.random().toString(36).substring(2, 9),
      mataPelajaran: mapelInput,
      kelas: kelasInput,
      namaFile: simulatedFileName,
      ukuranFile: sizeStr,
      tanggalUnggah: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      ringkasanMateri: `Dokumen rujukan administrasi ajar "${simulatedFileName}" untuk bidang studi ${mapelInput} dengan penekanan target Kurikulum Nasional.`
    };

    onUploadPanduan(newDoc);
    setSelectedFile(null);
    setSimulatedFileName('');
    // Trigger notification or toast simulated
  };

  const selectPreset = (name: string) => {
    setSimulatedFileName(name);
    setSelectedFile(null);
  };

  // Distinct list of subject filters
  const subjects = ['Semua', ...Array.from(new Set(documentPanduanList.map(d => d.mataPelajaran)))];

  const filteredDocs = filterMapel === 'Semua' 
    ? documentPanduanList 
    : documentPanduanList.filter(d => d.mataPelajaran === filterMapel);

  return (
    <div className="space-y-6">
      {/* Premium Header Banner */}
      <div className="relative p-6 rounded-2xl bg-gradient-to-r from-amber-600/10 via-amber-500/5 to-slate-900 border border-amber-500/15 overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <FolderOpen className="w-48 h-48 text-amber-500" />
        </div>
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wide">
                Wakasek Kurikulum Workspace
              </span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-amber-400 font-sans">
              PUSAT PENJAMINAN MUTU: ARSIP RUJUKAN & PANDUAN PELAJARAN
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Unggah dan kelola Buku Saku Kompetensi Dinas SULTRA, materi prasyarat, silabus resmi, kriteria kelulusan, 
              serta ketentuan KKM/KKTP sehingga guru bidang studi dapat menyinkronkan draf ajar mereka secara serentak.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Upload zone */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`p-5 rounded-2xl border transition ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} space-y-4`}>
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
              <Upload className="w-4.5 h-4.5 text-amber-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-200">
                Formulir Distribusi Panduan
              </h3>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block">Mata Pelajaran Penerima:</label>
                <select
                  value={mapelInput}
                  onChange={(e) => setMapelInput(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-slate-850 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="Kimia">Kimia (IPA Peminatan)</option>
                  <option value="Fisika">Fisika</option>
                  <option value="Biologi">Biologi</option>
                  <option value="Matematika">Matematika</option>
                  <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                  <option value="Bahasa Inggris">Bahasa Inggris</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block">Sasar Kelas:</label>
                <div className="grid grid-cols-3 gap-2">
                  {['X', 'XI', 'XII'].map(k => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKelasInput(k)}
                      className={`p-2 rounded-lg text-xs font-bold border transition ${kelasInput === k ? 'bg-amber-500/10 border-amber-500 text-amber-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                    >
                      Kelas {k}
                    </button>
                  ))}
                </div>
              </div>

              {/* Drag n Drop Container */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block">Pilih Berkas PDF/DOCX:</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition cursor-pointer ${
                    isDragOver 
                      ? 'border-amber-500 bg-amber-500/5' 
                      : simulatedFileName 
                        ? 'border-emerald-500/30 bg-emerald-500/5' 
                        : 'border-slate-800 bg-slate-850/40 hover:bg-slate-850 hover:border-slate-705'
                  }`}
                >
                  <input
                    type="file"
                    id="doc-file-upload"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileSelect}
                  />
                  <label htmlFor="doc-file-upload" className="cursor-pointer space-y-2 block">
                    {simulatedFileName ? (
                      <div className="flex flex-col items-center gap-1">
                        <CheckCircle className="w-8 h-8 text-emerald-400 animate-bounce" />
                        <span className="text-xs text-slate-200 font-bold block truncate max-w-full px-2">
                          {simulatedFileName}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          Berkas Terpilih (Klik untuk ubah)
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 label-content">
                        <Upload className="w-8 h-8 text-slate-500" />
                        <span className="text-xs text-slate-300 font-medium font-sans">
                          Seret & Lepas file di sini, atau <span className="text-amber-400 underline decoration-amber-400/30">Cari Berkas</span>
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono">
                          Maksimal PDF, DOCX (10MB)
                        </span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Presets shortcut list */}
              <div className="space-y-2 pt-1">
                <span className="text-[10px] font-mono text-slate-450 block font-bold uppercase">Dokumen Templat Cepat:</span>
                <div className="flex flex-wrap gap-1.5">
                  {presetFiles.map((pf, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => selectPreset(pf.name)}
                      className="text-[9px] px-2 py-1 rounded bg-slate-800 text-slate-350 hover:bg-amber-500/10 hover:text-amber-400 transition flex items-center gap-1 border border-slate-700"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      {pf.name.substring(0, 18)}...
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!simulatedFileName}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                  simulatedFileName 
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold shadow-lg shadow-amber-500/10' 
                    : 'bg-slate-800 text-slate-500 border border-slate-700/80 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Bagikan Rujukan Instan</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Document Archive List */}
        <div className="lg:col-span-12 xl:col-span-7 space-y-4">
          <div className={`p-5 rounded-2xl border transition ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-amber-500" />
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-200">
                  Arsip Dokumen Aktif ({filteredDocs.length})
                </h3>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-1.5 bg-slate-850 p-1 rounded-lg border border-slate-850">
                {subjects.slice(0, 4).map(sub => (
                  <button
                    key={sub}
                    onClick={() => setFilterMapel(sub)}
                    className={`px-2 py-1 text-[9px] font-mono font-bold rounded-md transition ${filterMapel === sub ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            {/* List block */}
            {filteredDocs.length === 0 ? (
              <div className="text-center py-10 rounded-xl bg-slate-850/20 border border-dashed border-slate-800">
                <FolderOpen className="w-10 h-10 text-slate-650 mx-auto mb-2 animate-bounce" />
                <p className="text-xs text-slate-350 font-bold">Belum Ada Dokumen Panduan Terarsip</p>
                <p className="text-[10px] text-slate-500 mt-1 max-w-sm mx-auto">
                  Silakan distributes buku saku kriteria, silabus pokok, atau pedoman kurikulum dinas di panel kiri agar dapat diunduh oleh guru.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredDocs.map((doc) => (
                  <div 
                    key={doc.id}
                    className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-850/10 hover:border-amber-500/25 hover:bg-slate-850/30 transition group scale-entry space-y-2.5 relative"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 group-hover:bg-amber-500/20 transition flex-shrink-0">
                          <FileText className="w-4.5 h-4.5" />
                        </div>
                        <div className="truncate">
                          <span className="text-xs font-bold text-slate-200 block truncate group-hover:text-amber-400 transition" title={doc.namaFile}>
                            {doc.namaFile}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-md font-bold font-mono inline-block mt-0.5 mr-1 text-center">
                            {doc.mataPelajaran}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded-md font-bold font-mono inline-block">
                            Kelas {doc.kelas}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => onDeletePanduan(doc.id)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition flex-shrink-0"
                        title="Hapus Dokumen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-[10px] text-slate-500 leading-relaxed text-justify line-clamp-2 italic">
                      {doc.ringkasanMateri}
                    </p>

                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-[9px] text-slate-500 font-mono">
                      <span>Unggah: {doc.tanggalUnggah}</span>
                      <span className="font-bold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                        {doc.ukuranFile}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-850/15 border border-slate-850/40 text-[10px] text-slate-400 leading-relaxed">
              <HeartHandshake className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>SINKRONISASI AKTIF:</strong> Dokumen-dokumen di atas langsung didistribusikan ke database draf SMAN 1 Amonggedo. Guru pengampu mata pelajaran yang bersangkutan akan menjumpai dan mengunduh berkas ini di halaman Sampul/Awal mereka!
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
