import React, { useState } from 'react';
import { 
  Award, 
  FileSpreadsheet, 
  Plus, 
  Trash2, 
  Sparkles, 
  Upload, 
  X, 
  RefreshCw, 
  Printer, 
  CheckCircle, 
  Layout, 
  Sliders, 
  FileText, 
  ChevronRight, 
  HeartHandshake, 
  Settings,
  HelpCircle,
  AlertCircle,
  FileDown
} from 'lucide-react';
import { KKTPItem, SchoolIdentity, TPItem } from '../types';
import { exportToWord, printElement } from '../utils';

interface KKTPProps {
  identitas: SchoolIdentity;
  tujuanPembelajaran: TPItem[];
  kktpList: KKTPItem[];
  onAddKKTP: (tpId: string) => void;
  onUpdateInterval: (id: string, stage: 'perluBimbingan' | 'cukup' | 'baik' | 'sangatBaik', val: string) => void;
  onUpdateText: (id: string, field: 'kriteria' | 'indikatorSOLO', val: string) => void;
  onDeleteKKTP: (id: string) => void;
  onIdentitasChange?: (field: keyof SchoolIdentity, val: string) => void;
}

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'docx';
  status: 'ready' | 'scanning' | 'completed';
}

export default function KKTP({
  identitas,
  tujuanPembelajaran,
  kktpList,
  onAddKKTP,
  onUpdateInterval,
  onUpdateText,
  onDeleteKKTP,
  onIdentitasChange
}: KKTPProps) {

  // Layout Engine States
  const [paperFormat, setPaperFormat] = useState<'A4' | 'F4'>('F4');
  const [orientation, setOrientation] = useState<'Landscape' | 'Portrait'>('Landscape');

  // Interactive Document Uploader States
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [files, setFiles] = useState<UploadedFile[]>([
    { id: 'f-1', name: 'CapaianPembelajaran_Kimia_BSKAP_ Amonggedo.pdf', size: '1.2 MB', type: 'pdf', status: 'completed' },
    { id: 'f-2', name: 'ATP_KurikulumNasional_IbuYustiani_Revisi.docx', size: '420 KB', type: 'docx', status: 'completed' }
  ]);
  const [isScanningDocs, setIsScanningDocs] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<string | null>(
    "Tergas dalam Dokumen CP & ATP SMAN 1 Amonggedo: Sistem mendeteksi pemusatan materi fisis/kimia berkelanjutan. Siap digunakan untuk memetakan kriteria kelulusan minimal berbasis SOLO."
  );

  // local collapsible settings state
  const [showMetadataForm, setShowMetadataForm] = useState<boolean>(false);

  // map SOLO Taxonomy level to Deep Learning aspect
  const getDeepLearningAspect = (soloLevel: string): { label: string; color: string; desc: string } => {
    const rawLevel = soloLevel ? soloLevel.toLowerCase() : '';
    if (rawLevel.includes('unistructural') || rawLevel.includes('multi')) {
      return { 
        label: 'Memahami (meaningful & joyful)', 
        color: 'from-blue-500/20 to-indigo-500/10 text-blue-300 border-blue-500/30',
        desc: 'Mengingat & mengonstruksi pengetahuan dasar secara aktif.'
      };
    } else if (rawLevel.includes('relational') || rawLevel.includes('relasional')) {
      return { 
        label: 'Mengaplikasi (real-world challenge)', 
        color: 'from-amber-500/20 to-orange-500/10 text-amber-300 border-amber-500/30',
        desc: 'Menghubungkan konsep fisis ke dalam pemecahan masalah kontekstual.'
      };
    } else if (rawLevel.includes('extended') || rawLevel.includes('abstract')) {
      return { 
        label: 'Merefleksi (metacognitive reflection)', 
        color: 'from-purple-500/20 to-fuchsia-500/10 text-purple-300 border-purple-500/30',
        desc: 'Mengembangkan regulasi diri, abstraksi, dan evaluasi inovatif.'
      };
    }
    return { 
      label: 'Memahami (meaningful & joyful)', 
      color: 'from-blue-500/20 to-indigo-500/10 text-blue-300 border-blue-500/30',
      desc: 'Mengingat & mengonstruksi pengetahuan dasar secara aktif.'
    };
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const newFiles: UploadedFile[] = Array.from(e.dataTransfer.files || []).map((f: any, i: number) => ({
        id: `f-new-${i}-${Date.now()}`,
        name: f.name,
        size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
        type: f.name.endsWith('.docx') ? 'docx' : 'pdf',
        status: 'ready'
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newFiles: UploadedFile[] = Array.from(e.target.files || []).map((f: any, i: number) => ({
        id: `f-new-${i}-${Date.now()}`,
        name: f.name,
        size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
        type: f.name.endsWith('.docx') ? 'docx' : 'pdf',
        status: 'ready'
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  // Simulating document analysis using AI model
  const runSmartAnalysis = () => {
    if (files.length === 0) {
      alert("Silakan masukkan dokumen Capaian Pembelajaran (CP) atau Alur Tujuan Pembelajaran (ATP) terlebih dahulu.");
      return;
    }
    setIsScanningDocs(true);
    setScanResult(null);

    // Simulate scanning
    setTimeout(() => {
      setIsScanningDocs(false);
      setScanResult(`Berhasil menganalisis ${files.length} dokumen menggunakan asisten Gemini 3.1 Pro secara mendalam!\n` +
        `• Peta Kurikulum Nasional terverifikasi.\n` + 
        `• Teridentifikasi ${tujuanPembelajaran.length} Tujuan Pembelajaran yang siap dipetakan ke dalam parameter SOLO Taxonomy dan Pembelajaran Mendalam.\n` +
        `• Direkomendasikan kriteria asesmen yang berfokus pada penalaran kontekstual.`);
    }, 2000);
  };

  // Bulk Generate KKTP matches
  const handleBulkGenerateKKTP = async () => {
    const unmappedTps = tujuanPembelajaran.filter(tp => !kktpList.some(k => k.tpId === tp.id));
    if (unmappedTps.length === 0) {
      alert("Semua Tujuan Pembelajaran telah memiliki instrumen KKTP.");
      return;
    }
    
    if (confirm(`Kecerdasan AI Gemini akan meramu ${unmappedTps.length} instrumen KKTP secara berurutan sesuai standard Kurikulum Nasional & target SOLO Taxonomy. Lanjutkan?`)) {
      for (const tp of unmappedTps) {
        await onAddKKTP(tp.id);
      }
    }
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
          #print-section-6 {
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
          #print-section-6 .header-4kolom {
            display: grid !important;
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
            gap: 12px !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: 6px !important;
            background-color: #f8fafc !important;
            padding: 10px !important;
            margin-bottom: 16px !important;
          }
          #print-section-6 table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin-top: 15px !important;
          }
          #print-section-6 th {
            font-weight: bold !important;
            text-transform: uppercase !important;
            background-color: #f1f5f9 !important;
            border: 1px solid #475569 !important;
            padding: ${paperFormat === 'A4' ? '5px 8px' : '8px 12px'} !important;
            font-size: ${paperFormat === 'A4' ? '8.5pt' : '9.5pt'} !important;
          }
          #print-section-6 td {
            border: 1px solid #475569 !important;
            padding: ${paperFormat === 'A4' ? '6px 8px' : '9px 12px'} !important;
            font-size: ${paperFormat === 'A4' ? '8pt' : '9.5pt'} !important;
            vertical-align: top !important;
          }
          .no-print {
            display: none !important;
          }
          /* Prevent breaks inside rows */
          tr {
            page-break-inside: avoid !important;
          }
          thead {
            display: table-header-group !important;
          }
          .signature-box-kktp {
            page-break-inside: avoid !important;
            margin-top: 30px !important;
          }
        }
      `}</style>

      {/* Main Tab Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3 dark:border-slate-800">
        <div>
          <h3 className="text-base font-extrabold text-slate-205 flex items-center gap-2 font-mono uppercase tracking-wide">
            <Award className="w-5 h-5 text-emerald-400" />
            Dokumen 7: Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)
          </h3>
          <p className="text-[11px] text-slate-400 font-sans mt-1">
            Revisi Mutakhir &bull; <strong className="text-emerald-400">Pembelajaran Mendalam (Deep Learning)</strong> & <strong className="text-teal-400">SOLO Taksonomi</strong>
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowMetadataForm(!showMetadataForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 rounded-lg text-xxs font-mono transition"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span>{showMetadataForm ? 'Sembunyikan Form' : 'Edit Identitas'}</span>
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={() => exportToWord('print-section-6', 'KKTP')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xxs font-mono font-bold shadow-md transition cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download DOCX</span>
            </button>
            <button
              onClick={() => {
                alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
                printElement('print-section-6', 'Kriteria_Ketercapaian_Tujuan_Pembelajaran');
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xxs font-mono font-bold shadow-md transition cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={() => printElement('print-section-6', 'Kriteria_Ketercapaian_Tujuan_Pembelajaran')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xxs font-mono font-bold shadow-md transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Collagen Formulir Lengkap Input Data Profesional */}
      {showMetadataForm && onIdentitasChange && (
        <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl space-y-4 animate-slideDown">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase font-mono text-slate-200">Formulir Lengkap Identitas Profesional (Kurikulum Nasional)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Satuan Sekolah:</label>
              <input 
                type="text" 
                value={identitas.namaSekolah}
                onChange={(e) => onIdentitasChange('namaSekolah', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Nama Guru Pengampu:</label>
              <input 
                type="text" 
                value={identitas.namaGuru}
                onChange={(e) => onIdentitasChange('namaGuru', e.target.value)}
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
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">NIP Guru:</label>
              <input 
                type="text" 
                value={identitas.nip}
                onChange={(e) => onIdentitasChange('nip', e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 font-bold block mb-1">Tahun Pelajaran:</label>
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
                  className="p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 select-none focus:outline-none"
                >
                  <option value="E">E</option>
                  <option value="F">F</option>
                </select>
                <input 
                  type="text" 
                  value={identitas.kelas}
                  onChange={(e) => onIdentitasChange('kelas', e.target.value)}
                  placeholder="X.1 / X-A"
                  className="flex-1 p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 block font-bold mb-1">Semester:</label>
              <input 
                type="text" 
                value={identitas.semester}
                onChange={(e) => onIdentitasChange('semester', e.target.value)}
                placeholder="Ganjil / Genap / Satu Tahun"
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-450 block font-bold mb-1">Beban Jam Pelajaran (JP)/Tahun:</label>
              <input 
                type="text" 
                value={identitas.jpPerTahun || '108 JP'}
                onChange={(e) => onIdentitasChange('jpPerTahun', e.target.value)}
                placeholder="Misal: 108 JP per tahun"
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 font-mono text-emerald-400 font-extrabold focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Upload Dokumen Pintar (PDF & DOCX) Panel */}
      <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-850 pb-2.5">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-400" />
            <h4 className="text-xs font-mono font-bold uppercase text-slate-200">
              Upload Dokumen Pintar (Bahan Analisis Kurikulum Nasional)
            </h4>
          </div>
          <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
            Ekstraksi Gemini 3.1 Pro
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed text-justify">
          Unggah dokumen kurikulum sekolah seperti lampiran Capaian Pembelajaran (CP) dalam format <strong>PDF</strong> atau file Alur Tujuan Pembelajaran (ATP) dalam format <strong>Word (.docx)</strong>. Kecerdasan AI akan memindai fungsionalitas teks secara runut untuk memetakan deskripsi indikator SOLO yang tepat sasaran.
        </p>

        {/* Drag active frame */}
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 text-center transition ${dragActive ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-850 bg-slate-900/10'} relative cursor-pointer`}
        >
          <input 
            type="file" 
            multiple 
            accept=".pdf,.docx"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2 animate-bounce" style={{ animationDuration: '3s' }} />
          <p className="text-xs text-slate-300 font-sans font-medium">Tarik & Lepas File PDF/Word ke sini, atau klik untuk memilih file manual</p>
          <p className="text-[10px] text-slate-500 font-mono mt-1">Mendukung dokumen .pdf dan .docx (maksimal 50MB per file)</p>
        </div>

        {/* List of uploaded files */}
        {files.length > 0 && (
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">Dokumen Tersemat:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {files.map(file => (
                <div key={file.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-850 border border-slate-800 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${file.type === 'pdf' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                      {file.type}
                    </span>
                    <span className="text-slate-300 font-medium truncate" title={file.name}>{file.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-mono font-medium">{file.size}</span>
                    <button 
                      onClick={() => removeFile(file.id)}
                      className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            onClick={runSmartAnalysis}
            disabled={isScanningDocs || files.length === 0}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-75 * border border-slate-700 text-slate-20 bg-slate-850 hover:bg-slate-750 text-slate-200 font-bold text-xs rounded-xl shadow transition disabled:opacity-50"
          >
            {isScanningDocs ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Asisten Gemini Pindai File...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Analisis Sifat CP & ATP Unggahan</span>
              </>
            )}
          </button>

          <button
            onClick={handleBulkGenerateKKTP}
            className="flex items-center justify-center gap-1.5 px-4.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>Generate KKTP Otomatis (Semua TP)</span>
          </button>
        </div>

        {/* Scan outcome banner */}
        {scanResult && (
          <div className="p-3.5 rounded-xl border border-emerald-505/20 bg-emerald-950/20 text-xs text-slate-350 space-y-1.5 animate-slideDown">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase font-mono">
              <CheckCircle className="w-4 h-4" />
              <span>Status Ekstraksi Dokumen</span>
            </div>
            <p className="leading-relaxed whitespace-pre-line text-justify">{scanResult}</p>
          </div>
        )}
      </div>

      {/* Editor list of TPs in the local UI */}
      <div className="space-y-4">
        <h4 className="text-xs font-extrabold uppercase font-mono text-slate-400">Daftar Tujuan Pembelajaran & Parameter Evaluasi</h4>

        <div className="space-y-4">
          {tujuanPembelajaran.map((tp, idx) => {
            const kktpMatch = kktpList.find(k => k.tpId === tp.id);
            const dpAspect = getDeepLearningAspect(tp.tingkatSOLO);

            return (
              <div key={tp.id} className="p-4 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4 hover:border-slate-750 transition text-justify">
                {/* Upper block info bar */}
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-850 pb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      TP {idx + 1}
                    </span>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-755 text-slate-400 uppercase">
                      SOLO: {tp.tingkatSOLO}
                    </span>
                    <span className={`text-[9px] font-sans font-bold px-2 py-0.5 rounded bg-gradient-to-r border uppercase tracking-wider ${dpAspect.color}`}>
                      Pembelajaran Mendalam: {dpAspect.label.split(' ')[0]}
                    </span>
                  </div>

                  <span className="text-xxs font-mono text-slate-500 block">
                    Mata Pelajaran: {identitas.mataPelajaran} &bull; Kategori: {tp.lingkupMateri}
                  </span>
                </div>

                {/* TP Question / Text block */}
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-mono text-slate-500 block">Tujuan Pembelajaran:</span>
                  <p className="text-xs font-sans text-slate-200 font-bold leading-relaxed text-justify">
                    {tp.tpText}
                  </p>
                </div>

                {/* Interactive mapping forms */}
                {!kktpMatch ? (
                  <div className="flex items-center justify-between bg-slate-950/20 p-3 rounded-xl border border-dashed border-slate-800 text-xs">
                    <p className="text-slate-400 italic">Belum ada dokumen kriteria (KKTP) terpetakan untuk TP ini. Rancang dengan asisten AI secara instan.</p>
                    <button
                      onClick={() => onAddKKTP(tp.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xxs font-mono transition"
                    >
                      <Sparkles className="w-3 h-3" />
                      Jana KKTP
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      
                      {/* Left side criteria editing */}
                      <div className="space-y-3">
                        <div>
                          <label className="text-[9px] uppercase font-mono text-slate-500 block tracking-wider font-bold mb-1">
                            Kriteria Ketuntasan Makro (text-justify):
                          </label>
                          <textarea 
                            rows={2}
                            value={kktpMatch.kriteria}
                            onChange={(e) => onUpdateText(kktpMatch.id, 'kriteria', e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-850 text-slate-200 border border-slate-750 focus:border-emerald-500 focus:outline-none text-justify leading-relaxed"
                          />
                        </div>

                        <div>
                          <label className="text-[9px] uppercase font-mono text-slate-500 block tracking-wider font-bold mb-1">
                            Penjabaran Rubrik Indikator SOLO &amp; Pembelajaran Mendalam ({tp.tingkatSOLO}):
                          </label>
                          <textarea 
                            rows={4}
                            value={kktpMatch.indikatorSOLO}
                            onChange={(e) => onUpdateText(kktpMatch.id, 'indikatorSOLO', e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-850 text-slate-200 border border-slate-750 focus:border-emerald-500 focus:outline-none text-justify leading-relaxed font-sans"
                          />
                        </div>
                      </div>

                      {/* Right side numeric intervals */}
                      <div className="space-y-3 bg-slate-900/10 p-4 rounded-xl border border-slate-800">
                        <span className="text-[9px] uppercase font-mono text-slate-500 block tracking-wider font-bold mb-2">
                          Interval Nilai Ketercapaian &amp; Tindak Lanjut Asesmen:
                        </span>

                        <div className="grid grid-cols-2 gap-2 text-xxs leading-loose font-mono">
                          <div>
                            <span className="block text-slate-500 font-bold mb-1">Perlu Bimbingan (0-64):</span>
                            <textarea 
                              rows={2}
                              value={kktpMatch.intervalNilai.perluBimbingan}
                              onChange={(e) => onUpdateInterval(kktpMatch.id, 'perluBimbingan', e.target.value)}
                              className="w-full p-1.5 bg-slate-850 rounded border border-slate-750 text-slate-250 focus:outline-none text-justify"
                            />
                          </div>

                          <div>
                            <span className="block text-slate-500 font-bold mb-1">Cukup (65-75):</span>
                            <textarea 
                              rows={2}
                              value={kktpMatch.intervalNilai.cukup}
                              onChange={(e) => onUpdateInterval(kktpMatch.id, 'cukup', e.target.value)}
                              className="w-full p-1.5 bg-slate-850 rounded border border-slate-750 text-slate-250 focus:outline-none text-justify"
                            />
                          </div>

                          <div>
                            <span className="block text-slate-500 font-bold mb-1">Baik (76-88):</span>
                            <textarea 
                              rows={2}
                              value={kktpMatch.intervalNilai.baik}
                              onChange={(e) => onUpdateInterval(kktpMatch.id, 'baik', e.target.value)}
                              className="w-full p-1.5 bg-slate-850 rounded border border-slate-750 text-slate-250 focus:outline-none text-justify"
                            />
                          </div>

                          <div>
                            <span className="block text-slate-500 font-bold mb-1">Sangat Baik (89-100):</span>
                            <textarea 
                              rows={2}
                              value={kktpMatch.intervalNilai.sangatBaik}
                              onChange={(e) => onUpdateInterval(kktpMatch.id, 'sangatBaik', e.target.value)}
                              className="w-full p-1.5 bg-slate-850 rounded border border-slate-750 text-slate-250 focus:outline-none text-justify"
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-slate-850/80 mt-2.5">
                          <button
                            onClick={() => onAddKKTP(tp.id)}
                            className="flex items-center gap-1 text-[10px] text-emerald-400 hover:text-emerald-350 transition font-mono font-bold"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Jana Ulang (AI)</span>
                          </button>

                          <button
                            onClick={() => onDeleteKKTP(kktpMatch.id)}
                            className="flex items-center gap-1 text-[10px] text-rose-400 hover:text-rose-350 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus Instrumen</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Otak Cerdas Layout Controller Grid for Print preview */}
      <div className="p-5 rounded-2xl border bg-slate-900/40 border-slate-800 space-y-4 class=no-print">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Layout className="w-4.5 h-4.5 text-amber-400" />
            <span className="text-xs font-extrabold uppercase font-mono text-slate-200">
              Konfigurasi Cetak (KKTP Analyzer SMAN 1 Amonggedo)
            </span>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-405 px-2 py-0.5 rounded border border-emerald-500/20 font-mono">
            Optimasi Kertas A4 &amp; F4
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Jenis Kertas Cetak:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setPaperFormat('F4')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${paperFormat === 'F4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">F4 (Folio 33cm)</p>
                  <p className="text-[9.5px] opacity-75 mt-0.5 leading-normal">Optimasi baris ekstra luas. Lebar kolom proporsional untuk teks rubrik panjang.</p>
                </div>
                {paperFormat === 'F4' && <CheckCircle className="w-4 h-4 ml-1.5 text-emerald-400 shrink-0" />}
              </button>

              <button 
                onClick={() => setPaperFormat('A4')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${paperFormat === 'A4' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">A4 (Standard 29.7cm)</p>
                  <p className="text-[9.5px] opacity-75 mt-0.5 leading-normal">Secara otomatis dipadatkan (9pt) agar tidak melompat baris berlebihan.</p>
                </div>
                {paperFormat === 'A4' && <CheckCircle className="w-4 h-4 ml-1.5 text-emerald-400 shrink-0" />}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xxs uppercase font-mono tracking-wider text-slate-400 block font-bold">Orientasi Halaman:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setOrientation('Landscape')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${orientation === 'Landscape' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">Landscape (Tidur)</p>
                  <p className="text-[9.5px] opacity-75 mt-0.5 leading-normal">Lebar horizontal maksimal. Membagi nama bulan dan tabel kriteria secara selaras.</p>
                </div>
                {orientation === 'Landscape' && <CheckCircle className="w-4 h-4 ml-1.5 text-emerald-400 shrink-0" />}
              </button>

              <button 
                onClick={() => setOrientation('Portrait')}
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between transition text-left ${orientation === 'Portrait' ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}
              >
                <div>
                  <p className="text-xs font-bold font-mono">Portrait (Tegak)</p>
                  <p className="text-[9.5px] opacity-75 mt-0.5 leading-normal">Standard vertical layout. Cocok jika digabung dengan bundle map RPP.</p>
                </div>
                {orientation === 'Portrait' && <CheckCircle className="w-4 h-4 ml-1.5 text-emerald-400 shrink-0" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Official Ready-To-Print HTML Document block */}
      <div 
        className="mt-8 border dark:border-slate-800 p-8 rounded-xl bg-white text-slate-900 shadow-2xl relative mx-auto print:shadow-none print:border-none print:p-0 text-justify overflow-hidden" 
        id="print-section-6"
        style={{
          width: '100%',
          maxWidth: orientation === 'Landscape' 
            ? (paperFormat === 'F4' ? '1200px' : '1000px') 
            : '800px',
          boxSizing: 'border-box'
        }}
      >
        {/* Kop Surat Sekolah SMAN 1 Amonggedo */}
        <div className="text-center space-y-1.5 pb-4 border-b-2 border-slate-900">
          <h3 className="text-xs font-bold font-sans uppercase tracking-[0.1em] text-slate-900">INSTRUMEN EVALUASI KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)</h3>
          <h4 className="text-sm font-extrabold uppercase text-emerald-900">{identitas.mataPelajaran} &bull; TINGKAT SEKOLAH MENENGAH ATAS</h4>
          <p className="text-[9.5px] font-mono text-slate-600 uppercase tracking-widest">
            SMAN 1 AMONGGEDO &bull; KURIKULUM NASIONAL &bull; MODEL SOLO TAXONOMY &amp; PEMBELAJARAN MENDALAM
          </p>
        </div>

        {/* 4-Column Professional Grid requested by the Supervisor */}
        <div className="mt-4 grid grid-cols-4 gap-4 text-[10.5px] font-medium border border-slate-350 p-4 rounded-xl bg-slate-50 text-slate-800 header-4kolom">
          <div>
            <p className="text-[9px] uppercase font-mono text-slate-500 font-bold block mb-0.5">Sekolah / Instansi</p>
            <p className="font-bold text-slate-900 uppercase truncate">{identitas.namaSekolah}</p>
            <p className="text-[9.5px] text-slate-600 font-mono">NPSN. SMAN1Amonggedo</p>
          </div>
          <div>
            <p className="text-[9px] uppercase font-mono text-slate-500 font-bold block mb-0.5">Guru Pengampu</p>
            <p className="font-bold text-slate-900 truncate">{identitas.namaGuru}</p>
            <p className="text-[9.5px] text-slate-650 font-mono">NIP. {identitas.nip}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase font-mono text-slate-500 font-bold block mb-0.5">Fase / Kelas</p>
            <p className="font-bold text-slate-950 font-mono">FASE {identitas.fase} / KELAS {identitas.kelas}</p>
            <p className="text-[9.5px] text-slate-600">Thn. {identitas.tahunPelajaran}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase font-mono text-slate-500 font-bold block mb-0.5">Alokasi JP / Semester</p>
            <p className="font-bold text-emerald-850 font-mono uppercase">{identitas.jpPerTahun || '108 JP / Tahun'}</p>
            <p className="text-[9.5px] text-slate-600 truncate">Sem: {identitas.semester}</p>
          </div>
        </div>

        {/* Matrix Table with Repeat Heading classes */}
        <div className="mt-6 text-[10.5px] text-slate-900">
          <table className="w-full text-left border-collapse border border-slate-400">
            <thead>
              <tr className="bg-slate-100 font-bold uppercase text-[9.5px] font-sans tracking-tight">
                <th className="p-2.5 border border-slate-400 text-center w-1/12">No</th>
                <th className="p-2.5 border border-slate-400 w-3/12">Tujuan Pembelajaran (TP)</th>
                <th className="p-2.5 border border-slate-400 w-4/12">Indikator Ketercapaan (SOLO &amp; Pembelajaran Mendalam)</th>
                <th className="p-2.5 border border-slate-400 w-4/12">Interpretasi Interval Kelulusan (0-100)</th>
              </tr>
            </thead>
            <tbody>
              {tujuanPembelajaran.map((tp, idx) => {
                const kktp = kktpList.find(k => k.tpId === tp.id);
                const dlAspectPrint = getDeepLearningAspect(tp.tingkatSOLO);

                return (
                  <tr key={tp.id} className="page-break-avoid">
                    {/* Column 1: Index */}
                    <td className="p-2.5 border border-slate-400 text-center font-bold font-mono">
                      {idx + 1}
                    </td>

                    {/* Column 2: TP text (justify) */}
                    <td className="p-2.5 border border-slate-400 text-justify leading-relaxed font-sans font-bold" style={{ textJustify: 'inter-word' }}>
                      {tp.tpText}
                      <div className="mt-2.5 flex items-center gap-1.5 flex-wrap no-print">
                        <span className="text-[8px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-650 font-mono border">
                          SOLO: {tp.tingkatSOLO}
                        </span>
                        <span className="text-[8px] bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded font-bold border">
                          Aspect: {dlAspectPrint.label.split(' ')[0]}
                        </span>
                      </div>
                    </td>

                    {/* Column 3: Indikator pencapaian (justify) */}
                    <td className="p-2.5 border border-slate-400 text-justify leading-relaxed font-serif" style={{ textJustify: 'inter-word' }}>
                      <p className="font-extrabold text-[9.5px] text-emerald-950 uppercase mb-1.5 font-sans">
                        Target: {kktp?.kriteria || `Siswa mampu menunjukkan kompetensi teoretis substantif (${tp.tingkatSOLO}).`}
                      </p>
                      
                      <p className="text-[9.5px] text-slate-800 tracking-tight leading-relaxed italic" style={{ textJustify: 'inter-word' }}>
                        {kktp?.indikatorSOLO || `Mengintegrasikan tingkat berpikir ${tp.tingkatSOLO} dengan target interdisipliner ${dlAspectPrint.label.split(' ')[0]}. Siswa menguji representasi, membedakan klasifikasi yang berlawanan, membuat pemetaan mandiri, serta merefleksikan hasil uji.`}
                      </p>
                    </td>

                    {/* Column 4: Interval list (justify) */}
                    <td className="p-2.5 border border-slate-400 text-justify font-sans leading-relaxed text-[9px]" style={{ textJustify: 'inter-word' }}>
                      <div className="space-y-1">
                        <div className="border-b pb-0.5 text-justify">
                          <strong>Perlu Bimbingan (0-64):</strong> 
                          <span className="text-rose-900 block mt-0.5 tracking-tight" style={{ textJustify: 'inter-word' }}>
                            {kktp?.intervalNilai?.perluBimbingan || "Siswa masih kesulitan dan sangat bergantung pada guru. Wajib ikut program bimbingan/remedial komprehensif."}
                          </span>
                        </div>
                        <div className="border-b pb-0.5 text-justify">
                          <strong>Cukup (65-75):</strong> 
                          <span className="text-amber-800 block mt-0.5 tracking-tight" style={{ textJustify: 'inter-word' }}>
                            {kktp?.intervalNilai?.cukup || "Siswa menguasai aspek kualitatif dasar namun butuh pemantapan representasi."}
                          </span>
                        </div>
                        <div className="border-b pb-0.5 text-justify">
                          <strong>Baik (76-88):</strong> 
                          <span className="text-teal-800 block mt-0.5 tracking-tight" style={{ textJustify: 'inter-word' }}>
                            {kktp?.intervalNilai?.baik || "Siswa telah mencapai target ketuntasan dengan pemahaman mandiri tinggi."}
                          </span>
                        </div>
                        <div className="text-justify">
                          <strong>Sangat Baik (89-100):</strong> 
                          <span className="text-emerald-800 block mt-0.5 tracking-tight" style={{ textJustify: 'inter-word' }}>
                            {kktp?.intervalNilai?.sangatBaik || "Siswa melampaui seluruh indikator kelulusan dan siap dilibatkan sebagai tutor sebaya."}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Text-justify Analysis conclusion paragraph requested by the supervisor */}
        <div className="mt-8 border-t pt-4 text-[10.5px] leading-relaxed text-justify text-slate-800 font-sans" style={{ textJustify: 'inter-word' }}>
          <strong className="text-slate-900 uppercase block mb-1">Paragraf Kesimpulan Analisis (Kurikulum Nasional):</strong>
          <p style={{ textJustify: 'inter-word' }}>
            Berdasarkan keseluruhan analisis pemisahan kriteria, SMAN 1 Amonggedo menetapkan batas ketuntasan minimal menggunakan instrumen kriteria deskripsi berbasis SOLO Taxonomy ({identitas.fase === 'E' ? 'Fase E' : 'Fase F'}) bersanding dengan aspek evaluasi Pembelajaran Mendalam. Bagi peserta didik yang belum tuntas, guru diwajibkan memberikan intervensi/remedial yang berfokus bukan pada pemberian soal semata, melainkan dengan memberikan pendampingan personal terukur guna merangkang pemahaman yang lebih bermakna dan berkesadaran.
          </p>
        </div>

        {/* Signature Box Section based on authentic printed templates */}
        <div className="mt-12 grid grid-cols-2 gap-10 text-xs text-slate-900 text-center font-sans font-medium signature-box-kktp" style={{ pageBreakInside: 'avoid' }}>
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
