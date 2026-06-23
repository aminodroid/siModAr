import React, { useState } from 'react';
import { 
  Award, 
  FileText, 
  ChevronRight, 
  Sliders, 
  Printer, 
  CheckCircle, 
  Layout, 
  Sparkles, 
  Settings,
  HelpCircle,
  AlertCircle,
  Notebook,
  ClipboardCheck,
  CheckSquare,
  BookOpen,
  Users,
  RefreshCw,
  FileDown
} from 'lucide-react';
import { ModulAjarContent, SchoolIdentity, TPItem } from '../types';
import { exportToWord, printElement } from '../utils';

interface ModulAjarProps {
  identitas: SchoolIdentity;
  tujuanPembelajaran: TPItem[];
  modulAjarList: ModulAjarContent[];
  online: boolean;
  onGenerateMA: (tp: TPItem, customNotes: string, generationMode: 'TP' | 'LM' | 'PERT') => void;
  isGeneratingMA: string | null; // tpId currently generating
  onIdentitasChange?: (field: keyof SchoolIdentity, val: string) => void;
}

export default function ModulAjar({
  identitas,
  tujuanPembelajaran,
  modulAjarList,
  online,
  onGenerateMA,
  isGeneratingMA,
  onIdentitasChange
}: ModulAjarProps) {
  const [selectedTpId, setSelectedTpId] = useState<string>("");
  const [customMAInstruction, setCustomMAInstruction] = useState<string>("");
  const [generationMode, setGenerationMode] = useState<'TP' | 'LM' | 'PERT'>('TP');

  // Paper and print orientation state control
  const [paperFormat, setPaperFormat] = useState<'A4' | 'F4'>('F4');
  const [orientation, setOrientation] = useState<'Landscape' | 'Portrait'>('Portrait');
  const [showMetadataForm, setShowMetadataForm] = useState<boolean>(false);

  // Fallback defaults if list is empty
  const activeTp = tujuanPembelajaran.find(t => t.id === selectedTpId) || tujuanPembelajaran[0];
  const activeMA = modulAjarList.find(m => m.tpId === (activeTp ? activeTp.id : '')) || modulAjarList[0];

  const handleAddModulAjar = () => {
    if (!activeTp) return;
    onGenerateMA(activeTp, customMAInstruction, generationMode);
  };

  const handleExportWord = () => {
    const filename = `ModulAjar_${identitas.mataPelajaran}_${activeMA ? activeMA.topik.substring(0, 20).replace(/[^a-zA-Z0-9_\-]+/g, '_') : 'Berkas'}`;
    exportToWord('print-section-7', filename);
  };

  // Helper function to render checked icon or empty bracket for profile checkboxes
  const renderProfileCheckbox = (label: string, isChecked: boolean) => {
    return (
      <div className="flex items-center gap-2 text-[10px] text-slate-800">
        <div className={`w-3.5 h-3.5 border border-slate-400 flex items-center justify-center shrink-0 ${isChecked ? 'bg-emerald-100 border-emerald-600' : 'bg-white'}`}>
          {isChecked && <span className="text-[9px] font-bold text-emerald-800">✓</span>}
        </div>
        <span className={isChecked ? "font-bold text-emerald-950" : "text-slate-600"}>{label}</span>
      </div>
    );
  };

  // Check which profiles are ticked
  const checkProfile = (code: string) => {
    if (!activeMA || !activeMA.profilPancasila) return false;
    return activeMA.profilPancasila.some(p => p.toLowerCase().includes(code.toLowerCase()));
  };

  return (
    <div className="space-y-6 animate-fadeIn text-justify">
      
      {/* Precision Dynamic Print CSS injection */}
      <style>{`
        @media print {
          @page {
            size: ${paperFormat === 'F4' ? '215mm 330mm' : '297mm 210mm'} ${orientation.toLowerCase()};
            margin: 15mm 12mm 15mm 30mm; /* Binding margin kiri 30mm */
          }
          body {
            background-color: white !important;
            color: black !important;
          }
          #print-section-7 {
            width: 100% !important;
            max-width: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            background: white !important;
            color: black !important;
            font-size: ${paperFormat === 'A4' ? '8.5pt' : '10pt'} !important;
          }
          #print-section-7 table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin-top: 10px !important;
            margin-bottom: 12px !important;
          }
          #print-section-7 th {
            font-weight: bold !important;
            background-color: #f1f5f9 !important;
            border: 1px solid #475569 !important;
            padding: 6px 8px !important;
            font-size: ${paperFormat === 'A4' ? '8.5pt' : '9.5pt'} !important;
          }
          #print-section-7 td {
            border: 1px solid #475569 !important;
            padding: 7px 10px !important;
            font-size: ${paperFormat === 'A4' ? '8pt' : '9.5pt'} !important;
            vertical-align: top !important;
          }
          .no-print {
            display: none !important;
          }
          /* Prevent breaks inside rows */
          .avoid-break-inside {
            page-break-inside: avoid !important;
          }
          .custom-page-break {
            page-break-before: always !important;
          }
          .signature-box-ma {
            page-break-inside: avoid !important;
            margin-top: 30px !important;
          }
        }
      `}</style>

      {/* Main Tab Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3 dark:border-slate-800">
        <div>
          <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono uppercase tracking-wide">
            <Notebook className="w-5 h-5 text-emerald-400" />
            Dokumen 8: Rencana Pembelajaran (Modul Ajar) SMAN 1 Amonggedo
          </h3>
          <p className="text-[11px] text-slate-400 font-sans mt-1">
            Standardisasi Format Pengawas Cabang Dinas &bull; <strong className="text-emerald-400">PBL/PjBL Sintaks</strong> &amp; <strong className="text-teal-400">Deep Learning 3M</strong>
          </p>
        </div>

        <div className="flex gap-2 no-print">
          <button
            onClick={() => setShowMetadataForm(!showMetadataForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 rounded-lg text-xxs font-mono transition"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span>{showMetadataForm ? 'Sembunyikan Form' : 'Edit Identitas'}</span>
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={handleExportWord}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xxs font-mono font-bold shadow-md transition cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download DOCX</span>
            </button>
            <button
              onClick={() => {
                alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
                printElement('print-section-7', `Modul_Ajar_${identitas.mataPelajaran}`);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xxs font-mono font-bold shadow-md transition cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={() => printElement('print-section-7', `Modul_Ajar_${identitas.mataPelajaran}`)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xxs font-mono font-bold shadow-md transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible complete professional metadata input */}
      {showMetadataForm && onIdentitasChange && (
        <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl space-y-4 animate-slideDown no-print">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase font-mono text-slate-200">Formulir Lengkap Identitas (RPP/Modul Ajar)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Nama Penyusun:</label>
              <input 
                type="text" 
                value={identitas.namaGuru}
                onChange={(e) => onIdentitasChange('namaGuru', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Satuan Pendidikan:</label>
              <input 
                type="text" 
                value={identitas.namaSekolah}
                onChange={(e) => onIdentitasChange('namaSekolah', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Kepala Sekolah / Validator:</label>
              <input 
                type="text" 
                value={identitas.namaValidator}
                onChange={(e) => onIdentitasChange('namaValidator', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Mata Pelajaran:</label>
              <input 
                type="text" 
                value={identitas.mataPelajaran}
                onChange={(e) => onIdentitasChange('mataPelajaran', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Tahun Ajaran:</label>
              <input 
                type="text" 
                value={identitas.tahunPelajaran}
                onChange={(e) => onIdentitasChange('tahunPelajaran', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Fase / Kelas:</label>
              <div className="flex gap-2">
                <select 
                  value={identitas.fase}
                  onChange={(e) => onIdentitasChange('fase', e.target.value as any)}
                  className="p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:outline-none"
                >
                  <option value="E">E</option>
                  <option value="F">F</option>
                </select>
                <input 
                  type="text" 
                  value={identitas.kelas}
                  onChange={(e) => onIdentitasChange('kelas', e.target.value)}
                  className="flex-1 p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Semester:</label>
              <input 
                type="text" 
                value={identitas.semester}
                onChange={(e) => onIdentitasChange('semester', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">NIP Guru:</label>
              <input 
                type="text" 
                value={identitas.nip || ''}
                onChange={(e) => onIdentitasChange('nip', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-justify">
        
        {/* Selector & Generator Options column */}
        <div className="col-span-1 space-y-4 no-print text-justify">
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/10 space-y-4">
            <div>
              <span className="text-xxs font-mono text-emerald-400 font-bold uppercase tracking-wider block mb-1">Pola Pemetaan Modul Ajar (Fleksibel):</span>
              <p className="text-[10px] text-slate-450 leading-relaxed mb-3">
                Silakan pilih pola pikir atau kriteria penyusunan dokumen yang paling nyaman bagi Anda atau sesuai instruksi pengawas dinas:
              </p>
              
              <div className="space-y-2 no-print">
                <button
                  type="button"
                  onClick={() => setGenerationMode('TP')}
                  className={`w-full p-2.5 rounded-lg border text-left transition text-xs ${generationMode === 'TP' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold' : 'bg-slate-800/40 border-slate-700 text-slate-350'}`}
                >
                  <div className="flex justify-between items-center">
                    <span>Pola A: Berbasis TP Tunggal</span>
                    <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">1 TP = 1 Berkas</span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-normal mt-1">Fokus penuh pada satu target kompetensi mikro. Praktis dirancang.</p>
                </button>

                <button
                  type="button"
                  onClick={() => setGenerationMode('LM')}
                  className={`w-full p-2.5 rounded-lg border text-left transition text-xs ${generationMode === 'LM' ? 'bg-teal-500/10 border-teal-500 text-teal-400 font-bold' : 'bg-slate-800/40 border-slate-700 text-slate-350'}`}
                >
                  <div className="flex justify-between items-center">
                    <span>Pola B: Berbasis Lingkup Materi</span>
                    <span className="text-[9px] bg-emerald-990 px-1.5 py-0.5 rounded text-emerald-300 font-bold">Rekomendasi Dinas</span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-normal mt-1">Menggabungkan multi-TP serumpun menjadi 1 modul utuh. Hemat kertas cetakan.</p>
                </button>

                <button
                  type="button"
                  onClick={() => setGenerationMode('PERT')}
                  className={`w-full p-2.5 rounded-lg border text-left transition text-xs ${generationMode === 'PERT' ? 'bg-sky-500/10 border-sky-500 text-sky-400 font-bold' : 'bg-slate-800/40 border-slate-700 text-slate-350'}`}
                >
                  <div className="flex justify-between items-center">
                    <span>Pola C: Berbasis Pertemuan Kelas</span>
                    <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">Tiap Tatap Muka</span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-normal mt-1">Detail taktis per sesi tatap muka langsung, terintegrasi Program Semester (Promes).</p>
                </button>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-3">
              <span className="text-xxs font-mono text-emerald-400 font-bold uppercase tracking-wider block">Acuan Tujuan Pembelajaran (TP):</span>
              <select 
                value={selectedTpId}
                onChange={(e) => setSelectedTpId(e.target.value)}
                className="w-full mt-1.5 p-2.5 rounded-lg bg-slate-800 text-xs border border-slate-700 text-slate-200 focus:outline-none"
              >
                <option value="" disabled>-- Pilih Tujuan Pembelajaran --</option>
                {tujuanPembelajaran.map(tp => (
                  <option key={tp.id} value={tp.id}>{tp.lingkupMateri}</option>
                ))}
              </select>
            </div>

            <div className="pt-1">
              <label className="text-[10px] uppercase font-mono text-slate-500 block font-bold">Kustom Skenario Eksperimen / Sintaks:</label>
              <textarea 
                rows={3}
                value={customMAInstruction}
                onChange={(e) => setCustomMAInstruction(e.target.value)}
                placeholder="Misal: Rancang modul bimbingan nanoteknologi, sertakan video interaktif PhET 'Build an Atom', dan kelompokkan siswa secara heterogen untuk berdiskusi."
                className="w-full mt-1.5 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded-lg focus:outline-none leading-relaxed text-justify"
              />
            </div>

            <button 
              onClick={handleAddModulAjar}
              disabled={!activeTp || !online || !!isGeneratingMA}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-extrabold text-xs shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isGeneratingMA ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Sedang Merumus Rencana...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>Jana RPP SMAN 1 Amonggedo</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/10 space-y-3">
            <span className="text-xxs font-mono text-teal-400 font-bold uppercase tracking-wider block">Visualisasi Estetika RPP:</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button 
                onClick={() => setPaperFormat('F4')}
                className={`p-2 rounded-lg border text-center transition font-mono ${paperFormat === 'F4' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/40 border-slate-700 text-slate-400'}`}
              >
                Kertas F4 (Folio)
              </button>
              <button 
                onClick={() => setPaperFormat('A4')}
                className={`p-2 rounded-lg border text-center transition font-mono ${paperFormat === 'A4' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/40 border-slate-700 text-slate-400'}`}
              >
                Kertas A4 (Letter)
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button 
                onClick={() => setOrientation('Portrait')}
                className={`p-2 rounded-lg border text-center transition font-mono ${orientation === 'Portrait' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/40 border-slate-700 text-slate-400'}`}
              >
                Tegak (Portrait)
              </button>
              <button 
                onClick={() => setOrientation('Landscape')}
                className={`p-2 rounded-lg border text-center transition font-mono ${orientation === 'Landscape' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/40 border-slate-700 text-slate-400'}`}
              >
                Tidur (Landscape)
              </button>
            </div>
          </div>
        </div>

        {/* Detailed Document Content Display / Preview block */}
        <div className="col-span-1 lg:col-span-2 space-y-4 text-justify">
          {!activeMA ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 no-print">
              <Sliders className="w-10 h-10 mx-auto text-slate-500 mb-2" />
              <p className="text-sm font-bold text-slate-300 font-mono text-justify">BELUM ADA RPP TERDAFTAR</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed text-justify">Silakan pilih salah satu TP dan ketuk tombol <strong className="text-emerald-400">"Jana RPP SMAN 1 Amonggedo"</strong> di atas untuk menginstruksikan asisten AI.</p>
            </div>
          ) : (
            <div className="space-y-6">

              {/* Informational banner */}
              <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-950/20 text-xxs text-slate-300 flex items-start gap-2.5 no-print text-justify leading-relaxed">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  <strong>REDUKSI ADMINISTRASI AKTIF:</strong> AI berhasil menggenerasi seluruh bab, lampiran modul (materi komprehensif, rubrik asesmen, lembar kerja siswa, & tiga butir soal LOTS/HOTS disertai kunci rincian). Format di bawah siap dicetak menggunakan tombol cetak.
                </p>
              </div>

              {/* Ready to Print Official HTML Document */}
              <div 
                className="border border-slate-300 p-8 rounded-xl bg-white text-slate-900 shadow-2xl relative mx-auto print:shadow-none print:border-none print:p-0 text-justify overflow-hidden" 
                id="print-section-7"
                style={{
                  width: '100%',
                  maxWidth: orientation === 'Landscape' 
                    ? (paperFormat === 'F4' ? '1200px' : '1000px') 
                    : '800px',
                  boxSizing: 'border-box'
                }}
              >
                {/* Document Main Heading Title */}
                <div className="text-center space-y-1 pb-3 border-b-2 border-slate-900">
                  <h2 className="text-sm font-extrabold font-sans uppercase tracking-[0.08em] text-slate-900">RENCANA PELAKSANAAN PEMBELAJARAN (MODUL AJAR)</h2>
                  <p className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">
                    SMAN 1 AMONGGEDO &bull; REVISI IMPLEMENTASI KURIKULUM NASIONAL TERBARU
                  </p>
                </div>

                {/* Table: INFORMASI UMUM */}
                <div className="mt-4">
                  <table className="w-full text-left border-collapse border border-slate-400 text-[10px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900 font-bold uppercase text-[9px] tracking-wider">
                        <th colSpan={2} className="p-2 border border-slate-400 text-center">INFORMASI UMUM</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2 border border-slate-400 bg-slate-50 font-bold w-1/3">Nama Sekolah</td>
                        <td className="p-2 border border-slate-400 text-justify font-bold">{identitas.namaSekolah}</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-400 bg-slate-50 font-bold">Nama Penyusun</td>
                        <td className="p-2 border border-slate-400 text-justify uppercase font-bold">{identitas.namaGuru}</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-400 bg-slate-50 font-bold">Tahun Penyusunan</td>
                        <td className="p-2 border border-slate-400 text-justify font-mono">{identitas.tahunPelajaran}</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-400 bg-slate-50 font-bold">Mata Pelajaran</td>
                        <td className="p-2 border border-slate-400 text-justify font-bold text-emerald-950">{identitas.mataPelajaran}</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-400 bg-slate-50 font-bold">Jenjang / Fase / Kelas</td>
                        <td className="p-2 border border-slate-400 text-justify font-mono font-bold">SMA / FASE {identitas.fase} / KELAS {identitas.kelas}</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-400 bg-slate-50 font-bold">Topik / Materi Pokok</td>
                        <td className="p-2 border border-slate-400 text-justify font-bold italic">{activeMA.topik}</td>
                      </tr>
                      <tr>
                        <td className="p-2 border border-slate-400 bg-slate-50 font-bold">Durasi Pelajaran / Alokasi Waktu</td>
                        <td className="p-2 border border-slate-400 text-justify font-mono font-bold text-emerald-850">{activeMA.durasiPelajaran || `${activeMA.alokasiJP} JP (${activeMA.alokasiJP} x 45 menit)`}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Section I: IDENTIFIKASI */}
                <div className="mt-5 space-y-2">
                  <h3 className="bg-slate-100 p-1.5 border border-slate-400 text-[10px] font-extrabold uppercase font-mono tracking-wider">I. IDENTIFIKASI AKADEMIK</h3>
                  
                  <div className="border border-slate-350 p-3 rounded-lg bg-slate-50/50 space-y-3.5 text-[10px] leading-relaxed">
                    
                    {/* Peserta didik characteristics */}
                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Peserta Didik:</span>
                      <span className="col-span-3 text-slate-700 leading-normal" style={{ textJustify: 'inter-word' }}>
                        {activeMA.targetPesertaDidik}
                      </span>
                    </div>

                    {/* Core Matter Topic */}
                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Materi Pelajaran:</span>
                      <div className="col-span-3 text-slate-700 leading-normal space-y-1">
                        <p style={{ textJustify: 'inter-word' }}>{activeMA.bahanBacaan.substring(0, 310)}...</p>
                        <p className="font-bold text-emerald-950 font-sans mt-1">
                          Nilai Karakter Dikembangkan: <span className="underline italic">{activeMA.nilaiKarakter || "Ketelitian, rasa ingin tahu, dan objektif."}</span>
                        </p>
                      </div>
                    </div>

                    {/* Dimensi Profil Lulusan */}
                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Dimensi Profil Lulusan (DPL):</span>
                      <div className="col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {renderProfileCheckbox("DPL1: Iman & Takwa", checkProfile("DPL1") || checkProfile("Iman"))}
                        {renderProfileCheckbox("DPL2: Kreativitas", checkProfile("DPL2") || checkProfile("Kreatif"))}
                        {renderProfileCheckbox("DPL3: Nalar Kritis", checkProfile("DPL3") || checkProfile("Kritis"))}
                        {renderProfileCheckbox("DPL4: Kemandirian", checkProfile("DPL4") || checkProfile("Mandiri"))}
                        {renderProfileCheckbox("DPL5: Kolaborasi", checkProfile("DPL5") || checkProfile("Kolaboratif") || checkProfile("Kerjasama"))}
                        {renderProfileCheckbox("DPL6: Komunikasi", checkProfile("DPL6") || checkProfile("Komunikatif"))}
                        {renderProfileCheckbox("DPL7: Kesehatan", checkProfile("DPL7") || checkProfile("Sehat"))}
                        {renderProfileCheckbox("DPL8: Kewargaan", checkProfile("DPL8") || checkProfile("Warga"))}
                      </div>
                    </div>

                    {/* Capaian Pembelajaran */}
                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Capaian Pembelajaran (CP):</span>
                      <span className="col-span-3 text-slate-700 leading-normal" style={{ textJustify: 'inter-word' }}>
                        Peserta didik mampu menunjukkan pemahaman mendalam secara kontekstual terhadap ruang lingkup materi fisis, memformulasikan hubungan sebab-akibat, serta merefleksikan aplikasinya dalam konteks sosiokultural kemasyarakatan.
                      </span>
                    </div>

                    {/* Lintas Disiplin Ilmu */}
                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Lintas Disiplin Ilmu:</span>
                      <span className="col-span-3 text-slate-700 leading-normal italic" style={{ textJustify: 'inter-word' }}>
                        {activeMA.lintasDisiplinIlmu || "Fisika Modern, Kimia Terapan, dan Matematika Kontekstual"}
                      </span>
                    </div>

                    {/* Tujuan Pembelajaran */}
                    <div className="grid grid-cols-4 gap-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Tujuan Pembelajaran:</span>
                      <div className="col-span-3 text-slate-900 font-bold space-y-1">
                        <p style={{ textJustify: 'inter-word' }}>
                          1. {activeTp ? activeTp.tpText : "Mengidentifikasi, membandingkan, serta menguji konsep model fisis/kimia secara berkelompok."}
                        </p>
                        {activeMA.topik.toLowerCase().includes("atom") && (
                          <p style={{ textJustify: 'inter-word' }}>
                            2. Menentukan konfigurasi elektron dan keempat bilangan kuantum untuk menjelaskan posisi elektron dalam atom menggunakan prinsip Aufbau, larangan Pauli, dan aturan Hund.
                          </p>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Section II: DESAIN PEMBELAJARAN */}
                <div className="mt-5 space-y-2">
                  <h3 className="bg-slate-100 p-1.5 border border-slate-400 text-[10px] font-extrabold uppercase font-mono tracking-wider">II. DESAIN PEMBELAJARAN</h3>
                  
                  <div className="border border-slate-350 rounded-lg p-3 space-y-2.5 text-[10px]">
                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Praktik Pedagogis:</span>
                      <span className="col-span-3 font-sans" style={{ textJustify: 'inter-word' }}>
                        <strong>Model:</strong> {activeMA.praktikPedagogisModel || "Problem Based Learning (PBL)"} &bull; <strong>Metode:</strong> {activeMA.praktikPedagogisMetode || "Diskusi kelompok, Eksperimen digital PhET, Presentasi interaktif."}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Kemitraan Pembelajaran:</span>
                      <span className="col-span-3 text-slate-700 italic" style={{ textJustify: 'inter-word' }}>
                        {activeMA.kemitraanPembelajaran || "Kolaborasi praktisi/orang tua dalam memberikan ulasan kegunaan materi di dunia industri real."}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Lingkungan Pembelajaran:</span>
                      <span className="col-span-3 text-slate-700" style={{ textJustify: 'inter-word' }}>
                        {activeMA.lingkunganPembelajaran || "Ruang kelas fleksibel dengan mading 'Dinding Karya' tempat presentasi poster kelompok."}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Pemanfaatan Digital:</span>
                      <span className="col-span-3 text-slate-700 font-mono" style={{ textJustify: 'inter-word' }}>
                        {activeMA.pemanfaatanDigital || "Simulator digital interaktif PhET dan visualisasi AR/VR."}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section III: LANGKAH-LANGKAH PEMBELAJARAN */}
                <div className="mt-5 space-y-2 custom-page-break">
                  <h3 className="bg-slate-100 p-1.5 border border-slate-400 text-[10px] font-extrabold uppercase font-mono tracking-wider">III. LANGKAH-LANGKAH PEMBELAJARAN</h3>
                  
                  <div className="border border-slate-350 rounded-lg p-3 space-y-4 text-[10px] leading-relaxed">
                    
                    {/* Pembuka */}
                    <div className="space-y-1.5 text-justify">
                      <span className="font-bold text-slate-900 border-b pb-1.5 block uppercase tracking-wide text-[9px] font-mono text-emerald-900">
                        A. KEGIATAN AWAL (Prinsip: Berkesadaran, Bermakna, Menggembirakan)
                      </span>
                      <div className="pl-2 space-y-1 text-slate-700" style={{ textJustify: 'inter-word' }}>
                        {activeMA.kegiatanPembuka.split('\n').map((line, lIdx) => (
                          <p key={lIdx} style={{ textJustify: 'inter-word' }}>{line}</p>
                        ))}
                      </div>
                    </div>

                    {/* Inti (Deep Learning 3M) */}
                    <div className="space-y-2.5 text-justify">
                      <span className="font-bold text-slate-900 border-b pb-1.5 block uppercase tracking-wide text-[9px] font-mono text-emerald-900">
                        B. KEGIATAN INTI (Siswa Aktif Terlibat: Memahami, Mengaplikasi, Merefleksi)
                      </span>
                      
                      <div className="space-y-2 pl-2">
                        {/* Stage 1: Memahami */}
                        <div className="text-justify">
                          <span className="font-extrabold text-emerald-950 font-sans block block mb-0.5 uppercase tracking-wider text-[8.5px]">
                            Tahap 1 &bull; Memahami (Meaningful &amp; Joyful Cognitive Construction):
                          </span>
                          <p className="text-slate-700 leading-normal pl-2 whitespace-pre-line" style={{ textJustify: 'inter-word' }}>
                            {activeMA.kegiatanIntiMemahami}
                          </p>
                        </div>

                        {/* Stage 2: Mengaplikasi */}
                        <div className="text-justify">
                          <span className="font-extrabold text-emerald-950 font-sans block block mb-0.5 uppercase tracking-wider text-[8.5px]">
                            Tahap 2 &bull; Mengaplikasi (Real-world Challenge &amp; Collaboration):
                          </span>
                          <p className="text-slate-700 leading-normal pl-2 whitespace-pre-line" style={{ textJustify: 'inter-word' }}>
                            {activeMA.kegiatanIntiMengaplikasi}
                          </p>
                        </div>

                        {/* Stage 3: Merefleksi */}
                        <div className="text-justify animate-slideDown">
                          <span className="font-extrabold text-emerald-950 font-sans block block mb-0.5 uppercase tracking-wider text-[8.5px]">
                            Tahap 3 &bull; Merefleksi (Metacognitive Evaluation &amp; Self Regulation):
                          </span>
                          <p className="text-slate-700 leading-normal pl-2 whitespace-pre-line" style={{ textJustify: 'inter-word' }}>
                            {activeMA.kegiatanIntiMerefleksi}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Penutup */}
                    <div className="space-y-1.5 text-justify">
                      <span className="font-bold text-slate-900 border-b pb-1.5 block uppercase tracking-wide text-[9px] font-mono text-emerald-900">
                        C. KEGIATAN PENUTUP (Prinsip: Umpan Balik, Simpulan, Perencanaan Selanjutnya)
                      </span>
                      <div className="pl-2 space-y-1 text-slate-700" style={{ textJustify: 'inter-word' }}>
                        {activeMA.kegiatanPenutup.split('\n').map((line, lIdx) => (
                          <p key={lIdx} style={{ textJustify: 'inter-word' }}>{line}</p>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Section IV: ASESMEN PEMBELAJARAN */}
                <div className="mt-5 space-y-2">
                  <h3 className="bg-slate-100 p-1.5 border border-slate-400 text-[10px] font-extrabold uppercase font-mono tracking-wider">IV. ASESMEN PEMBELAJARAN</h3>
                  
                  <div className="border border-slate-350 rounded-lg p-3 text-[10px] space-y-2">
                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Asesmen Awal:</span>
                      <span className="col-span-3 text-slate-700 leading-normal" style={{ textJustify: 'inter-word' }}>
                        {activeMA.asesmenDiagnostik || "Tes diagnostik kognitif kuis awal untuk memetakan kesiapan fisis dasar individu kualitatif."}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 border-b pb-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Asesmen Formatif:</span>
                      <span className="col-span-3 text-slate-700 leading-normal" style={{ textJustify: 'inter-word' }}>
                        {activeMA.asesmenFormatif || "Rubrik pengamatan profil DPL, kolaborasi lisan, keaktifan berinteraksi menguji kuesioner kelompok."}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-justify">
                      <span className="font-bold text-slate-800 col-span-1">Asesmen Sumatif:</span>
                      <span className="col-span-3 text-slate-700 leading-normal" style={{ textJustify: 'inter-word' }}>
                        {activeMA.asesmenSumatif || "Tes tertulis esai High Order Thinking Skills (HOTS) disertai ulasan rubrik penilaian."}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Annex 1: Core Subject Materials */}
                <div className="mt-6 space-y-2 custom-page-break">
                  <h3 className="bg-slate-100 p-1.5 border border-slate-400 text-[10px] font-extrabold text-center uppercase tracking-widest font-mono">LAMPIRAN RENCANA PEMBELAJARAN</h3>
                  
                  <div className="space-y-4 text-[10.5px]">
                    <div className="border border-slate-300 rounded-lg p-4 space-y-2 text-justify">
                      <h4 className="font-bold font-sans text-slate-900 border-b pb-1 uppercase tracking-wider text-[9.5px]">LAMPIRAN 1: URAIAN ACUAN MATERI BACAAN GURU &amp; SISWA</h4>
                      <p className="font-serif leading-relaxed text-justify text-slate-800 whitespace-pre-line" style={{ textJustify: 'inter-word' }}>
                        {activeMA.bahanBacaan}
                      </p>
                    </div>

                    {/* Annex 2: Student Worksheet (LKPD) */}
                    <div className="border border-slate-300 rounded-lg p-4 space-y-2 text-justify">
                      <h4 className="font-bold font-sans text-slate-900 border-b pb-1 uppercase tracking-wider text-[9.5px]">LAMPIRAN 2: LEMBAR KERJA PESERTA DIDIK (LKPD) LENGKAP</h4>
                      <div className="bg-slate-50 border p-3 rounded-lg font-mono text-[9px] text-slate-700 whitespace-pre-line leading-relaxed text-justify">
                        {activeMA.lkpd}
                      </div>
                    </div>

                    {/* Annex 3: 3 HOTS QUESTIONS accompanied by answers */}
                    {activeMA.hotsQuestions && activeMA.hotsQuestions.length > 0 && (
                      <div className="border border-slate-300 rounded-lg p-4 space-y-4 text-justify avoid-break-inside">
                        <h4 className="font-bold font-sans text-slate-900 border-b pb-1 uppercase tracking-wider text-[9.5px]">LAMPIRAN 3: SOAL EVALUASI ESENSIAL DAN KUNCI JAWABAN (HOTS ASSESSMENT)</h4>
                        
                        <div className="space-y-4 text-[10px]">
                          {activeMA.hotsQuestions.map((hq, hIdx) => (
                            <div key={hIdx} className="space-y-2 border-b border-slate-200 pb-3 last:border-0 last:pb-0">
                              <p className="font-sans font-bold text-slate-900 text-justify">
                                Soal {hIdx + 1}: {hq.question}
                              </p>
                              
                              <div className="p-3 bg-emerald-50/50 border border-emerald-300 text-emerald-950 rounded-lg font-serif">
                                <span className="text-[8.5px] uppercase font-sans font-extrabold text-emerald-900 tracking-wide block mb-1">Kunci Jawaban:</span>
                                <p className="text-justify leading-relaxed italic" style={{ textJustify: 'inter-word' }}>
                                  {hq.answer}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </div>

                {/* Signature Box Section based on authentic printed templates */}
                <div className="mt-12 grid grid-cols-2 gap-10 text-[10px] text-slate-900 text-center font-sans font-medium signature-box-ma" style={{ pageBreakInside: 'avoid' }}>
                  <div className="space-y-12">
                    <div>
                      <p>Mengetahui,</p>
                      <p className="font-bold">Kepala {identitas.namaSekolah}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold underline">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
                      <p className="text-slate-600 font-mono text-[9px]">NIP. {identitas.nipValidator || "-"}</p>
                    </div>
                  </div>
                  <div className="space-y-12">
                    <div>
                      <p>{identitas.formatTandaTangan || `Amonggedo, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`}</p>
                      <p className="font-bold">Guru Mata Pelajaran</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold underline">{identitas.namaGuru}</p>
                      <p className="text-slate-600 font-mono text-[9px]">NIP. {identitas.nip || "-"}</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
