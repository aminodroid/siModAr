import React, { useState } from 'react';
import { Sliders, Plus, Trash2, Sparkles, PlusCircle, CheckCircle, HelpCircle, FileText, Layout, FileSpreadsheet, AlertCircle, FileDown, Printer } from 'lucide-react';
import { TPItem, SchoolIdentity, CPElement } from '../types';
import { exportToWord, printElement } from '../utils';

interface AnalisisCPProps {
  identitas: SchoolIdentity;
  elemenCP: CPElement[];
  tujuanPembelajaran: TPItem[];
  tpArahInput: string;
  setTpArahInput: (val: string) => void;
  isGeneratingTP: boolean;
  online: boolean;
  onGenerateTP: () => void;
  onAddTP: () => void;
  onUpdateTP: (tpId: string, field: keyof TPItem, val: any) => void;
  onDeleteTP: (tpId: string) => void;
}

export default function AnalisisCP({
  identitas,
  elemenCP,
  tujuanPembelajaran,
  tpArahInput,
  setTpArahInput,
  isGeneratingTP,
  online,
  onGenerateTP,
  onAddTP,
  onUpdateTP,
  onDeleteTP
}: AnalisisCPProps) {

  // Layout Engine States
  const [paperFormat, setPaperFormat] = useState<'A4' | 'F4'>('F4');
  const [orientation, setOrientation] = useState<'Landscape' | 'Portrait'>('Landscape');

  // helper to add an IKTP indicator index
  const handleAddIktp = (tp: TPItem) => {
    const list = tp.iktpList || [];
    onUpdateTP(tp.id, 'iktpList', [...list, "Menguraikan materi esensial secara teruji."]);
  };

  // helper to update specific IKTP
  const handleUpdateIktp = (tp: TPItem, idx: number, val: string) => {
    const list = [...(tp.iktpList || [])];
    list[idx] = val;
    onUpdateTP(tp.id, 'iktpList', list);
  };

  // helper to remove specific IKTP
  const handleRemoveIktp = (tp: TPItem, idx: number) => {
    const list = (tp.iktpList || []).filter((_, i) => i !== idx);
    onUpdateTP(tp.id, 'iktpList', list);
  };

  return (
    <div className="space-y-6 animate-fadeIn text-justify">
      
      {/* Dynamic CSS injecting precise layout style rules for realistic browser print engine */}
      <style>{`
        @media print {
          @page {
            size: ${paperFormat === 'F4' ? '215mm 330mm' : '297mm 210mm'} ${orientation.toLowerCase()};
            margin: 15mm 15mm 15mm 30mm; /* Binding margin kiri 30mm */
          }
          body {
            background-color: white !important;
            color: black !important;
          }
          /* Print target specificity */
          #print-section-3 {
            width: 100% !important;
            max-width: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            background: white !important;
            font-size: ${paperFormat === 'A4' ? '9px' : '10.5px'} !important;
          }
          #print-section-3 .printable-table th {
            padding: ${paperFormat === 'A4' ? '4px 6px' : '8px 10px'} !important;
            font-size: ${paperFormat === 'A4' ? '9px' : '10px'} !important;
            background-color: #f1f5f9 !important;
            border: 1px solid #94a3b8 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          #print-section-3 .printable-table td {
            padding: ${paperFormat === 'A4' ? '4px 6px' : '7px 9px'} !important;
            font-size: ${paperFormat === 'A4' ? '8.5px' : '10px'} !important;
            border: 1px solid #94a3b8 !important;
            page-break-inside: avoid !important;
          }
          /* Widow and Orphan Controls for perfect layout pagination */
          tr {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
          }
          thead {
            display: table-header-group !important;
          }
          /* Avoid splitting signatures */
          .signature-box {
            page-break-inside: avoid !important;
          }
        }
      `}</style>
      
      {/* Tab Title */}
      <div className="flex justify-between items-center border-b pb-3 dark:border-slate-800">
        <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono">
          <Sliders className="w-5 h-5 text-emerald-400" />
          DOKUMEN 3: MATRIKS ANALISIS CP & ATP (ALUR TUJUAN PEMBELAJARAN)
        </h3>
      </div>

      {/* Pipeline Explanation Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 font-mono text-emerald-400 uppercase">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            1. Sinkronisasi CP
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Sistem mengambil teks CP resmi yang disimpan kemudian memecah kompetensi makro menjadi rumusan <strong>Tujuan Pembelajaran (TP)</strong> mikro yang realistis.
          </p>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 font-mono text-amber-400 uppercase">
            <Layout className="w-4 h-4 text-amber-400" />
            2. Penyusunan Alur (ATP)
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Menyelaraskan urutan logis TP menjadi <strong>Alur Tujuan Pembelajaran (ATP)</strong> taktis berdasarkan urutan prasyarat pedagogis dan alokasi JP.
          </p>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 font-mono text-teal-400 uppercase">
            <Sparkles className="w-4 h-4 text-teal-400" />
            3. Generasi IKTP & LM
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            AI merumuskan indikator operasional (IKTP) dengan aksi kualitatif (misal: <em>mengidentifikasi</em>, <em>menjelaskan</em>) terikat erat ke <strong>Taksonomi SOLO</strong>.
          </p>
        </div>
      </div>

      {/* AI Generator Panel */}
      <div className="p-5 rounded-2xl border bg-slate-900/40 border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
          <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
          <span>Generasi TP & ATP Berbasis Kurikulum Nasional</span>
        </div>
        
        <p className="text-xs text-slate-400 leading-relaxed">
          Ketik petunjuk atau arah pembelajaran di bawah untuk menyusun butir-butir TP dan ATP yang selaras dengan Kurikulum Nasional BSKAP 046/H/KR/2025. Anda juga dapat merubah, menambah, atau menghapus item langsung pada tabel interaktif di bawah.
        </p>

        <textarea 
          rows={3}
          value={tpArahInput}
          onChange={(e) => setTpArahInput(e.target.value)}
          placeholder="Tulis instruksi khusus guru disini... (Contoh: Sesuaikan rubrik dengan materi prasyarat termodinamika atau kimia hijau, buat kalimat TP operasional, kembangkan 6 indikator IKTP untuk setiap TP...)"
          className="w-full p-3 rounded-xl bg-slate-800 text-xs border border-slate-700 text-slate-200 focus:border-emerald-500 focus:outline-none placeholder-slate-500"
        />
        
        <div className="flex items-center justify-between pt-1">
          <span className="text-xxs text-slate-500 font-mono flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-red-500 animate-ping'}`} />
            Koneksi: {online ? "Asisten AI Gemini Siap Sedia" : "Offline (Gunakan data default)"}
          </span>
          <button 
            onClick={onGenerateTP}
            disabled={isGeneratingTP || !online}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGeneratingTP ? "Menganalisis CP & Menjana TP..." : "Jana TPs & Urutan ATP Khusus"}
          </button>
        </div>
      </div>

      {/* Interactive Spreadsheet Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-xs font-extrabold uppercase font-mono text-slate-350">Lembar Kerja Interaktif Perangkat Guru</h4>
            <p className="text-[10px] text-slate-500 mt-0.5">Edit konten langsung pada sel tabel untuk mengubah draf seketika</p>
          </div>
          <button 
            onClick={onAddTP}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-xxs font-mono text-slate-200 border border-slate-700 hover:text-emerald-400 hover:bg-slate-750 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah TP Manual</span>
          </button>
        </div>

        {/* Live List Table */}
        <div className="space-y-4">
          {tujuanPembelajaran.map((tp, tpIdx) => {
            const currentIktps = tp.iktpList || [];
            
            return (
              <div 
                key={tp.id} 
                className="p-4 rounded-xl border border-slate-800 bg-slate-900/10 space-y-4 hover:border-slate-700/60 transition"
              >
                {/* Block Header */}
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800/60 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      ATP {tpIdx + 1}
                    </span>
                    <span className="text-xxs text-slate-400 font-mono uppercase bg-slate-800 px-2 py-0.5 rounded">
                      SOLO: {tp.tingkatSOLO}
                    </span>
                    <span className="text-xxs text-slate-400 font-mono uppercase bg-slate-800 px-2 py-0.5 rounded">
                      {tp.alokasiWaktu} JP &bull; Sem {tp.semester}
                    </span>
                  </div>
                  
                  <button 
                    onClick={() => onDeleteTP(tp.id)}
                    className="flex items-center gap-1 text-xxs text-slate-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Blok</span>
                  </button>
                </div>

                {/* Form Controls Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  
                  {/* Left Metadata Settings */}
                  <div className="md:col-span-4 space-y-3 text-xs">
                    <div>
                      <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Ikat ke Elemen CP:</label>
                      <select 
                        value={tp.elemenId}
                        onChange={(e) => onUpdateTP(tp.id, 'elemenId', e.target.value)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-800 text-xxs border border-slate-700 text-slate-200 font-mono"
                      >
                        {elemenCP.map(el => (
                          <option key={el.id} value={el.id}>{el.namaElemen}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Lingkup Materi (Kode/Label):</label>
                      <input 
                        type="text" 
                        value={tp.lingkupMateri} 
                        onChange={(e) => onUpdateTP(tp.id, 'lingkupMateri', e.target.value)}
                        placeholder="Contoh: LM1: Struktur Atom"
                        className="w-full mt-1 p-2 rounded-lg bg-slate-800 text-xxs border border-slate-700 text-slate-200 font-bold font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Alokasi JP:</label>
                        <input 
                          type="number" 
                          value={tp.alokasiWaktu} 
                          onChange={(e) => onUpdateTP(tp.id, 'alokasiWaktu', Number(e.target.value))}
                          className="w-full mt-1 p-1.5 rounded bg-slate-800 text-center text-xxs border border-slate-700 text-slate-200 font-bold font-mono"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Semester:</label>
                        <select 
                          value={tp.semester}
                          onChange={(e) => onUpdateTP(tp.id, 'semester', e.target.value as any)}
                          className="w-full mt-1 p-1.5 rounded bg-slate-800 text-xxs border border-slate-700 text-slate-200"
                        >
                          <option value="Ganjil">Ganjil</option>
                          <option value="Genap">Genap</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Taksonomi SOLO:</label>
                      <select 
                        value={tp.tingkatSOLO}
                        onChange={(e) => onUpdateTP(tp.id, 'tingkatSOLO', e.target.value as any)}
                        className="w-full mt-1 p-2 rounded-lg bg-slate-800 text-xxs border border-slate-700 text-slate-200"
                      >
                        <option value="Unistructural">Unistructural (Pemahaman fakta dasar)</option>
                        <option value="Multistructural">Multistructural (Banyak komponen diskrit)</option>
                        <option value="Relational">Relational (Sebab-Akibat & Analisis)</option>
                        <option value="Extended Abstract">Extended Abstract (HOTS & Pembelajaran Mendalam)</option>
                      </select>
                    </div>
                  </div>

                  {/* Right Content fields & Indicators (IKTP) */}
                  <div className="md:col-span-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">
                          Rumusan Tujuan Pembelajaran (TP):
                        </label>
                        <textarea 
                          rows={2}
                          value={tp.tpText} 
                          onChange={(e) => onUpdateTP(tp.id, 'tpText', e.target.value)}
                          placeholder="Menganalisis partikel penyusun materi..."
                          className="w-full p-2.5 rounded-xl bg-slate-800 text-xxs border border-slate-700 text-slate-200 leading-relaxed text-justify"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold block mb-1">
                          Alur Tujuan Pembelajaran (ATP):
                        </label>
                        <textarea 
                          rows={2}
                          value={tp.atpText || tp.tpText} 
                          onChange={(e) => onUpdateTP(tp.id, 'atpText', e.target.value)}
                          placeholder="Menganalisis partikel penyusun materi..."
                          className="w-full p-2.5 rounded-xl bg-slate-800 text-xxs border border-slate-700 text-slate-200 leading-relaxed text-justify"
                        />
                      </div>
                    </div>

                    {/* IKTP Indicators Sub-section */}
                    <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 font-mono uppercase font-extrabold flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          Indikator Ketercapaian (IKTP)
                        </span>
                        <button 
                          onClick={() => handleAddIktp(tp)}
                          className="flex items-center gap-1 text-xxs text-emerald-400 hover:text-emerald-350 transition"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Instruksikan Baru</span>
                        </button>
                      </div>

                      {currentIktps.length === 0 ? (
                        <p className="text-[10px] text-slate-500 italic pb-1">Belum ada indikator terikat. Klik 'Instruksikan Baru' atau jalankan asisten AI.</p>
                      ) : (
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1 text-justify">
                          {currentIktps.map((iktpVal, ikIdx) => (
                            <div key={ikIdx} className="flex gap-2 items-center">
                              <span className="text-xxs font-mono text-slate-500 w-5 text-right">{ikIdx + 1}.</span>
                              <input 
                                type="text"
                                value={iktpVal}
                                onChange={(e) => handleUpdateIktp(tp, ikIdx, e.target.value)}
                                className="flex-1 p-2 rounded bg-slate-800 border border-slate-700 text-xxs text-slate-200"
                              />
                              <button 
                                onClick={() => handleRemoveIktp(tp, ikIdx)}
                                className="text-slate-500 hover:text-rose-400 p-1 rounded"
                              >
                                <Trash2 className="w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Otak Cerdas Layout Controller Grid */}
      <div className="p-5 rounded-2xl border bg-slate-900/40 border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Layout className="w-4.5 h-4.5 text-amber-400" />
            <span className="text-xs font-extrabold uppercase font-mono text-slate-200">
              Otak Cerdas Layout (Simulasi Cetak Lembar Kerja CP & ATP)
            </span>
          </div>
          <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
            Optimasi SMAN 1 Amonggedo
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Format Ukuran Kertas:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setPaperFormat('F4')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${paperFormat === 'F4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">F4 (Folio / Landscape)</p>
                  <p className="text-[10px] opacity-75 mt-0.5 leading-normal">Kertas Vertikal Ekstra Panjang (215x330mm). Spasi lebih longgar dan terbaca maksimal.</p>
                </div>
                {paperFormat === 'F4' && <CheckCircle className="w-4 h-4 ml-2 text-emerald-400 shrink-0" />}
              </button>

              <button 
                onClick={() => setPaperFormat('A4')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${paperFormat === 'A4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">A4 (Standard / Landscape)</p>
                  <p className="text-[10px] opacity-75 mt-0.5 leading-normal">Kertas Standar (210x297mm). Dilengkapi auto-compressor font (11pt ke 9pt) agar tidak terpotong.</p>
                </div>
                {paperFormat === 'A4' && <CheckCircle className="w-4 h-4 ml-2 text-emerald-400 shrink-0" />}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Orientasi Halaman Cetak:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setOrientation('Landscape')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${orientation === 'Landscape' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">Landscape (Tidur)</p>
                  <p className="text-[10px] opacity-75 mt-0.5 leading-normal">Mode lebar terbaik untuk matriks 6 kolom. Sangat direkomendasikan asesor Kemenag / Pengawas.</p>
                </div>
                {orientation === 'Landscape' && <CheckCircle className="w-4 h-4 ml-2 text-emerald-400" />}
              </button>

              <button 
                onClick={() => setOrientation('Portrait')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${orientation === 'Portrait' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">Portrait (Tegak)</p>
                  <p className="text-[10px] opacity-75 mt-0.5 leading-normal">Mode tegak standar. Teks kolom akan mengalami perapatan lebih intens demi kerapian baris.</p>
                </div>
                {orientation === 'Portrait' && <CheckCircle className="w-4 h-4 ml-2 text-emerald-400" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-3 bg-blue-500/15 border border-blue-500/20 rounded-xl text-xxs text-slate-300 leading-relaxed">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Sistem Layout Otomatis Aktif:</strong> Saat Anda menekan tombol di samping, template cetak di bawah akan mengabaikan gaya gelap web dan menyesuaikan CSS margin halaman cetak secara otomatis sesuai dengan kombinasi ukuran yang Anda pilih (<strong>{paperFormat} {orientation}</strong>).
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => exportToWord('print-section-3', 'Analisis_CP_dan_ATP')}
              className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xxs font-mono font-bold shadow-md transition whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download DOCX</span>
            </button>
            <button
              onClick={() => {
                alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
                printElement('print-section-3', 'Analisis_CP_dan_ATP');
              }}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xxs font-mono font-bold shadow-md transition whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={() => printElement('print-section-3', 'Analisis_CP_dan_ATP')}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xxs font-mono font-bold shadow-md transition whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Official printable document block matching exactly the uploaded screenshot */}
      <div 
        className="mt-8 border dark:border-slate-805 p-8 rounded-xl bg-white text-slate-900 shadow-2xl relative mx-auto print:shadow-none print:border-none print:p-0 text-justify overflow-hidden" 
        id="print-section-3"
        style={{
          width: '100%',
          maxWidth: orientation === 'Landscape' 
            ? (paperFormat === 'F4' ? '1200px' : '1000px') 
            : '800px',
          boxSizing: 'border-box'
        }}
      >
        {/* Banner strip - Green at the top */}
        <div className="bg-emerald-600 text-white p-3 text-center rounded-sm space-y-1 mb-6">
          <h2 className="text-sm font-extrabold font-sans uppercase tracking-[0.2em] leading-normal text-center">ALUR TUJUAN PEMBELAJARAN (ATP)</h2>
          <p className="text-xs font-medium italic opacity-95 text-center leading-normal">Penyusun: {identitas.namaGuru} | Satuan Pendidikan: {identitas.namaSekolah}</p>
        </div>

        {/* Info Grid - metadata of SMAN 1 Amonggedo */}
        <div className="grid grid-cols-2 gap-4 text-xs font-medium border border-slate-300 p-4 rounded bg-slate-50 mb-4 text-slate-850">
          <div>
            <table className="w-full text-left font-sans">
              <tbody>
                <tr>
                  <td className="w-5/12 font-bold py-1">Mata Pelajaran</td>
                  <td className="w-1/12 py-1">:</td>
                  <td className="w-6/12 font-bold py-1 text-emerald-850 uppercase">{identitas.mataPelajaran}</td>
                </tr>
                <tr>
                  <td className="w-5/12 py-1">Satuan Pendidikan</td>
                  <td className="w-1/12 py-1">:</td>
                  <td className="w-6/12 py-1">{identitas.namaSekolah}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <table className="w-full text-left font-sans">
              <tbody>
                <tr>
                  <td className="w-5/12 py-1">Tahun Pelajaran</td>
                  <td className="w-1/12 py-1">:</td>
                  <td className="w-6/12 py-1">{identitas.tahunPelajaran}</td>
                </tr>
                <tr>
                  <td className="w-5/12 py-1">Fase, Kelas/Semester</td>
                  <td className="w-1/12 py-1">:</td>
                  <td className="w-6/12 py-1 font-bold">
                    Fase {identitas.fase}, Kelas {identitas.kelas} / I (Ganjil) & II (Genap)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Orange-gold strip showing Penyusunan Alur Tujuan Pembelajaran (ATP) */}
        <div className="bg-amber-500 text-slate-950 px-3 py-2 text-xs font-bold font-sans uppercase rounded-sm mb-4">
          Penyusunan Alur Tujuan Pembelajaran (ATP)
        </div>

        {/* Detailed Sheet Data Table */}
        <div className="text-justify text-slate-900 border-collapse w-full overflow-x-auto">
          <table className="w-full border-collapse border border-slate-400 printable-table">
            <thead>
              <tr className="bg-slate-200 text-slate-900 font-bold uppercase text-center font-sans tracking-wide">
                <th 
                  className="border border-slate-400 w-1/12"
                  style={{ padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px', fontSize: paperFormat === 'A4' ? '9px' : '10.5px' }}
                >
                  Elemen
                </th>
                <th 
                  className="border border-slate-400 w-3/12"
                  style={{ padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px', fontSize: paperFormat === 'A4' ? '9px' : '10.5px' }}
                >
                  Capaian Pembelajaran
                </th>
                <th 
                  className="border border-slate-400 w-2/12"
                  style={{ padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px', fontSize: paperFormat === 'A4' ? '9px' : '10.5px' }}
                >
                  Tujuan Pembelajaran (TP)
                </th>
                <th 
                  className="border border-slate-400 w-1/12 text-center"
                  style={{ padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px', fontSize: paperFormat === 'A4' ? '9px' : '10.5px' }}
                >
                  ATP
                </th>
                <th 
                  className="border border-slate-400 w-4/12"
                  style={{ padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px', fontSize: paperFormat === 'A4' ? '9px' : '10.5px' }}
                >
                  Indikator Ketercapaian (IKTP)
                </th>
                <th 
                  className="border border-slate-400 w-1/12 text-center"
                  style={{ padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px', fontSize: paperFormat === 'A4' ? '9px' : '10.5px' }}
                >
                  Materi
                </th>
              </tr>
            </thead>
            <tbody>
              {elemenCP.map((el) => {
                const tpsForElement = tujuanPembelajaran.filter(t => t.elemenId === el.id);
                if (tpsForElement.length === 0) {
                  return (
                    <tr key={el.id} className="text-slate-900 font-sans">
                      <td 
                        className="border border-slate-400 font-bold bg-slate-50/40 text-center uppercase text-[10px]"
                        style={{ padding: paperFormat === 'A4' ? '5px' : '8px' }}
                      >
                        {el.namaElemen}
                      </td>
                      <td 
                        className="border border-slate-400 text-justify bg-slate-50/40 leading-relaxed text-[10px]"
                        style={{ padding: paperFormat === 'A4' ? '5px' : '8px' }}
                      >
                        {el.deskripsiCP}
                      </td>
                      <td 
                        colSpan={4} 
                        className="border border-slate-400 text-slate-400 italic text-center font-mono text-[10px]"
                        style={{ padding: paperFormat === 'A4' ? '5px' : '8px' }}
                      >
                        Belum ada Tujuan Pembelajaran yang dikelompokkan ke elemen "{el.namaElemen}"
                      </td>
                    </tr>
                  );
                }

                return tpsForElement.map((tp, tpIdx) => (
                  <tr key={tp.id} className="text-slate-900 font-sans hover:bg-slate-50/20">
                    {tpIdx === 0 && (
                      <>
                        <td 
                          className="border border-slate-400 font-bold text-center bg-slate-100/30 uppercase tracking-tight text-emerald-900 text-[10px]" 
                          rowSpan={tpsForElement.length}
                          style={{ padding: paperFormat === 'A4' ? '5px' : '8px' }}
                        >
                          {el.namaElemen}
                        </td>
                        <td 
                          className="border border-slate-400 text-justify bg-slate-100/30 leading-relaxed text-[10px]" 
                          rowSpan={tpsForElement.length}
                          style={{ padding: paperFormat === 'A4' ? '5px' : '8px' }}
                        >
                          {el.deskripsiCP}
                        </td>
                      </>
                    )}
                    <td 
                      className="border border-slate-400 leading-normal text-justify font-sans"
                      style={{ 
                        padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px',
                        fontSize: paperFormat === 'A4' ? '8.5px' : '10px'
                      }}
                    >
                      <strong>{tpIdx + 1}.</strong> {tp.tpText}
                    </td>
                    <td 
                      className="border border-slate-400 leading-normal text-justify font-sans text-center font-bold"
                      style={{ 
                        padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px',
                        fontSize: paperFormat === 'A4' ? '8.5px' : '10px'
                      }}
                    >
                      {tpIdx + 1}.{tpIdx + 1}
                    </td>
                    <td 
                      className="border border-slate-400 leading-relaxed text-justify font-sans"
                      style={{ 
                        padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px',
                        fontSize: paperFormat === 'A4' ? '8.5px' : '10px'
                      }}
                    >
                      <ul className="list-decimal pl-4.5 space-y-1 text-slate-850">
                        {tp.iktpList && tp.iktpList.length > 0 ? (
                          tp.iktpList.map((ikt, i) => (
                            <li key={i}>{ikt}</li>
                          ))
                        ) : (
                          <>
                            <li>Mengidentifikasi konsep esensial {tp.lingkupMateri} di kehidupan sehari-hari SMAN 1 Amonggedo.</li>
                            <li>Menjelaskan dasar teori {tp.lingkupMateri} komparatif.</li>
                            <li>Mengaplikasikan asimilasi teoretik {tp.lingkupMateri} komparatif.</li>
                          </>
                        )}
                      </ul>
                    </td>
                    <td 
                      className="border border-slate-400 font-bold text-center text-slate-850 uppercase font-mono"
                      style={{ 
                        padding: paperFormat === 'A4' ? '4px 6px' : '8px 10px',
                        fontSize: paperFormat === 'A4' ? '8px' : '9.5px'
                      }}
                    >
                      {tp.lingkupMateri || `LM: ${tp.lingkupMateri}`}
                    </td>
                  </tr>
                ));
              })}
            </tbody>
          </table>
        </div>

        {/* Signature Box Section based on authentic printed templates */}
        <div className="mt-10 grid grid-cols-2 gap-10 text-xs text-slate-900 text-center font-sans font-medium signature-box" style={{ pageBreakInside: 'avoid' }}>
          <div className="space-y-12">
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Kepala {identitas.namaSekolah}</p>
            </div>
            <div className="space-y-0.5">
              <p className="font-bold underline">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
              <p className="text-slate-600 font-mono text-[10px]">NIP. {identitas.nipValidator || "-"}</p>
            </div>
          </div>
          <div className="space-y-12">
            <div>
              <p>{identitas.formatTandaTangan || `Amonggedo, ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`}</p>
              <p className="font-bold">Guru Mata Pelajaran</p>
            </div>
            <div className="space-y-0.5">
              <p className="font-bold underline">{identitas.namaGuru}</p>
              <p className="text-slate-600 font-mono text-[10px]">NIP. {identitas.nip || "-"}</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

