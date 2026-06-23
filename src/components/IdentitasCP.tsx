import React, { useState } from 'react';
import { BookMarked, Printer, Settings, FileDown } from 'lucide-react';
import { SchoolIdentity, CPElement, PanduanAkademik } from '../types';
import { exportToWord, printElement } from '../utils';

interface IdentitasCPProps {
  identitas: SchoolIdentity;
  elemenCP: CPElement[];
  darkMode: boolean;
  onIdentitasChange: (field: keyof SchoolIdentity, val: string) => void;
  onCPElementChange: (idx: number, field: keyof CPElement, val: string) => void;
  activeStep: number; // 1 for Sampul, 2 for CP
  documentPanduanList?: PanduanAkademik[];
}

export default function IdentitasCP({
  identitas,
  elemenCP,
  onIdentitasChange,
  onCPElementChange,
  activeStep
}: IdentitasCPProps) {
  const [paperFormat, setPaperFormat] = useState<'A4' | 'F4'>('F4');
  
  if (activeStep === 1) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex justify-between items-center border-b pb-3 dark:border-slate-800">
          <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono">
            DOKUMEN 1: SAMPUL PERANGKAT PEMBELAJARAN
          </h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => exportToWord('print-section-sampul', 'Sampul_Perangkat_Pembelajaran')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-500/50 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition cursor-pointer print:hidden shadow-sm font-semibold"
            >
              <FileDown className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Download DOCX</span>
            </button>
            <button 
              onClick={() => {
                alert("Petunjuk Unduh PDF:\n\nPada jendela cetak yang akan terbuka, silakan ubah pilihan 'Tujuan' (Destination) menjadi 'Simpan sebagai PDF' (Save as PDF).\n\nKlik OK untuk membuka jendela cetak.");
                printElement('print-section-sampul', 'Sampul_Perangkat_Pembelajaran');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/50 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition cursor-pointer print:hidden shadow-sm font-semibold"
            >
              <FileDown className="w-4 h-4 shrink-0 text-rose-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Download PDF</span>
            </button>
            <button 
              onClick={() => printElement('print-section-sampul', 'Sampul_Perangkat_Pembelajaran')}
              className="flex items-center gap-1.5 shadow-sm px-3 py-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition cursor-pointer print:hidden font-semibold"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Print</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[300px_1fr] gap-8">
          {/* Panel Editor Identitas Instansi / Kop Surat */}
          <div className="space-y-4 print:hidden bg-slate-900/40 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Settings className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-200 uppercase">Pengaturan Kop Sampul</h4>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Pemerintah Daerah:</label>
                <input 
                  type="text" 
                  value={identitas.pemerintahDaerah || ""} 
                  onChange={(e) => onIdentitasChange('pemerintahDaerah', e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Dinas Pendidikan:</label>
                <input 
                  type="text" 
                  value={identitas.dinasPendidikan || ""} 
                  onChange={(e) => onIdentitasChange('dinasPendidikan', e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Nama Sekolah:</label>
                <input 
                  type="text" 
                  value={identitas.namaSekolah || ""} 
                  onChange={(e) => onIdentitasChange('namaSekolah', e.target.value)}
                  className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Alamat Lengkap (2 baris optimal):</label>
                <textarea 
                  rows={2}
                  value={identitas.alamatSekolahLengkap || ""} 
                  onChange={(e) => onIdentitasChange('alamatSekolahLengkap', e.target.value)}
                  className="w-full p-2 h-[60px] rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                  style={{ height: '60px' }}
                />
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Upload Logo Provinsi:</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          if (ev.target?.result) {
                            onIdentitasChange('logoProvinsi', ev.target.result as string);
                          }
                        };
                        reader.readAsDataURL(e.target.files[0]);
                      }
                    }}
                    className="w-full text-[10px] text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-slate-800 file:text-slate-300 hover:file:bg-slate-700"
                  />
                  {identitas.logoProvinsi && (
                    <button onClick={() => onIdentitasChange('logoProvinsi', '')} className="text-[9px] text-red-400 mt-1 hover:underline">Hapus Logo Provinsi</button>
                  )}
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider mb-1">Upload Logo Sekolah:</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          if (ev.target?.result) {
                            onIdentitasChange('logoSekolah', ev.target.result as string);
                          }
                        };
                        reader.readAsDataURL(e.target.files[0]);
                      }
                    }}
                    className="w-full text-[10px] text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-slate-800 file:text-slate-300 hover:file:bg-slate-700"
                  />
                  {identitas.logoSekolah && (
                    <button onClick={() => onIdentitasChange('logoSekolah', '')} className="text-[9px] text-red-400 mt-1 hover:underline">Hapus Logo Sekolah</button>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <label className="text-xs font-bold text-slate-400 font-mono mb-1 block">UKURAN KERTAS:</label>
                <select 
                  value={paperFormat}
                  onChange={(e) => setPaperFormat(e.target.value as 'A4' | 'F4')}
                  className="w-full bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded p-2 outline-none focus:border-emerald-500"
                >
                  <option value="A4">A4 (210 x 297 mm)</option>
                  <option value="F4">F4 / Folio (215 x 330 mm)</option>
                </select>
              </div>

            </div>
          </div>
          
          <div className="flex-1 flex flex-col items-center">
            {/* CSS for Printing the Cover correctly */}
        <style dangerouslySetInnerHTML={{__html: `
          @media print {
            @page {
              size: ${paperFormat === 'F4' ? '330mm 215mm' : '297mm 210mm'} portrait;
              margin: 15mm 15mm 15mm 30mm !important; /* Margin Binding Otomatis */
            }
            body {
              background-color: white !important;
              color: black !important;
            }
            body * {
              visibility: hidden;
            }
            #print-section-sampul, #print-section-sampul * {
              visibility: visible !important;
            }
            #print-section-sampul {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              transform: none !important;
              box-shadow: none !important;
              border: none !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            body, #root, html {
              background: transparent !important;
              background-color: transparent !important;
            }
            div:not(#print-section-sampul):not(#print-section-sampul *) {
              background-color: transparent !important;
              background-image: none !important;
              border: none !important;
              box-shadow: none !important;
            }
            .sampul-bg {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
          }
        `}} />

        {/* Paper Preview rendering of Sampul */}
        <div className="mt-8 border dark:border-slate-800 bg-white text-slate-900 shadow-2xl relative mx-auto font-serif flex flex-col items-center transition-all" 
          id="print-section-sampul" 
          style={{ 
            width: paperFormat === 'F4' ? '215mm' : '210mm', 
            minHeight: paperFormat === 'F4' ? '330mm' : '297mm', 
            padding: '15mm' 
          }}>
          
          {/* Kop Surat Header */}
          <div className="flex w-full items-center justify-between pb-4 border-b-4 border-slate-900 border-double mb-12">
            <div className="w-[100px] flex-shrink-0 flex items-center justify-center">
              {identitas.logoProvinsi ? (
                <img src={identitas.logoProvinsi} alt="Logo Provinsi" className="w-[85px] object-contain" />
              ) : (
                <div className="w-[85px] h-[85px] border-2 border-dashed border-slate-300 flex items-center justify-center text-[10px] text-slate-400 text-center print:hidden">Logo<br/>Provinsi</div>
              )}
            </div>
            
            <div className="flex-1 text-center font-serif px-4 min-w-0">
              <h1 className="text-lg font-bold uppercase leading-tight tracking-tight whitespace-pre-wrap">{identitas.pemerintahDaerah || "PEMERINTAH PROVINSI SULAWESI TENGGARA"}</h1>
              <h2 className="text-lg font-bold uppercase leading-snug tracking-tight whitespace-pre-wrap mt-1">{identitas.dinasPendidikan || "DINAS PENDIDIKAN"}</h2>
              <h2 className="text-2xl font-bold uppercase leading-snug mt-1 mb-1 tracking-tight whitespace-pre-wrap">{identitas.namaSekolah || "SMAN 1 AMONGGEDO"}</h2>
              <p className="text-[11px] whitespace-pre-line leading-relaxed tracking-tight">{(identitas.alamatSekolahLengkap || "Jalan Poros Amonggedo – Meluhu Kel. Amonggedo Baru, Kab. Konawe 93463\nemail: sman1amonggedo@yahoo.co.id")}</p>
            </div>

            <div className="w-[100px] flex-shrink-0 flex items-center justify-center">
              {identitas.logoSekolah ? (
                <img src={identitas.logoSekolah} alt="Logo Sekolah" className="w-[85px] object-contain" />
              ) : (
                <div className="w-[85px] h-[85px] border-2 border-dashed border-slate-300 flex items-center justify-center text-[10px] text-slate-400 text-center print:hidden">Logo<br/>Sekolah</div>
              )}
            </div>
          </div>

          {/* MAIN TITLES */}
          <div className="space-y-3 my-16 text-center">
            <h1 className="text-5xl font-extrabold uppercase tracking-wide">PERANGKAT</h1>
            <h1 className="text-5xl font-extrabold uppercase tracking-wide">PEMBELAJARAN</h1>
          </div>

          {/* DOCUMENT LIST */}
          <div className="text-center space-y-4 mb-20 text-lg">
            <p>Kalender Pendidikan {identitas.namaSekolah || "SMAN 1 Amonggedo"}</p>
            <p>Capaian Pembelajaran (CP)</p>
            <p>Alur Tujuan Pembelajaran (ATP)</p>
            <p>Analisis Alokasi Waktu</p>
            <p>Program Tahunan</p>
            <p>Program Semester</p>
            <p>Kriteria Ketuntasan Tujuan Pembelajaran (KKTP)</p>
            <p>Rencana Pembelajaran Mendalam (RPM)</p>
          </div>

          {/* IDENTITAS TABLE */}
          <div className="w-full max-w-2xl mt-auto mb-10">
            <div className="w-full bg-[#0070c0] text-white text-center py-2 font-bold text-xl sampul-bg mb-4 border border-[#0070c0]">
              Kurikulum Nasional
            </div>
            <div className="grid grid-cols-[200px_auto] gap-y-3 text-lg font-bold max-w-lg mx-auto pl-12 text-left">
              <div>Nama Penyusun</div>
              <div className="flex gap-2"><span>:</span> {identitas.namaGuru}</div>
              
              <div>NIP</div>
              <div className="flex gap-2"><span>:</span> {identitas.nip || "-"}</div>
              
              <div>Mata pelajaran</div>
              <div className="flex gap-2"><span>:</span> {identitas.mataPelajaran}</div>
              
              <div>Fase/Kelas</div>
              <div className="flex gap-2"><span>:</span> {identitas.fase} / {identitas.kelas}</div>
              
              <div>Tahun Ajaran</div>
              <div className="flex gap-2"><span>:</span> {identitas.tahunPelajaran}</div>
            </div>
          </div>

        </div>
        </div>
      </div>
      </div>
    );
  }

  // activeStep === 2: CP Elements Editor
  return (
    <div className="space-y-6 animate-fadeIn text-justify">
      <div className="flex justify-between items-center border-b pb-3 dark:border-slate-800">
        <h3 className="text-base font-extrabold text-slate-200 flex items-center gap-2 font-mono">
          <BookMarked className="w-5 h-5 text-emerald-400" />
          DOKUMEN 2: CAPAIAN PEMBELAJARAN (CP)
        </h3>
      </div>

      <p className="text-xs text-slate-450 leading-relaxed text-justify">
        Informasi hukum esensial yang memandu target pencapaian guru. Bersumber dari lampiran resmi **BSKAP No. 046/H/KR/2025** berdasarkan pilihan mata pelajaran Bapak/Ibu.
      </p>

      <div className="space-y-4">
        {elemenCP.map((el, idx) => (
          <div key={el.id} className="p-4 rounded-xl border dark:bg-slate-900/35 border-slate-800 text-left space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-teal-400 font-mono">ELEMEN {idx + 1}: {el.namaElemen}</span>
              <span className="text-xxs text-slate-500 font-mono">ID: {el.id}</span>
            </div>
            
            <div>
              <label className="text-[10px] uppercase font-mono text-slate-500 block">Nama Elemen Pembelajaran:</label>
              <input 
                type="text" 
                value={el.namaElemen} 
                onChange={(e) => onCPElementChange(idx, 'namaElemen', e.target.value)}
                className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono text-slate-500 block">Deskripsi Capaian Kompetensi Elemen:</label>
              <textarea 
                rows={4}
                value={el.deskripsiCP} 
                onChange={(e) => onCPElementChange(idx, 'deskripsiCP', e.target.value)}
                className="w-full mt-1 p-2 bg-slate-800 text-xs border border-slate-700 text-slate-200 rounded font-sans focus:border-emerald-500 focus:outline-none text-justify"
              />
            </div>
          </div>
        ))}
      </div>

      {/* HTML A4 Print Layout CP */}
      <div className="mt-8 border dark:border-slate-800 p-8 rounded-xl bg-white text-slate-900 shadow-2xl relative max-w-2xl mx-auto print:shadow-none print:border-none print:p-0 text-justify" id="print-section-2">
        <div className="text-center space-y-1.5 pb-4 border-b border-slate-300">
          <h3 className="text-xs font-bold font-sans uppercase">LAMPIRAN CAPAIAN PEMBELAJARAN (CP)</h3>
          <h4 className="text-sm font-bold uppercase">{identitas.mataPelajaran} - FASE {identitas.fase}</h4>
          <p className="text-[9px] font-mono text-slate-600 uppercase">KEPUTUSAN KEPALA BSKAP No. 46/H/KR/2025</p>
        </div>
        
        <div className="mt-6 space-y-6 text-xs leading-relaxed text-justify">
          {elemenCP.map((el, idx) => (
            <div key={el.id} className="space-y-1 text-justify">
              <h4 className="font-extrabold text-slate-900 text-justify">A. elemen {idx + 1}: {el.namaElemen}</h4>
              <p className="text-slate-800 leading-relaxed text-justify justify-stretch" style={{ textJustify: 'inter-word' }}>
                {el.deskripsiCP}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
