import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Calendar, 
  Printer, 
  Settings, 
  Check, 
  Trash2, 
  Plus, 
  Sliders, 
  ChevronDown, 
  ChevronUp, 
  Save, 
  HelpCircle,
  FileText,
  MousePointerClick,
  Paintbrush,
  Sparkles,
  RefreshCw,
  FileDown
} from 'lucide-react';
import { TPItem, SchoolIdentity, AlokasiWaktuPendidikan, ProtaItem, PromesItem } from '../types';
import { exportToWord, printElement } from '../utils';

interface ProtaPromesProps {
  identitas: SchoolIdentity;
  tujuanPembelajaran: TPItem[];
  alokasiWaktu: AlokasiWaktuPendidikan;
  protaList: ProtaItem[];
  promesList: PromesItem[];
  activeStep: number; // 5 for Prota, 6 for Promes
  onUpdatePromes: (tpId: string, bulanIdx: number, mingguKe: number, checked: boolean) => void;
  onBulkUpdatePromes?: (newPromesList: PromesItem[]) => void;
  onUpdateTP?: (tpId: string, field: keyof TPItem, val: any) => void;
  onIdentitasChange?: (field: keyof SchoolIdentity, val: string) => void;
}

interface ProtaGroup {
  semester: 'Ganjil' | 'Genap';
  lingkupMateri: string;
  tps: TPItem[];
  totalJP: number;
}

const computeDefaultShading = (alokasiWaktu: AlokasiWaktuPendidikan): Record<string, { type: 'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur', label: string }> => {
  const shading: Record<string, { type: 'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur', label: string }> = {};

  if (alokasiWaktu && alokasiWaktu.bulanGanjil) {
    alokasiWaktu.bulanGanjil.forEach((bul, idx) => {
      const total = bul.mingguTotal;
      const efektif = bul.mingguEfektif;
      if (efektif < total) {
        const activities = (alokasiWaktu.kegiatanGanjil || []).filter(
          act => act.bulan.toLowerCase() === bul.namaBulan.toLowerCase()
        );
        const items: { label: string; type: 'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur' }[] = [];
        activities.forEach(act => {
          let type: 'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur' = 'libur';
          const lowerLabel = act.kegiatan.toLowerCase();
          if (lowerLabel.includes('remedial') || lowerLabel.includes('pengayaan')) {
            type = 'remedial';
          } else if (lowerLabel.includes('asesmen') || lowerLabel.includes('sumatif') || lowerLabel.includes('ujian') || lowerLabel.includes('ulangan') || lowerLabel.includes('rapor')) {
            type = 'asesmen-tengah-akhir';
          } else if (lowerLabel.includes('formatif')) {
            type = 'asesmen-tp';
          } else {
            type = 'libur';
          }
          for (let i = 0; i < act.minggu; i++) {
            items.push({ label: act.kegiatan, type });
          }
        });
        const numNonEfektif = total - efektif;
        while (items.length < numNonEfektif) {
          items.push({ label: "Kegiatan Non-Efektif", type: "libur" });
        }
        for (let i = 0; i < numNonEfektif; i++) {
          shading[`${idx}-${i + 1}`] = items[i];
        }
      }
    });
  }

  if (alokasiWaktu && alokasiWaktu.bulanGenap) {
    alokasiWaktu.bulanGenap.forEach((bul, idx) => {
      const total = bul.mingguTotal;
      const efektif = bul.mingguEfektif;
      const semesterOffset = idx + 6;
      if (efektif < total) {
        const activities = (alokasiWaktu.kegiatanGenap || []).filter(
          act => act.bulan.toLowerCase() === bul.namaBulan.toLowerCase()
        );
        const items: { label: string; type: 'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur' }[] = [];
        activities.forEach(act => {
          let type: 'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur' = 'libur';
          const lowerLabel = act.kegiatan.toLowerCase();
          if (lowerLabel.includes('remedial') || lowerLabel.includes('pengayaan')) {
            type = 'remedial';
          } else if (lowerLabel.includes('asesmen') || lowerLabel.includes('sumatif') || lowerLabel.includes('ujian') || lowerLabel.includes('ulangan') || lowerLabel.includes('rapor')) {
            type = 'asesmen-tengah-akhir';
          } else if (lowerLabel.includes('formatif')) {
            type = 'asesmen-tp';
          } else {
            type = 'libur';
          }
          for (let i = 0; i < act.minggu; i++) {
            items.push({ label: act.kegiatan, type });
          }
        });
        const numNonEfektif = total - efektif;
        while (items.length < numNonEfektif) {
          items.push({ label: "Kegiatan Non-Efektif", type: "libur" });
        }

        if (bul.namaBulan === "Februari") {
          shading[`${semesterOffset}-3`] = items[0] || { label: "Libur Awal Puasa", type: "libur" };
        } else if (bul.namaBulan === "Maret") {
          for (let i = 0; i < numNonEfektif; i++) {
            shading[`${semesterOffset}-${3 + i}`] = items[i] || { label: "Libur Idul Fitri", type: "libur" };
          }
        } else {
          for (let i = 0; i < numNonEfektif; i++) {
            shading[`${semesterOffset}-${i + 1}`] = items[i];
          }
        }
      }
    });
  }

  return shading;
};

export default function ProtaPromes({
  identitas,
  tujuanPembelajaran,
  alokasiWaktu,
  protaList,
  promesList,
  activeStep,
  onUpdatePromes,
  onBulkUpdatePromes,
  onUpdateTP,
  onIdentitasChange
}: ProtaPromesProps) {

  // Active sub-tab for Promes: 'ganjil' for Semester 1, 'genap' for Semester 2
  const [activePromesSubTab, setActivePromesSubTab] = useState<'ganjil' | 'genap'>('ganjil');

  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  // Shading tool state (removed P5, added standard formats)
  const [selectedPaintTool, setSelectedPaintTool] = useState<'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur' | null>(null);

  // Column formatting state (maps: "bulanIdx-mingguKe" -> custom shading config)
  const [columnShading, setColumnShading] = useState<Record<string, { type: 'kbm' | 'asesmen-tp' | 'asesmen-tengah-akhir' | 'remedial' | 'libur', label: string }>>(() => {
    const saved = localStorage.getItem('promes_column_shading');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    // High-fidelity dynamic pre-seed from alokasiWaktu!
    return computeDefaultShading(alokasiWaktu);
  });

  useEffect(() => {
    localStorage.setItem('promes_column_shading', JSON.stringify(columnShading));
  }, [columnShading]);

  // Synchronizes the shading map from the calendar analysis (Dokumen 4)
  const syncShadingWithAlokasiWaktu = () => {
    const fresh = computeDefaultShading(alokasiWaktu);
    setColumnShading(fresh);
  };

  // Automated Linear Sequence Matrix Mapping algorithm
  const handleAutoDistributeJP = () => {
    if (!onBulkUpdatePromes) {
      alert("Fungsi pembaruan tidak terpasang.");
      return;
    }

    const jamPerMinggu = alokasiWaktu.jamPerMinggu || 3;
    const isGanjil = activePromesSubTab === 'ganjil';

    // 1. Get all available effective weeks sequentially
    const effectiveWeeks: { bIdx: number; mIdx: number }[] = [];
    if (isGanjil) {
      if (!alokasiWaktu.bulanGanjil || alokasiWaktu.bulanGanjil.length === 0) {
        alert("Data kalender pendidikan Semester Ganjil tidak ditemukan.");
        return;
      }
      alokasiWaktu.bulanGanjil.forEach((bul, bIdx) => {
        for (let mIdx = 0; mIdx < bul.mingguTotal; mIdx++) {
          const key = `${bIdx}-${mIdx + 1}`;
          if (!columnShading[key]) {
            effectiveWeeks.push({ bIdx, mIdx: mIdx + 1 });
          }
        }
      });
    } else {
      if (!alokasiWaktu.bulanGenap || alokasiWaktu.bulanGenap.length === 0) {
        alert("Data kalender pendidikan Semester Genap tidak ditemukan.");
        return;
      }
      alokasiWaktu.bulanGenap.forEach((bul, bIdx) => {
        const globalBIdx = bIdx + 6;
        for (let mIdx = 0; mIdx < bul.mingguTotal; mIdx++) {
          const key = `${globalBIdx}-${mIdx + 1}`;
          if (!columnShading[key]) {
            effectiveWeeks.push({ bIdx: globalBIdx, mIdx: mIdx + 1 });
          }
        }
      });
    }

    const subjectTps = isGanjil ? ganjilTps : genapTps;
    if (subjectTps.length === 0) {
      alert("Tidak ada Tujuan Pembelajaran yang ditemukan untuk semester ini.");
      return;
    }

    if (effectiveWeeks.length === 0) {
      alert("Tidak ada minggu efektif yang terdeteksi. Silakan hubungkan kalender pendidikan (Dokumen 4) terlebih dahulu.");
      return;
    }

    // 2. Clear current semester's distribution items while preserving other semesters'
    const newPromesList: PromesItem[] = promesList.filter(p => {
      const tp = tujuanPembelajaran.find(t => t.id === p.tpId);
      if (!tp) return false;
      return isGanjil ? tp.semester === 'Genap' : tp.semester === 'Ganjil';
    });

    // 3. Sequentially map each TP's required weeks into the sequence of effective weeks
    let weekCursor = 0;
    subjectTps.forEach(tp => {
      const targetJP = tp.alokasiWaktu || 0;
      const neededWeeks = Math.ceil(targetJP / jamPerMinggu) || 1; // default to at least 1 week
      
      const weeksForThisTP: { bulanIdx: number; mingguKe: number; terisi: boolean }[] = [];
      for (let i = 0; i < neededWeeks; i++) {
        if (weekCursor < effectiveWeeks.length) {
          const w = effectiveWeeks[weekCursor];
          weeksForThisTP.push({
            bulanIdx: w.bIdx,
            mingguKe: w.mIdx,
            terisi: true
          });
          weekCursor++;
        }
      }

      newPromesList.push({
        tpId: tp.id,
        mingguMap: weeksForThisTP
      });
    });

    onBulkUpdatePromes(newPromesList);
    alert(`Berhasil mendistribusikan JP untuk Semester ${isGanjil ? '1 (Ganjil)' : '2 (Genap)'} secara otomatis!\nTotal ${subjectTps.length} TP terdistribusi pada ${weekCursor} minggu efektif.`);
  };

  const handleCellShadingToggle = (bulanIdx: number, mingguKe: number) => {
    if (!selectedPaintTool) return;
    const key = `${bulanIdx}-${mingguKe}`;
    if (selectedPaintTool === 'kbm') {
      const newShading = { ...columnShading };
      delete newShading[key];
      setColumnShading(newShading);
    } else {
      let label = "Kegiatan";
      if (selectedPaintTool === 'asesmen-tp') label = "Asesmen Harian/TP";
      if (selectedPaintTool === 'asesmen-tengah-akhir') label = "Pekan Asesmen";
      if (selectedPaintTool === 'remedial') label = "Remedial PAS";
      if (selectedPaintTool === 'libur') label = "Libur Semester/Hari Besar";

      setColumnShading(prev => ({
        ...prev,
        [key]: { type: selectedPaintTool, label }
      }));
    }
  };

  const handleUpdateColumnLabel = (key: string, newLabel: string) => {
    if (columnShading[key]) {
      setColumnShading(prev => ({
        ...prev,
        [key]: { ...prev[key], label: newLabel }
      }));
    }
  };

  // Grouping function: divides the database TPs of each semester by 'lingkupMateri' (topic names)
  const getProtaGroups = (): ProtaGroup[] => {
    const groups: ProtaGroup[] = [];
    
    // 1. Ganjil Groups (Semester 1)
    const ganjilTpList = tujuanPembelajaran.filter(t => t.semester === 'Ganjil');
    const ganjilTopicsUnique: string[] = [];
    ganjilTpList.forEach(tp => {
      const topicName = tp.lingkupMateri || "Hakekat Kimia";
      if (!ganjilTopicsUnique.includes(topicName)) {
        ganjilTopicsUnique.push(topicName);
      }
    });

    ganjilTopicsUnique.forEach(topic => {
      const list = ganjilTpList.filter(tp => (tp.lingkupMateri || "Hakekat Kimia") === topic);
      if (list.length > 0) {
        groups.push({
          semester: 'Ganjil',
          lingkupMateri: topic,
          tps: list,
          totalJP: list.reduce((acc, t) => acc + (t.alokasiWaktu || 0), 0)
        });
      }
    });

    // 2. Genap Groups (Semester 2)
    const genapTpList = tujuanPembelajaran.filter(t => t.semester === 'Genap');
    const genapTopicsUnique: string[] = [];
    genapTpList.forEach(tp => {
      const topicName = tp.lingkupMateri || "Hakekat Kimia"; // default chemistry
      if (!genapTopicsUnique.includes(topicName)) {
        genapTopicsUnique.push(topicName);
      }
    });

    genapTopicsUnique.forEach(topic => {
      const list = genapTpList.filter(tp => (tp.lingkupMateri || "Hakekat Kimia") === topic);
      if (list.length > 0) {
        groups.push({
          semester: 'Genap',
          lingkupMateri: topic,
          tps: list,
          totalJP: list.reduce((acc, t) => acc + (t.alokasiWaktu || 0), 0)
        });
      }
    });

    return groups;
  };

  const protaGroups = getProtaGroups();
  const ganjilGroups = protaGroups.filter(g => g.semester === 'Ganjil');
  const genapGroups = protaGroups.filter(g => g.semester === 'Genap');

  // Handle mass rename of lingkupMateri for a dynamic group
  const handleTopicRename = (oldTopic: string, newTopic: string) => {
    if (!onUpdateTP) return;
    tujuanPembelajaran.forEach(tp => {
      const currentTopic = tp.lingkupMateri || "Hakekat Kimia";
      if (currentTopic === oldTopic) {
        onUpdateTP(tp.id, 'lingkupMateri', newTopic);
      }
    });
  };

  const handlePrintProta = () => {
    const printStyle = document.createElement('style');
    printStyle.innerHTML = `
      @media print {
        @page {
          size: portrait;
          margin: 15mm 15mm 15mm 30mm; /* Binding margin kiri 30mm */
        }
        body {
          background-color: white !important;
          color: black !important;
        }
        body > div:not(#print-wrapper-prota) {
          display: none !important;
        }
        #print-wrapper-prota {
          display: block !important;
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          background: white !important;
          color: black !important;
          padding: 0 !important;
          margin: 0 !important;
          font-family: Arial, "Helvetica Neue", Helvetica, sans-serif !important;
        }
        .no-print {
          display: none !important;
        }
        .signature-block {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        table {
          width: 100% !important;
          border-collapse: collapse !important;
        }
        th, td {
          border: 1px solid #000000 !important;
          color: #000000 !important;
          padding: 6px !important;
        }
      }
    `;
    document.head.appendChild(printStyle);
    window.print();
    document.head.removeChild(printStyle);
  };

  const handlePrintPromesGanjil = () => {
    const printStyle = document.createElement('style');
    printStyle.innerHTML = `
      @media print {
        @page {
          size: landscape;
          margin: 10mm 10mm 10mm 30mm; /* Binding margin kiri 30mm */
        }
        body {
          background-color: white !important;
          color: black !important;
        }
        body > div:not(#print-wrapper-promes-ganjil) {
          display: none !important;
        }
        #print-wrapper-promes-ganjil {
          display: block !important;
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          background: white !important;
          color: black !important;
          padding: 0 !important;
          margin: 0 !important;
          font-family: Arial, sans-serif !important;
        }
        .no-print {
          display: none !important;
        }
        .signature-block {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        table {
          width: 100% !important;
          border-collapse: collapse !important;
        }
        th, td {
          border: 1px solid #000000 !important;
          color: #000000 !important;
        }
        .shaded-cell-print {
          background-color: #334155 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-rose-500-print {
          background-color: #ef4444 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-orange-200-print {
          background-color: #fed7aa !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-emerald-300-print {
          background-color: #6ee7b7 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-emerald-100-print {
          background-color: #d1fae5 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-slate-300-print {
          background-color: #cbd5e1 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    `;
    document.head.appendChild(printStyle);
    window.print();
    document.head.removeChild(printStyle);
  };

  const handlePrintPromesGenap = () => {
    const printStyle = document.createElement('style');
    printStyle.innerHTML = `
      @media print {
        @page {
          size: landscape;
          margin: 10mm 10mm 10mm 30mm; /* Binding margin kiri 30mm */
        }
        body {
          background-color: white !important;
          color: black !important;
        }
        body > div:not(#print-wrapper-promes-genap) {
          display: none !important;
        }
        #print-wrapper-promes-genap {
          display: block !important;
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          background: white !important;
          color: black !important;
          padding: 0 !important;
          margin: 0 !important;
          font-family: Arial, sans-serif !important;
        }
        .no-print {
          display: none !important;
        }
        .signature-block {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        table {
          width: 100% !important;
          border-collapse: collapse !important;
        }
        th, td {
          border: 1px solid #000000 !important;
          color: #000000 !important;
        }
        .shaded-cell-print {
          background-color: #334155 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-rose-500-print {
          background-color: #ef4444 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-orange-200-print {
          background-color: #fed7aa !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-emerald-300-print {
          background-color: #6ee7b7 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-emerald-100-print {
          background-color: #d1fae5 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .bg-slate-300-print {
          background-color: #cbd5e1 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    `;
    document.head.appendChild(printStyle);
    window.print();
    document.head.removeChild(printStyle);
  };

  const ganjilBulans = alokasiWaktu.bulanGanjil;
  const genapBulans = alokasiWaktu.bulanGenap;

  // Helpers to fetch shading and colors
  const getShadingClass = (bulanIdx: number, mingguKe: number) => {
    const config = columnShading[`${bulanIdx}-${mingguKe}`];
    if (!config) return '';
    switch (config.type as string) {
      case 'libur': return 'bg-rose-500/80 hover:bg-rose-500 bg-rose-500-print text-white';
      case 'p5':
      case 'asesmen-tp': return 'bg-emerald-100 hover:bg-emerald-200 bg-emerald-100-print text-emerald-900';
      case 'asesmen-tengah-akhir': return 'bg-emerald-300/90 hover:bg-emerald-400 bg-emerald-300-print text-emerald-950';
      case 'remedial': return 'bg-slate-300/90 hover:bg-slate-400 bg-slate-300-print text-slate-900';
      default: return '';
    }
  };

  // Render Section 5: Program Tahunan (PROTA)
  if (activeStep === 5) {
    return (
      <div className="space-y-6 animate-fadeIn">
        
        {/* Step Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/40">
          <div>
            <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-2 font-mono">
              <Award className="w-5 h-5 text-amber-500 animate-pulse" />
              DOKUMEN 5: PROGRAM TAHUNAN (PROTA)
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 max-w-xl leading-relaxed text-justify">
              Program tahunan otomatis merangkum semua materi yang diinput pada Dokumen 3 (Analisis CP) ke dalam format dokumen Kurikulum Nasional yang disahkan oleh SMAN 1 Amonggedo.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsEditMode(!isEditMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold font-mono border transition-all cursor-pointer ${
                isEditMode 
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30' 
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              {isEditMode ? 'Kunci Mode Edit' : 'Edit Topik & JP PROTA'}
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => exportToWord('print-wrapper-prota', 'Program_Tahunan')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] font-bold font-mono transition-all shadow-lg shadow-blue-950/20 cursor-pointer animate-fadeIn"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Download DOCX</span>
              </button>
              <button
                onClick={() => {
                  alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
                  printElement('print-wrapper-prota', 'Program_Tahunan');
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[11px] font-bold font-mono transition-all shadow-lg shadow-rose-950/20 cursor-pointer animate-fadeIn"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                onClick={() => printElement('print-wrapper-prota', 'Program_Tahunan')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold font-mono transition-all shadow-lg shadow-emerald-950/20 cursor-pointer animate-fadeIn"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dual Pane Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* L. PANEL EDITOR Controls (Shown only on screen) */}
          <div className="xl:col-span-4 space-y-6 print:hidden">
            
            {/* 1. Admin / Penandatangan Parameters Box */}
            <div className="bg-slate-900/30 border border-slate-800 p-4.5 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold text-slate-200">
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>Pengaturan Penandatanganan</span>
              </div>
              
              <div className="space-y-3.5 text-xs text-slate-350 p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                 <p className="text-[10px] text-slate-400">Pengaturan Identitas Instansi dan Format Tanda Tangan kini terpusat. Silakan buka menu <strong className="text-emerald-400">Profil Sekolah & Guru</strong> untuk mengubah penempatan nama lengkap, NIP, dan keterangan validasi format dokumen.</p>
              </div>
            </div>

            {/* 2. Topik & Alokasi JP Matrix Config Box */}
            <div className="bg-slate-900/30 border border-slate-800 p-4.5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Daftar Topik & JP TP</span>
                </span>
                <span className="text-[10px] bg-slate-800 rounded px-1.5 font-mono py-0.5 text-slate-400">
                  {protaGroups.length} Topik
                </span>
              </div>

              {!isEditMode ? (
                <div className="bg-emerald-900/10 border border-emerald-950/20 p-3 rounded-xl text-[11px] text-slate-405 leading-relaxed text-justify flex gap-2">
                  <HelpCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <p className="text-slate-400">
                    Gunakan tombol <strong className="text-amber-400">Edit Topik & JP PROTA</strong> di atas untuk memodifikasi teks kompetensi, bobot jam pelajaran, atau mengganti pengelompokan lingkup materi secara fungsional.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800 text-slate-300">
                  {protaGroups.map((group, groupIdx) => (
                    <div key={group.lingkupMateri + groupIdx} className="bg-slate-950/45 p-3 rounded-xl border border-slate-850 space-y-3">
                      
                      {/* Topic Header Rename row */}
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-teal-400 font-mono">
                          Topik {groupIdx + 1} ({group.semester})
                        </label>
                        <input 
                          type="text"
                          value={group.lingkupMateri}
                          onChange={(e) => handleTopicRename(group.lingkupMateri, e.target.value)}
                          placeholder="Nama lingkup materi"
                          className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs font-semibold text-slate-200 focus:outline-none"
                        />
                      </div>

                      {/* Elements inside Topic */}
                      <div className="space-y-2">
                        <p className="text-[9px] font-mono uppercase text-slate-500 tracking-wide">
                          Butir-butir TP & Jam Pelajaran (JP)
                        </p>
                        {group.tps.map((tp, tpIdx) => (
                          <div key={tp.id} className="p-2 border border-slate-900 bg-slate-900/30 rounded space-y-1">
                            <div className="flex justify-between items-center text-[10px] font-bold font-mono">
                              <span className="text-slate-400">TP {groupIdx + 1}.{tpIdx + 1}</span>
                              <div className="flex items-center gap-1">
                                <input 
                                  type="number"
                                  value={tp.alokasiWaktu ?? 0}
                                  onChange={(e) => onUpdateTP && onUpdateTP(tp.id, 'alokasiWaktu', Math.max(0, parseInt(e.target.value) || 0))}
                                  className="w-12 text-center text-xs bg-slate-950 border border-slate-800 text-emerald-400 p-0.5 font-bold focus:outline-none"
                                />
                                <span className="text-slate-500 text-[9px]">JP</span>
                              </div>
                            </div>
                            <textarea
                              rows={2}
                              value={tp.tpText}
                              onChange={(e) => onUpdateTP && onUpdateTP(tp.id, 'tpText', e.target.value)}
                              className="w-full bg-slate-900/60 border-none outline-none text-[10.5px] leading-snug text-slate-350 p-1 rounded resize-none"
                            />
                          </div>
                        ))}
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

          {/* R. PANEL: PRATINJAU KERTAS A4 (A4 Print Preview Canvas) */}
          <div className="xl:col-span-8 shadow-2xl rounded-2xl overflow-hidden" id="print-wrapper-prota">
            
            {/* Sheet wrapper */}
            <div className="bg-white text-slate-900 p-8 sm:p-12 min-h-[29.7cm] flex flex-col justify-between border border-slate-250 print:border-none print:shadow-none print:p-0 select-text">
              
              <div className="space-y-6 text-justify">
                
                {/* Header Title block */}
                <div className="text-center space-y-1 pb-4 border-b-2 border-slate-850 text-sans">
                  <h2 className="text-base font-extrabold font-sans uppercase tracking-[0.2em] text-center text-slate-900">
                    PROGRAM TAHUNAN (PROTA)
                  </h2>
                  <p className="text-xs font-bold font-sans text-center text-slate-800 uppercase tracking-wider">
                    Tahun Pelajaran {identitas.tahunPelajaran}
                  </p>
                </div>

                {/* Metadata details table */}
                <div className="grid grid-cols-2 gap-8 py-3 text-[10.5px] font-sans border-b border-slate-350 select-text">
                  <div>
                    <table className="w-full text-left">
                      <tbody>
                        <tr>
                          <td className="w-5/12 font-bold py-0.5 text-slate-700">Mata Pelajaran</td>
                          <td className="py-0.5 text-slate-900 font-medium">: {identitas.mataPelajaran}</td>
                        </tr>
                        <tr>
                          <td className="w-5/12 font-bold py-0.5 text-slate-700">Satuan Pendidikan</td>
                          <td className="py-0.5 text-slate-900 font-medium">: {identitas.namaSekolah}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <table className="w-full text-left">
                      <tbody>
                        <tr>
                          <td className="w-5/12 font-bold py-0.5 text-slate-700">Kelas / Fase</td>
                          <td className="py-0.5 text-slate-900 font-medium">: {identitas.kelas} / {identitas.fase}</td>
                        </tr>
                        <tr>
                          <td className="w-5/12 font-bold py-0.5 text-slate-700">Tahun Pelajaran</td>
                          <td className="py-0.5 text-slate-900 font-medium">: {identitas.tahunPelajaran}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Main Table PROTA */}
                <div className="space-y-3">
                  <table className="w-full border-collapse border border-slate-850 text-left">
                    <thead>
                      <tr className="bg-slate-100 font-extrabold uppercase font-sans text-slate-850 border border-slate-850 text-[10px] tracking-tight text-center">
                        <th className="p-2.5 border border-slate-850 w-1/12 text-center text-[10px]">Semester</th>
                        <th className="p-2.5 border border-slate-850 w-7/12 text-left text-[10px]">Alur Tujuan Pembelajaran</th>
                        <th className="p-2.5 border border-slate-850 w-2/12 text-center text-[10px]">Lingkup Materi</th>
                        <th className="p-2.5 border border-slate-850 w-2/12 text-center text-[10px]">Alokasi Waktu (JP)</th>
                      </tr>
                    </thead>
                    <tbody>
                      
                      {/* Ganjil (Semester 1) merged block rows representation */}
                      {ganjilGroups.length === 0 ? (
                        <tr>
                          <td className="p-4 border border-slate-850 text-center text-[10px]" colSpan={4}>
                            Belum ada draf Tujuan Pembelajaran Semester Ganjil terdata
                          </td>
                        </tr>
                      ) : (
                        ganjilGroups.map((group, groupIdx) => {
                          const globalGroupIdx = groupIdx;
                          return (
                            <tr key={'ganjil-' + groupIdx} className="font-sans border border-slate-850">
                              {groupIdx === 0 && (
                                <td 
                                  rowSpan={ganjilGroups.length}
                                  className="border border-slate-850 p-2 text-center font-bold font-sans text-[11px] text-slate-900 align-middle w-1/12 bg-slate-50/50"
                                >
                                  1
                                </td>
                              )}
                              <td className="border border-slate-850 p-3 text-left text-justify font-sans text-[10.5px] text-slate-800 leading-relaxed">
                                <div className="space-y-2 select-text">
                                  {group.tps.map((tp, tpIdx) => (
                                    <p key={tp.id} className="leading-relaxed">
                                      <strong className="text-slate-900">{globalGroupIdx + 1}.{tpIdx + 1}</strong> {tp.tpText}
                                    </p>
                                  ))}
                                </div>
                              </td>
                              <td className="border border-slate-850 p-3 text-center font-sans text-[10.5px] font-semibold text-slate-800">
                                {group.lingkupMateri}
                              </td>
                              <td className="border border-slate-850 p-3 text-center font-mono text-[11px] font-extrabold text-slate-900 select-all">
                                {group.totalJP} JP
                              </td>
                            </tr>
                          );
                        })
                      )}

                      {/* Genap (Semester 2) merged block rows representation */}
                      {genapGroups.length === 0 ? (
                        <tr>
                          <td className="p-4 border border-slate-850 text-center text-[10px]" colSpan={4}>
                            Belum ada draf Tujuan Pembelajaran Semester Genap terdata
                          </td>
                        </tr>
                      ) : (
                        genapGroups.map((group, groupIdx) => {
                          const globalGroupIdx = ganjilGroups.length + groupIdx;
                          return (
                            <tr key={'genap-' + groupIdx} className="font-sans border border-slate-850">
                              {groupIdx === 0 && (
                                <td 
                                  rowSpan={genapGroups.length}
                                  className="border border-slate-850 p-2 text-center font-bold font-sans text-[11px] text-slate-900 align-middle w-1/12 bg-slate-50/50"
                                >
                                  2
                                </td>
                              )}
                              <td className="border border-slate-850 p-3 text-left text-justify font-sans text-[10.5px] text-slate-800 leading-relaxed">
                                <div className="space-y-2 select-text">
                                  {group.tps.map((tp, tpIdx) => (
                                    <p key={tp.id} className="leading-relaxed">
                                      <strong className="text-slate-900">{globalGroupIdx + 1}.{tpIdx + 1}</strong> {tp.tpText}
                                    </p>
                                  ))}
                                </div>
                              </td>
                              <td className="border border-slate-850 p-3 text-center font-sans text-[10.5px] font-semibold text-slate-800">
                                {group.lingkupMateri}
                              </td>
                              <td className="border border-slate-850 p-3 text-center font-mono text-[11px] font-extrabold text-slate-900 select-all">
                                {group.totalJP} JP
                              </td>
                            </tr>
                          );
                        })
                      )}

                      {/* Final Total row in accordance to OCR table exact structure */}
                      <tr className="bg-slate-50/80 font-bold border-2 border-slate-850">
                        <td colSpan={3} className="border border-slate-850 p-3 text-right font-sans text-[10.5px] uppercase font-extrabold text-slate-900 tracking-wider">
                          Jumlah Jam Efektif
                        </td>
                        <td className="border border-slate-850 p-3 text-center font-mono text-[11px] font-extrabold text-slate-900 bg-slate-100 font-mono select-all">
                          {tujuanPembelajaran.reduce((acc, t) => acc + (t.alokasiWaktu || 0), 0)} JP
                        </td>
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* Dynamic Signature Block */}
                <div className="pt-8 grid grid-cols-2 gap-10 text-[10.5px] text-slate-900 text-center font-sans font-medium signature-block">
                  <div className="space-y-12">
                    <div>
                      <p className="invisible">Alignment Spacer</p>
                      <p className="font-medium text-slate-700">Mengetahui,</p>
                      <p className="font-bold">Kepala {identitas.namaSekolah}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold underline text-slate-950">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
                      <p className="text-slate-600 font-mono text-[9px] uppercase tracking-wide">NIP. {identitas.nipValidator || "-"}</p>
                    </div>
                  </div>

                  <div className="space-y-12">
                    <div>
                      <p className="font-medium text-slate-700">{identitas.formatTandaTangan || 'Amonggedo,       Juli 2026'}</p>
                      <p className="font-medium text-slate-700">Guru Mata Pelajaran,</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold underline text-slate-950">{identitas.namaGuru}</p>
                      <p className="text-slate-600 font-mono text-[9px] uppercase tracking-wide font-medium">NIP. {identitas.nip || '198808142024212025'}</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>
    );
  }

  // Active step is PROMES (6)
  const ganjilTps = tujuanPembelajaran.filter(t => t.semester === 'Ganjil');
  const genapTps = tujuanPembelajaran.filter(t => t.semester === 'Genap');

  return (
    <div className="space-y-6 animate-fadeIn text-slate-100">
      
      {/* Promes Parent Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/40">
        <div>
          <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-2 font-mono">
            <Calendar className="w-5 h-5 text-emerald-400" />
            DOKUMEN 6: PROGRAM SEMESTER (PROMES) INDEPENDEN
          </h3>
          <p className="text-[11.5px] text-slate-400 mt-1 max-w-xl leading-relaxed text-justify">
            Sesuai permohonan Bapak/Ibu, Program Semester 1 (Ganjil) dan Semester 2 (Genap) didesain secara <strong className="text-emerald-400">terpisah mandiri</strong> dengan format kolom warna legendaris, JP dalam kotak, dan lembar ttd independen.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              if (activePromesSubTab === 'ganjil') {
                exportToWord('print-wrapper-promes-ganjil', 'Program_Semester_1_Ganjil');
              } else {
                exportToWord('print-wrapper-promes-genap', 'Program_Semester_2_Genap');
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] font-bold font-mono transition-all shadow-lg shadow-blue-950/20 cursor-pointer animate-fadeIn"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Download DOCX</span>
          </button>
          <button
            onClick={() => {
              alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
              if (activePromesSubTab === 'ganjil') {
                printElement('print-wrapper-promes-ganjil', 'Program_Semester_1_Ganjil', { landscape: true });
              } else {
                printElement('print-wrapper-promes-genap', 'Program_Semester_2_Genap', { landscape: true });
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[11px] font-bold font-mono transition-all shadow-lg shadow-rose-950/20 cursor-pointer animate-fadeIn"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
          <button
            onClick={() => {
              if (activePromesSubTab === 'ganjil') {
                printElement('print-wrapper-promes-ganjil', 'Program_Semester_1_Ganjil', { landscape: true });
              } else {
                printElement('print-wrapper-promes-genap', 'Program_Semester_2_Genap', { landscape: true });
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold font-mono transition-all shadow-lg shadow-emerald-950/20 cursor-pointer animate-fadeIn"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Main Semester selector buttons */}
      <div className="flex border-b border-slate-850 gap-2">
        <button
          onClick={() => setActivePromesSubTab('ganjil')}
          className={`px-4 py-2.5 text-xs font-bold font-mono rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-t border-x ${
            activePromesSubTab === 'ganjil' 
              ? 'bg-slate-900 border-slate-800 text-emerald-450 border-b-2 border-b-emerald-500' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          PROGRAM SEMESTER 1 (GANJIL) &bull; JUL s.d DES
        </button>
        <button
          onClick={() => setActivePromesSubTab('genap')}
          className={`px-4 py-2.5 text-xs font-bold font-mono rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-t border-x ${
            activePromesSubTab === 'genap' 
              ? 'bg-slate-900 border-slate-800 text-emerald-455 border-b-2 border-b-emerald-500' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          PROGRAM SEMESTER 2 (GENAP) &bull; JAN s.d JUN
        </button>
      </div>

      {/* Dynamic Sync Banner & Auto Reset */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 bg-emerald-950/25 border border-emerald-500/30 px-5 py-4 rounded-2xl text-xs text-slate-300 print:hidden shadow-lg shadow-emerald-950/10">
        <div className="flex items-start gap-2.5">
          <RefreshCw className="w-4.5 h-4.5 text-emerald-405 mt-0.5 flex-shrink-0 animate-spin" style={{ animationDuration: '5s' }} />
          <div className="space-y-0.5">
            <p className="leading-relaxed">
              <strong className="text-emerald-300 font-extrabold font-sans">Kurikulum Nasional Terkoneksi & Linear Sequence Matrix Map</strong>: 
            </p>
            <p className="text-[11px] text-slate-400">
              Sinkronkan aktivitas kalender pendidikan SMAN 1 Amonggedo atau distribusikan beban mengajar {alokasiWaktu.jamPerMinggu || 3} JP/minggu secara sequential instan untuk Semester {activePromesSubTab === 'ganjil' ? '1 (Ganjil)' : '2 (Genap)'}.
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
          <button
            onClick={() => {
              if (confirm("Sinkronkan ulang seluruh kolom libur & pekan non-efektif dari analisis Kalender Pendidikan (Dokumen 4)? Ini akan membersihkan kustomisasi manual Anda.")) {
                syncShadingWithAlokasiWaktu();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-755 text-slate-200 border border-slate-700 rounded-xl text-[10.5px] font-extrabold font-mono transition-all cursor-pointer shadow-md"
          >
            <RefreshCw className="w-3 h-3 text-emerald-400" />
            Atur Ulang Kalender
          </button>

          <button
            onClick={() => {
              if (confirm(`Distribusi JP Otomatis: Bagi beban mengajar Anda (${alokasiWaktu.jamPerMinggu || 3} JP/Minggu) secara sekuensial beruntun ke seluruh minggu efektif Semester ${activePromesSubTab === 'ganjil' ? 'Ganjil' : 'Genap'}?`)) {
                handleAutoDistributeJP();
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 rounded-xl text-[10.5px] font-extrabold font-mono transition-all cursor-pointer shadow-md"
          >
            <Sparkles className="w-3 h-3 text-emerald-950" />
            Distribusi JP Otomatis (Auto-Fill)
          </button>
        </div>
      </div>

      {/* Dual Pane Layout: Left is Paint-brush marker tool, Right is dynamic table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Shading tool panel (Interactions only, hidden during printing) */}
        <div className="xl:col-span-3 space-y-6 print:hidden">

          {/* 1. Shading tools configuration */}
          <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl space-y-3.5 text-slate-300">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-2 text-xs font-bold">
              <Paintbrush className="w-4 h-4 text-emerald-400" />
              <span>Marker Warna Kolom</span>
            </div>

            <p className="text-[10px] text-slate-400 leading-normal text-justify">
              Pilih warna di bawah, lalu klik mana saja <strong>nomor minggu (kolom)</strong> pada tabel untuk mewarnai seluruh kolom/pekan non-efektif tersebut sekaligus!
            </p>

            <div className="space-y-1.5">
              <button 
                onClick={() => setSelectedPaintTool('libur')}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-[10.5px] font-medium border text-left cursor-pointer transition-all ${
                  selectedPaintTool === 'libur' ? 'bg-rose-950/20 border-rose-500 text-rose-300' : 'bg-slate-950/50 border-slate-850 hover:bg-slate-900 text-slate-350'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-rose-500 block border border-rose-600"></span>
                  <span>Libur Semester & Keagamaan</span>
                </span>
                <span className="text-[9px] font-mono opacity-60">Pilih</span>
              </button>

              <button 
                onClick={() => setSelectedPaintTool('asesmen-tengah-akhir')}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-[10.5px] font-medium border text-left cursor-pointer transition-all ${
                  selectedPaintTool === 'asesmen-tengah-akhir' ? 'bg-emerald-950/20 border-emerald-400 text-emerald-300' : 'bg-slate-950/50 border-slate-850 hover:bg-slate-900 text-slate-350'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-emerald-400 block border border-emerald-500"></span>
                  <span>Pekan Rapor Tengah/Akhir</span>
                </span>
                <span className="text-[9px] font-mono opacity-60">Pilih</span>
              </button>

              <button 
                onClick={() => setSelectedPaintTool('remedial')}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-[10.5px] font-medium border text-left cursor-pointer transition-all ${
                  selectedPaintTool === 'remedial' ? 'bg-slate-850 border-slate-500 text-slate-200' : 'bg-slate-950/50 border-slate-850 hover:bg-slate-900 text-slate-350'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-slate-400 block border border-slate-500"></span>
                  <span>Remedial & Pengayaan</span>
                </span>
                <span className="text-[9px] font-mono opacity-60">Pilih</span>
              </button>

              <button 
                onClick={() => setSelectedPaintTool('asesmen-tp')}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-[10.5px] font-medium border text-left cursor-pointer transition-all ${
                  selectedPaintTool === 'asesmen-tp' ? 'bg-emerald-900/10 border-emerald-300/45 text-emerald-400' : 'bg-slate-950/50 border-slate-850 hover:bg-slate-900 text-slate-350'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-emerald-100 block border border-emerald-300"></span>
                  <span>PEKAN FORMATIF / KD</span>
                </span>
                <span className="text-[9px] font-mono opacity-60">Pilih</span>
              </button>

              <button 
                onClick={() => setSelectedPaintTool('kbm')}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-[10.5px] font-medium border text-left cursor-pointer transition-all ${
                  selectedPaintTool === 'kbm' ? 'bg-slate-900 border-emerald-500 text-emerald-405' : 'bg-slate-950/50 border-slate-850 hover:bg-slate-900 text-slate-350'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-white block border border-slate-300"></span>
                  <span>Bersihkan Shading (KBM Efektif)</span>
                </span>
                <span className="text-[9px] font-mono opacity-60">Pilih</span>
              </button>
            </div>

            {selectedPaintTool && (
              <div className="flex items-center justify-between bg-emerald-950/10 border border-emerald-900/20 p-2.5 rounded-xl">
                <span className="text-[10.5px] font-bold text-amber-400 animate-pulse flex items-center gap-1">
                  <MousePointerClick className="w-3.5 h-3.5" />
                  Mode Kuas Aktif!
                </span>
                <button 
                  onClick={() => setSelectedPaintTool(null)}
                  className="text-[10px] bg-slate-850 hover:bg-slate-800 text-slate-300 px-2 py-0.5 rounded transition-all cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>

          {/* 2. Shaded Column Labels (lets users type exact text labels like "Remedial PAS") */}
          <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-850 pb-2">
              <span className="text-xs font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Custom Label Shading</span>
              </span>
            </div>

            <p className="text-[9.5px] text-slate-450 leading-normal">
              Edit tulisan yang akan dicetak vertikal pada pekan non-efektif di bawah ini:
            </p>

            <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1 text-xs">
              {Object.keys(columnShading).map((key) => {
                const config = columnShading[key];
                const [bIdx, mKe] = key.split('-');
                const monthIdx = parseInt(bIdx);
                const isGanjil = monthIdx < 6;
                const semText = isGanjil ? "Sm 1" : "Sm 2";
                const monthsSource = isGanjil ? alokasiWaktu.bulanGanjil : alokasiWaktu.bulanGenap;
                const monthName = monthsSource[isGanjil ? monthIdx : (monthIdx - 6)]?.namaBulan || `Bulan ${bIdx}`;

                return (
                  <div key={key} className="bg-slate-950/50 p-2 rounded-lg border border-slate-850 flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[9px] font-mono font-bold">
                      <span className="text-slate-400">{semText} &bull; {monthName} (Mg {mKe})</span>
                      <span className={`px-1 rounded uppercase text-[8px] ${
                        config.type === 'libur' ? 'bg-rose-950 text-rose-450' : 
                        config.type === 'p5' ? 'bg-orange-950 text-orange-450' : 'bg-slate-900 text-slate-400'
                      }`}>
                        {config.type}
                      </span>
                    </div>
                    <input 
                      type="text"
                      value={config.label}
                      onChange={(e) => handleUpdateColumnLabel(key, e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-[11px] text-slate-200 outline-none focus:border-emerald-500"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Signatures Config */}
          <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl space-y-3.5">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Penandatangan Dokumen
            </span>
            <div className="space-y-3 text-xs">
              <p className="text-[10px] text-slate-400">Pengaturan Identitas Instansi dan Format Tanda Tangan kini terpusat. Silakan buka menu <strong className="text-emerald-400">Profil Sekolah & Guru</strong> untuk mengubah penempatan nama lengkap, NIP, dan keterangan validasi format dokumen.</p>
            </div>
          </div>

        </div>

        {/* Right Side: A4 Page Canvas Preview of SEMESTER 1 or SEMESTER 2 */}
        <div className="xl:col-span-9 space-y-8">
          
          {/* SEMESTER 1 GANJIL CANVASES */}
          {activePromesSubTab === 'ganjil' && (
            <div className="shadow-2xl rounded-2xl overflow-hidden" id="print-wrapper-promes-ganjil">
              
              <div className="bg-white text-slate-900 p-6 sm:p-10 min-h-[21cm] flex flex-col justify-between border border-slate-250 print:border-none print:shadow-none print:p-0 select-text">
                
                <div className="space-y-6">
                  
                  {/* Title Headers */}
                  <div className="text-center space-y-1 border-b border-slate-300 pb-3">
                    <h3 className="text-sm sm:text-base font-extrabold font-sans uppercase tracking-[0.1em] text-slate-900 text-center">
                      PROGRAM SEMESTER (PROMES) SEMESTER GANJIL
                    </h3>
                    <p className="text-[10px] font-bold text-center text-slate-700 font-sans uppercase">
                      Tahun Pelajaran: {identitas.tahunPelajaran} &bull; SMAN 1 AMONGGEDO
                    </p>
                  </div>

                  {/* Identity table metadata matching standard */}
                  <div className="grid grid-cols-2 gap-4 text-[10px] font-sans border-b border-slate-300 pb-2 select-text">
                    <div>
                      <table className="w-full text-left">
                        <tbody>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Satuan Pendidikan</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {identitas.namaSekolah}</td>
                          </tr>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Mata Pelajaran</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {identitas.mataPelajaran}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div>
                      <table className="w-full text-left">
                        <tbody>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Kelas / Semester</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {identitas.kelas} / Ganjil</td>
                          </tr>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Alokasi Waktu</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {alokasiWaktu.jamPerMinggu} JP / Minggu</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Interactive matrix table */}
                  <div className="overflow-x-auto border border-slate-350 rounded-xl max-w-full">
                    <table className="w-full text-left border-collapse text-[9.5px] font-sans">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-400 font-bold text-slate-800 whitespace-nowrap text-center">
                          <th className="p-2 border border-slate-300 w-1/12 text-center" rowSpan={2}>No</th>
                          <th className="p-2 border border-slate-300 w-4/12 text-left" rowSpan={2}>Alur Tujuan Pembelajaran (TP)</th>
                          <th className="p-2 border border-slate-300 w-2/12 text-center" rowSpan={2}>Lingkup Materi</th>
                          <th className="p-1 border border-slate-300 w-1/12 text-center" rowSpan={2}>Alokasi (JP)</th>
                          {ganjilBulans.map((bul, bIdx) => (
                            <th 
                              key={bul.namaBulan} 
                              className="p-1 text-center border border-slate-300 uppercase select-none text-[8.5px] font-sans font-extrabold bg-slate-50/50" 
                              colSpan={bul.mingguTotal}
                            >
                              {bul.namaBulan}
                            </th>
                          ))}
                        </tr>
                        <tr className="bg-slate-100 border-b border-slate-400 font-bold text-slate-600 text-center select-none text-[8px]">
                          {ganjilBulans.map((bul, bIdx) => 
                            Array.from({ length: bul.mingguTotal }).map((_, mIdx) => {
                              const isPainted = !!columnShading[`${bIdx}-${mIdx + 1}`];
                              return (
                                <th 
                                  key={bul.namaBulan + mIdx} 
                                  onClick={() => handleCellShadingToggle(bIdx, mIdx + 1)}
                                  className={`p-1 border border-slate-300 text-center w-5 min-w-[20px] transition-all cursor-pointer ${
                                    isPainted ? 'bg-emerald-950/10 text-emerald-600' : 'hover:bg-slate-200'
                                  }`}
                                  title="Klik untuk menerapkan warna kuas pekan non-efektif"
                                >
                                  {mIdx + 1}
                                </th>
                              );
                            })
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {ganjilTps.length === 0 ? (
                          <tr>
                            <td colSpan={4 + 27} className="p-6 border border-slate-300 text-center text-[10px] text-slate-400">
                              Belum ada draf Tujuan Pembelajaran Semester Ganjil terdata. Silahkan buat di Dokumen 3 (Analisis CP).
                            </td>
                          </tr>
                        ) : (
                          ganjilTps.map((tp, tpIdx) => (
                            <tr key={tp.id} className="border-b border-slate-200 hover:bg-slate-50 relative">
                              <td className="p-2 border border-slate-300 text-center font-bold text-slate-500">{tpIdx + 1}</td>
                              <td className="p-2 border border-slate-300 leading-relaxed font-sans font-medium text-slate-800 max-w-xs text-justify">
                                <strong className="text-slate-900">{tpIdx + 1}.0</strong> {tp.tpText}
                              </td>
                              <td className="p-2 border border-slate-300 text-center font-bold text-slate-700">
                                {tp.lingkupMateri || "Kimia Hijau"}
                              </td>
                              <td className="p-1 border border-slate-300 text-center font-mono font-bold text-slate-900 select-all whitespace-nowrap">
                                {tp.alokasiWaktu} JP
                              </td>

                              {/* Calendar weeks dynamic grids mapping */}
                              {ganjilBulans.map((bul, bIdx) => 
                                Array.from({ length: bul.mingguTotal }).map((_, mIdx) => {
                                  const key = `${bIdx}-${mIdx + 1}`;
                                  const shadingConfig = columnShading[key];
                                  const isShadedColumn = !!shadingConfig;

                                  const promesMatch = promesList.find(pr => pr.tpId === tp.id);
                                  const isChecked = promesMatch?.mingguMap?.find(m => m.bulanIdx === bIdx && m.mingguKe === mIdx + 1)?.terisi || false;

                                  // Checkbox column renderer
                                  return (
                                    <td 
                                      key={bul.namaBulan + mIdx} 
                                      className={`p-0.5 border border-slate-300 text-center transition-all align-middle relative min-w-[20px] ${getShadingClass(bIdx, mIdx + 1)}`}
                                    >
                                      {isShadedColumn ? (
                                        <div className="relative h-full w-full select-none flex items-center justify-center min-h-[40px]">
                                          {/* We render vertical text ONLY on the second row (tpIdx === 1) so it spans beautifully without repetitive clutter */}
                                          {tpIdx === Math.floor(ganjilTps.length / 2) && (
                                            <div 
                                              className="absolute inset-0 flex items-center justify-center text-center font-bold text-[8.5px] tracking-wide text-slate-900 select-none whitespace-nowrap z-10 bg-inherit" 
                                              style={{ 
                                                writingMode: 'vertical-rl', 
                                                transform: 'rotate(180deg)' 
                                              }}
                                            >
                                              {shadingConfig.label}
                                            </div>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="flex flex-col items-center justify-center p-0.5">
                                          <input 
                                            type="checkbox" 
                                            checked={isChecked}
                                            aria-label={`Rapor ${mIdx + 1} ${bul.namaBulan}`}
                                            onChange={(e) => onUpdatePromes(tp.id, bIdx, mIdx + 1, e.target.checked)}
                                            className="w-3 h-3 text-slate-800 bg-slate-100 border-slate-300 rounded cursor-pointer print:hidden"
                                          />
                                          {/* Real Teacher style prints JP hours (e.g. 3) in checked cells, instead of checkmark */}
                                          {isChecked && (
                                            <span className="font-bold text-[9.5px] font-mono text-emerald-800">
                                              {alokasiWaktu.jamPerMinggu || 3}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                  );
                                })
                              )}
                            </tr>
                          ))
                        )}

                        {/* Total Row matches OCR precisely representing structural SMAN 1 Amonggedo rules */}
                        <tr className="bg-slate-100/70 border-t border-slate-400 text-[8px] font-bold text-center">
                          <td colSpan={4} className="p-2 border border-slate-300 text-right uppercase text-[9px] font-sans font-extrabold text-slate-900">
                            Jumlah Jam Efektif (✓)
                          </td>
                          {ganjilBulans.map((bul, bIdx) => 
                            Array.from({ length: bul.mingguTotal }).map((_, mIdx) => {
                              const key = `${bIdx}-${mIdx + 1}`;
                              const shadingConfig = columnShading[key];
                              const isEffective = !shadingConfig;
                              return (
                                <td key={bul.namaBulan + mIdx} className={`p-1 border border-slate-300 text-slate-850 ${isEffective ? 'bg-slate-50' : ''}`}>
                                  {isEffective ? '✓' : '-'}
                                </td>
                              );
                            })
                          )}
                        </tr>

                        <tr className="bg-slate-150 border-t border-slate-400 text-[8px] font-bold text-center">
                          <td colSpan={4} className="p-2 border border-slate-300 text-right uppercase text-[9px] font-sans font-extrabold text-slate-900">
                            Jumlah Jam Total Semester Ganjil
                          </td>
                          <td colSpan={27} className="p-2 border border-slate-300 text-left font-mono font-semibold text-[10.5px]">
                            Total Bobot Ganjil: <span className="font-extrabold text-emerald-700">{ganjilTps.reduce((acc, t) => acc + (t.alokasiWaktu || 0), 0)} JP</span> (Jam Pelajaran Terdistribusi Pas)
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Explanatory Map Legend Block in standard teacher books */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 grid grid-cols-3 gap-3 text-[9px] font-sans">
                    <div className="space-y-1">
                      <p className="font-bold flex items-center gap-1.5 uppercase text-slate-700">
                        <span className="w-2.5 h-2.5 rounded bg-rose-500 border border-slate-300"></span>
                        Libur Semester & Keagamaan
                      </p>
                      <p className="text-slate-500">KBM kosong karena liburan nasional sekolah.</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold flex items-center gap-1.5 uppercase text-slate-700">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-100 border border-slate-300"></span>
                        Asesmen Formatif / TP
                      </p>
                      <p className="text-slate-500">Penyelenggaraan pekan formatif / ulangan harian per TP.</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold flex items-center gap-1.5 uppercase text-slate-700">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-300 border border-slate-300"></span>
                        Pekan Asesmen Sumatif
                      </p>
                      <p className="text-slate-500">Kegiatan ujian sumatif dan pelaporan rapor SMAN 1 Amonggedo.</p>
                    </div>
                  </div>

                  {/* Independent Signature Block uniquely on Semester 1 page */}
                  <div className="pt-8 grid grid-cols-2 gap-10 text-[10px] text-slate-900 text-center font-sans font-medium signature-block">
                    <div className="space-y-11">
                      <div>
                        <p className="invisible">Alignment Spacer</p>
                        <p className="font-medium text-slate-700">Mengetahui,</p>
                        <p className="font-bold">Kepala {identitas.namaSekolah}</p>
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-bold underline text-slate-950">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
                        <p className="text-slate-600 font-mono text-[8.5px] uppercase tracking-wide">NIP. {identitas.nipValidator || "-"}</p>
                      </div>
                    </div>

                    <div className="space-y-11">
                      <div>
                        <p className="font-medium text-slate-700">{identitas.formatTandaTangan || 'Amonggedo,       Juli 2026'}</p>
                        <p className="font-medium text-slate-700">Guru Mata Pelajaran,</p>
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-bold underline text-slate-950">{identitas.namaGuru}</p>
                        <p className="text-slate-600 font-mono text-[8.5px] uppercase tracking-wide">NIP. {identitas.nip || '198808142024212025'}</p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
              
            </div>
          )}

          {/* SEMESTER 2 GENAP CANVASES */}
          {activePromesSubTab === 'genap' && (
            <div className="shadow-2xl rounded-2xl overflow-hidden" id="print-wrapper-promes-genap">
              
              <div className="bg-white text-slate-900 p-6 sm:p-10 min-h-[21cm] flex flex-col justify-between border border-slate-250 print:border-none print:shadow-none print:p-0 select-text">
                
                <div className="space-y-6">
                  
                  {/* Title Headers */}
                  <div className="text-center space-y-1 border-b border-slate-300 pb-3">
                    <h3 className="text-sm sm:text-base font-extrabold font-sans uppercase tracking-[0.1em] text-slate-900 text-center">
                      PROGRAM SEMESTER (PROMES) SEMESTER GENAP
                    </h3>
                    <p className="text-[10px] font-bold text-center text-slate-700 font-sans uppercase">
                      Tahun Pelajaran: {identitas.tahunPelajaran} &bull; SMAN 1 AMONGGEDO
                    </p>
                  </div>

                  {/* Identity table metadata matching standard */}
                  <div className="grid grid-cols-2 gap-4 text-[10px] font-sans border-b border-slate-300 pb-2 select-text">
                    <div>
                      <table className="w-full text-left">
                        <tbody>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Satuan Pendidikan</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {identitas.namaSekolah}</td>
                          </tr>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Mata Pelajaran</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {identitas.mataPelajaran}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div>
                      <table className="w-full text-left">
                        <tbody>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Kelas / Semester</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {identitas.kelas} / Genap</td>
                          </tr>
                          <tr>
                            <td className="w-4/12 font-bold py-0.5 text-slate-600">Alokasi Waktu</td>
                            <td className="py-0.5 text-slate-900 font-bold">: {alokasiWaktu.jamPerMinggu} JP / Minggu</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Interactive matrix table */}
                  <div className="overflow-x-auto border border-slate-350 rounded-xl max-w-full">
                    <table className="w-full text-left border-collapse text-[9.5px] font-sans">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-400 font-bold text-slate-800 whitespace-nowrap text-center">
                          <th className="p-2 border border-slate-300 w-1/12 text-center" rowSpan={2}>No</th>
                          <th className="p-2 border border-slate-300 w-4/12 text-left" rowSpan={2}>Alur Tujuan Pembelajaran (TP)</th>
                          <th className="p-2 border border-slate-300 w-2/12 text-center" rowSpan={2}>Lingkup Materi</th>
                          <th className="p-1 border border-slate-300 w-1/12 text-center" rowSpan={2}>Alokasi (JP)</th>
                          {genapBulans.map((bul, bIdx) => (
                            <th 
                              key={bul.namaBulan} 
                              className="p-1 text-center border border-slate-300 uppercase select-none text-[8.5px] font-sans font-extrabold bg-slate-50/50" 
                              colSpan={bul.mingguTotal}
                            >
                              {bul.namaBulan}
                            </th>
                          ))}
                        </tr>
                        <tr className="bg-slate-100 border-b border-slate-400 font-bold text-slate-600 text-center select-none text-[8px]">
                          {genapBulans.map((bul, bIdx) => 
                            Array.from({ length: bul.mingguTotal }).map((_, mIdx) => {
                              // note the month index offset for Semester Genap is bIdx + 6
                              const isPainted = !!columnShading[`${bIdx + 6}-${mIdx + 1}`];
                              return (
                                <th 
                                  key={bul.namaBulan + mIdx} 
                                  onClick={() => handleCellShadingToggle(bIdx + 6, mIdx + 1)}
                                  className={`p-1 border border-slate-300 text-center w-5 min-w-[20px] transition-all cursor-pointer ${
                                    isPainted ? 'bg-emerald-950/10 text-emerald-600' : 'hover:bg-slate-200'
                                  }`}
                                  title="Klik untuk menerapkan warna kuas pekan"
                                >
                                  {mIdx + 1}
                                </th>
                              );
                            })
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {genapTps.length === 0 ? (
                          <tr>
                            <td colSpan={4 + 27} className="p-6 border border-slate-300 text-center text-[10px] text-slate-400">
                              Belum ada draf Tujuan Pembelajaran Semester Genap terdata. Silahkan buat di Dokumen 3 (Analisis CP).
                            </td>
                          </tr>
                        ) : (
                          genapTps.map((tp, tpIdx) => (
                            <tr key={tp.id} className="border-b border-slate-200 hover:bg-slate-50 relative">
                              <td className="p-2 border border-slate-300 text-center font-bold text-slate-500">{tpIdx + 1}</td>
                              <td className="p-2 border border-slate-300 leading-relaxed font-sans font-medium text-slate-800 max-w-xs text-justify">
                                <strong className="text-slate-900">{tpIdx + 1}.0</strong> {tp.tpText}
                              </td>
                              <td className="p-2 border border-slate-300 text-center font-bold text-slate-700">
                                {tp.lingkupMateri || "Kimia Hijau"}
                              </td>
                              <td className="p-1 border border-slate-300 text-center font-mono font-bold text-slate-900 select-all whitespace-nowrap">
                                {tp.alokasiWaktu} JP
                              </td>

                              {/* Calendar weeks dynamic grids mapping (monthly index + 6) */}
                              {genapBulans.map((bul, bIdx) => 
                                Array.from({ length: bul.mingguTotal }).map((_, mIdx) => {
                                  const key = `${bIdx + 6}-${mIdx + 1}`;
                                  const shadingConfig = columnShading[key];
                                  const isShadedColumn = !!shadingConfig;

                                  const promesMatch = promesList.find(pr => pr.tpId === tp.id);
                                  const isChecked = promesMatch?.mingguMap?.find(m => m.bulanIdx === (bIdx + 6) && m.mingguKe === mIdx + 1)?.terisi || false;

                                  // Checkbox column renderer
                                  return (
                                    <td 
                                      key={bul.namaBulan + mIdx} 
                                      className={`p-0.5 border border-slate-300 text-center transition-all align-middle relative min-w-[20px] ${getShadingClass(bIdx + 6, mIdx + 1)}`}
                                    >
                                      {isShadedColumn ? (
                                        <div className="relative h-full w-full select-none flex items-center justify-center min-h-[40px]">
                                          {tpIdx === Math.floor(genapTps.length / 2) && (
                                            <div 
                                              className="absolute inset-0 flex items-center justify-center text-center font-bold text-[8.5px] tracking-wide text-slate-900 select-none whitespace-nowrap z-10 bg-inherit" 
                                              style={{ 
                                                writingMode: 'vertical-rl', 
                                                transform: 'rotate(180deg)' 
                                              }}
                                            >
                                              {shadingConfig.label}
                                            </div>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="flex flex-col items-center justify-center p-0.5">
                                          <input 
                                            type="checkbox" 
                                            checked={isChecked}
                                            aria-label={`Rapor ${mIdx + 1} ${bul.namaBulan}`}
                                            onChange={(e) => onUpdatePromes(tp.id, bIdx + 6, mIdx + 1, e.target.checked)}
                                            className="w-3 h-3 text-slate-800 bg-slate-100 border-slate-300 rounded cursor-pointer print:hidden"
                                          />
                                          {isChecked && (
                                            <span className="font-bold text-[9.5px] font-mono text-emerald-855">
                                              {alokasiWaktu.jamPerMinggu || 3}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                  );
                                })
                              )}
                            </tr>
                          ))
                        )}

                        {/* Total Row matches OCR precisely */}
                        <tr className="bg-slate-100/70 border-t border-slate-400 text-[8px] font-bold text-center">
                          <td colSpan={4} className="p-2 border border-slate-300 text-right uppercase text-[9px] font-sans font-extrabold text-slate-900 font-bold">
                            Jumlah Jam Efektif (✓)
                          </td>
                          {genapBulans.map((bul, bIdx) => 
                            Array.from({ length: bul.mingguTotal }).map((_, mIdx) => {
                              const key = `${bIdx + 6}-${mIdx + 1}`;
                              const shadingConfig = columnShading[key];
                              const isEffective = !shadingConfig;
                              return (
                                <td key={bul.namaBulan + mIdx} className={`p-1 border border-slate-300 text-slate-850 ${isEffective ? 'bg-slate-50' : ''}`}>
                                  {isEffective ? '✓' : '-'}
                                </td>
                              );
                            })
                          )}
                        </tr>

                        <tr className="bg-slate-150 border-t border-slate-400 text-[8px] font-bold text-center">
                          <td colSpan={4} className="p-2 border border-slate-300 text-right uppercase text-[9px] font-sans font-extrabold text-slate-900">
                            Jumlah Jam Total Semester Genap
                          </td>
                          <td colSpan={27} className="p-2 border border-slate-300 text-left font-mono font-semibold text-[10.5px]">
                            Total Bobot Genap: <span className="font-extrabold text-emerald-700">{genapTps.reduce((acc, t) => acc + (t.alokasiWaktu || 0), 0)} JP</span> (Jam Pelajaran Terdistribusi Pas)
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Legend explanatory block */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 grid grid-cols-3 gap-3 text-[9px] font-sans">
                    <div className="space-y-1">
                      <p className="font-bold flex items-center gap-1.5 uppercase text-slate-700">
                        <span className="w-2.5 h-2.5 rounded bg-rose-500 border border-slate-300"></span>
                        Libur Semester / Idul Fitri
                      </p>
                      <p className="text-slate-500">Masa libur hari besar keagamaan dan akhir tahun ajaran.</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold flex items-center gap-1.5 uppercase text-slate-700">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-100 border border-slate-300"></span>
                        Asesmen Formatif / TP
                      </p>
                      <p className="text-slate-500">Penyelenggaraan pekan formatif / ulangan harian per TP.</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold flex items-center gap-1.5 uppercase text-slate-700">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-300 border border-slate-300"></span>
                        Penilaian Akhir Kelulusan
                      </p>
                      <p className="text-slate-500">Pekan evaluasi akhir semester genap kriteria kenaikan kelas.</p>
                    </div>
                  </div>

                  {/* Independent Signature Block uniquely on Semester 2 page */}
                  <div className="pt-8 grid grid-cols-2 gap-10 text-[10px] text-slate-900 text-center font-sans font-medium signature-block">
                    <div className="space-y-11">
                      <div>
                        <p className="invisible">Alignment Spacer</p>
                        <p className="font-medium text-slate-700">Mengetahui,</p>
                        <p className="font-bold">Kepala {identitas.namaSekolah}</p>
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-bold underline text-slate-950">{identitas.namaValidator || "Nama Kepala Sekolah"}</p>
                        <p className="text-slate-600 font-mono text-[8.5px] uppercase tracking-wide font-medium">NIP. {identitas.nipValidator || "-"}</p>
                      </div>
                    </div>

                    <div className="space-y-11">
                      <div>
                        <p className="font-medium text-slate-700">{identitas.formatTandaTangan || 'Amonggedo,       Juli 2026'}</p>
                        <p className="font-medium text-slate-700">Guru Mata Pelajaran,</p>
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-bold underline text-slate-950">{identitas.namaGuru}</p>
                        <p className="text-slate-600 font-mono text-[8.5px] uppercase tracking-wide">NIP. {identitas.nip || '198808142024212025'}</p>
                      </div>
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
