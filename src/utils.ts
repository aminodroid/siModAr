export const printElement = (elementId: string, title: string = 'Dokumen SMAN 1 Amonggedo', options?: { landscape?: boolean }) => {
  const element = document.getElementById(elementId);
  if (!element) {
    alert(`Elemen dengan ID "${elementId}" tidak ditemukan.`);
    return;
  }

  // Open a clean new print window
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Gagal membuka jendela cetak. Mohon izinkan pop-up (pop-up permission) di browser Anda.');
    return;
  }

  // Clone the node to clean up any UI components
  const clone = element.cloneNode(true) as HTMLElement;

  // Clean elements that should not show in print
  const hiddenElements = clone.querySelectorAll('.print\\:hidden, button, .no-print');
  hiddenElements.forEach(el => el.remove());

  // Collect existing styles from current document
  let styles = '';
  document.querySelectorAll('style, link[rel="stylesheet"]').forEach(styleEl => {
    styles += styleEl.outerHTML + '\n';
  });

  const isLandscape = options?.landscape ? true : false;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <meta charset="utf-8">
        ${styles}
        <style>
          /* High-Contrast Print Overrides */
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Times+New+Roman&display=swap');
          
          body, html {
            background-color: #ffffff !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: "Times New Roman", Times, serif !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* Force all containers to white backgrounds with black text */
          div, table, tr, td, th, section, article, h1, h2, h3, h4, h5, h6, p, span {
            background-color: #ffffff !important;
            background: #ffffff !important;
            color: #000000 !important;
            border-color: #000000 !important;
          }

          /* Clean high-contrast tables with classic black lines */
          table {
            border-collapse: collapse !important;
            width: 100% !important;
          }
          
          table, th, td {
            border: 1px solid #000000 !important;
          }

          /* Reset borders for KOP SURAT or non-border structural elements */
          .no-border-table, .no-border-table th, .no-border-table td,
          table[border="0"], table[border="0"] td, table[border="0"] th,
          .border-none, .border-0 {
            border: none !important;
          }

          /* Reset badges/colors that would look bad when printed in gray */
          .bg-slate-900, .bg-slate-950, .bg-[#0f172a], .bg-[#0b0f19] {
            background-color: #ffffff !important;
          }

          .text-slate-200, .text-slate-300, .text-slate-400, .text-slate-450, .text-white {
            color: #000000 !important;
          }

          @page {
            size: ${isLandscape ? 'landscape' : 'portrait'};
            margin: ${isLandscape ? '1.0cm 1.0cm 1.0cm 3.0cm' : '1.5cm 1.5cm 1.5cm 3.0cm'} !important; /* Left margin 3.0cm for professional binding */
          }

          /* Keep image logos visible */
          img {
            filter: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        </style>
      </head>
      <body>
        <div style="padding: 10px;">
          ${clone.outerHTML}
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 600);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

export const exportToWord = (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  // Clone node for isolated manipulation
  const clone = element.cloneNode(true) as HTMLElement;
  
  // 1. Clean up elements which shouldn't be in the printed/Word document
  const printHiddenElements = clone.querySelectorAll('.print\\:hidden, button, .no-print');
  printHiddenElements.forEach(el => el.remove());

  // Remove lucide icons entirely as they render as broken SVGs in Word
  const svgIcons = clone.querySelectorAll('svg');
  svgIcons.forEach(svg => svg.remove());

  // 2. Transpile KOP SURAT (Flex Row Layout with 2 logos and middle text) into HTML Tables
  const flexHeaders = clone.querySelectorAll('.flex.items-center.justify-between, .flex.w-full.items-center.justify-between');
  flexHeaders.forEach(header => {
    // Check if this header has already been removed or is nested within a previously processed table header
    let isNested = false;
    let temp = header.parentElement;
    while (temp && temp !== clone) {
      if (temp.tagName === 'TABLE' || (temp.className && temp.className.includes('justify-between'))) {
        isNested = true;
        break;
      }
      temp = temp.parentElement;
    }
    if (isNested) return;

    const hasLogos = header.querySelectorAll('img').length > 0 || header.innerHTML.includes('Logo');
    if (hasLogos) {
      const parent = header.parentNode;
      if (!parent) return;

      const table = document.createElement('table');
      table.className = 'no-border-table';
      table.setAttribute('border', '0');
      table.setAttribute('cellspacing', '0');
      table.setAttribute('cellpadding', '2');
      table.style.width = '100%';
      table.style.borderCollapse = 'collapse';
      table.style.borderBottom = '3px double #000000';
      table.style.marginBottom = '20px';

      const tr = document.createElement('tr');
      const imgs = header.querySelectorAll('img');

      // Left logo cell
      const tdLeft = document.createElement('td');
      tdLeft.style.width = '15%';
      tdLeft.style.textAlign = 'center';
      tdLeft.style.verticalAlign = 'middle';
      tdLeft.style.border = 'none';
      if (imgs[0]) {
        const img = document.createElement('img');
        img.src = imgs[0].src;
        img.width = 65; // High compatibility width in points
        img.style.width = '65px';
        img.style.height = 'auto';
        tdLeft.appendChild(img);
      }

      // Middle content cell
      const tdMid = document.createElement('td');
      tdMid.style.width = '70%';
      tdMid.style.textAlign = 'center';
      tdMid.style.verticalAlign = 'middle';
      tdMid.style.border = 'none';
      
      const midElement = header.querySelector('.flex-1');
      if (midElement) {
        const clonedMid = midElement.cloneNode(true) as HTMLElement;
        clonedMid.style.textAlign = 'center';
        clonedMid.style.fontFamily = '"Times New Roman", Times, serif';
        
        // Clean and styling each sub item in middle content
        clonedMid.querySelectorAll('h1, h2, h3, h4, p, span, div').forEach((el: any) => {
          el.removeAttribute('class');
          el.style.fontFamily = '"Times New Roman", Times, serif';
          el.style.textAlign = 'center';
          el.style.backgroundColor = 'transparent';
          el.style.margin = '2px 0';
          el.style.padding = '0';
          el.style.lineHeight = '1.15';
          if (el.tagName === 'H1') {
            el.style.fontSize = '14pt';
            el.style.fontWeight = 'bold';
          } else if (el.tagName === 'H2') {
            el.style.fontSize = '12pt';
            el.style.fontWeight = 'bold';
          } else if (el.tagName === 'H3' || el.tagName === 'H4') {
            el.style.fontSize = '11pt';
            el.style.fontWeight = 'bold';
          } else {
            el.style.fontSize = '9.5pt';
          }
        });
        tdMid.innerHTML = clonedMid.innerHTML;
      } else {
        // Fallback search if .flex-1 is missing
        const midContainer = document.createElement('div');
        midContainer.style.textAlign = 'center';
        midContainer.style.fontFamily = '"Times New Roman", Times, serif';
        const textNodes = header.querySelectorAll('h1, h2, h3, h4, p, span');
        textNodes.forEach(node => {
          if (!node.querySelector('img')) {
            const fresh = document.createElement('div');
            fresh.style.textAlign = 'center';
            fresh.style.margin = '2px 0';
            fresh.style.fontFamily = '"Times New Roman", Times, serif';
            fresh.style.lineHeight = '1.15';
            if (node.tagName === 'H1') {
              fresh.style.fontSize = '14pt';
              fresh.style.fontWeight = 'bold';
            } else if (node.tagName === 'H2') {
              fresh.style.fontSize = '12pt';
              fresh.style.fontWeight = 'bold';
            } else if (node.tagName === 'H3' || node.tagName === 'H4') {
              fresh.style.fontSize = '11pt';
              fresh.style.fontWeight = 'bold';
            } else {
              fresh.style.fontSize = '9.5pt';
            }
            fresh.innerHTML = node.innerHTML.trim();
            midContainer.appendChild(fresh);
          }
        });
        tdMid.appendChild(midContainer);
      }

      // Right logo cell
      const tdRight = document.createElement('td');
      tdRight.style.width = '15%';
      tdRight.style.textAlign = 'center';
      tdRight.style.verticalAlign = 'middle';
      tdRight.style.border = 'none';
      if (imgs[1]) {
        const img = document.createElement('img');
        img.src = imgs[1].src;
        img.width = 65;
        img.style.width = '65px';
        img.style.height = 'auto';
        tdRight.appendChild(img);
      } else if (imgs[0] && imgs.length === 1) {
        tdRight.style.width = '1%';
      }

      tr.appendChild(tdLeft);
      tr.appendChild(tdMid);
      if (imgs[1] || imgs.length > 1) {
        tr.appendChild(tdRight);
      }
      table.appendChild(tr);
      
      if (parent.contains(header)) {
        parent.replaceChild(table, header);
      }
    }
  });

  // 3. Transpile colored box titles (e.g., Blue "Kurikulum Nasional" bar)
  const blueBar = clone.querySelector('.bg-\\[\\#0070c0\\]');
  if (blueBar) {
    const parent = blueBar.parentNode;
    if (parent) {
      const table = document.createElement('table');
      table.className = 'no-border-table';
      table.setAttribute('border', '0');
      table.setAttribute('align', 'center');
      table.style.width = '85%';
      table.style.marginLeft = 'auto';
      table.style.marginRight = 'auto';
      table.style.marginBottom = '25px';
      
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.setAttribute('bgcolor', '#0070c0');
      td.style.backgroundColor = '#0070c0';
      td.style.color = '#ffffff';
      td.style.textAlign = 'center';
      td.style.padding = '8px 12px';
      td.style.fontWeight = 'bold';
      td.style.fontSize = '14pt';
      td.style.fontFamily = '"Times New Roman", Times, serif';
      td.innerHTML = blueBar.innerHTML.trim();
      
      tr.appendChild(td);
      table.appendChild(tr);
      parent.replaceChild(table, blueBar);
    }
  }

  // 4. Transpile grids into HTML tables optimized for Word
  const grids = clone.querySelectorAll('.grid');
  grids.forEach(grid => {
    const parent = grid.parentNode;
    if (!parent) return;

    // Check if this grid is already inside another table we processed
    let nestedInTable = false;
    let temp = grid.parentElement;
    while (temp && temp !== clone) {
      if (temp.tagName === 'TABLE') {
        nestedInTable = true;
        break;
      }
      temp = temp.parentElement;
    }
    if (nestedInTable) return;

    const children = Array.from(grid.children);
    if (children.length === 0) return;

    const gridClass = grid.className || '';

    // A. Detect Signature Blocks (e.g., contains 'signature' or signature keywords)
    const isSignature = gridClass.includes('signature') || 
                        gridClass.includes('sig-') ||
                        grid.innerHTML.includes('Kepala Sekolah') || 
                        grid.innerHTML.includes('NIP.') ||
                        grid.innerHTML.includes('Penyusun') ||
                        grid.innerHTML.includes('Mengetahui');

    if (isSignature) {
      // For signature boxes, render side-by-side columns using a 1-row borderless table
      const table = document.createElement('table');
      table.className = 'no-border-table';
      table.setAttribute('border', '0');
      table.style.width = '100%';
      table.style.borderCollapse = 'collapse';
      table.style.border = 'none';
      table.style.marginTop = '30px';

      const tr = document.createElement('tr');
      const cellWidth = Math.floor(100 / children.length) + '%';

      children.forEach(child => {
        const td = document.createElement('td');
        td.style.width = cellWidth;
        td.style.border = 'none';
        td.style.textAlign = 'center';
        td.style.fontFamily = '"Times New Roman", Times, serif';
        td.style.fontSize = '11pt';
        td.style.verticalAlign = 'top';
        td.innerHTML = child.innerHTML;
        tr.appendChild(td);
      });

      table.appendChild(tr);
      if (parent.contains(grid)) {
        parent.replaceChild(table, grid);
      }
      return;
    }

    // B. Detect Profile / Metadata list (e.g., has 'grid-cols-[200px_auto]' or is a metadata panel)
    const isProfileGrid = gridClass.includes('grid-cols-[200px') || 
                          gridClass.includes('metadata') || 
                          gridClass.includes('info-') ||
                          gridClass.includes('identitas') ||
                          (children.length % 2 === 0 && !gridClass.includes('col-span') && children.length <= 14);

    if (isProfileGrid) {
      const table = document.createElement('table');
      table.className = 'no-border-table';
      table.setAttribute('border', '0');
      table.setAttribute('align', 'center');
      table.style.width = '60%';
      table.style.marginLeft = 'auto';
      table.style.marginRight = 'auto';
      table.style.borderCollapse = 'collapse';
      table.style.border = 'none';
      table.style.marginTop = '15px';
      table.style.marginBottom = '15px';

      for (let i = 0; i < children.length; i += 2) {
        const keyNode = children[i];
        const valNode = children[i+1];
        if (!keyNode || !valNode) continue;

        const tr = document.createElement('tr');
        
        const tdKey = document.createElement('td');
        tdKey.style.width = '45%';
        tdKey.style.fontWeight = 'bold';
        tdKey.style.fontSize = '11pt';
        tdKey.style.fontFamily = '"Times New Roman", Times, serif';
        tdKey.style.border = 'none';
        tdKey.style.padding = '4px 0';
        tdKey.innerHTML = keyNode.innerHTML.replace(/:/g, '').trim();

        const tdVal = document.createElement('td');
        tdVal.style.width = '55%';
        tdVal.style.fontSize = '11pt';
        tdVal.style.fontFamily = '"Times New Roman", Times, serif';
        tdVal.style.border = 'none';
        tdVal.style.padding = '4px 0';
        
        let valHTML = valNode.innerHTML.trim();
        if (valHTML.startsWith(':')) {
          valHTML = valHTML.substring(1).trim();
        } else if (valHTML.includes('<span>:</span>')) {
          valHTML = valHTML.replace('<span>:</span>', '').trim();
        }
        tdVal.innerHTML = `: ${valHTML}`;

        tr.appendChild(tdKey);
        tr.appendChild(tdVal);
        table.appendChild(tr);
      }
      if (parent.contains(grid)) {
        parent.replaceChild(table, grid);
      }
      return;
    }

    // C. Default Grid Fallback: Render each grid child sequentially as a block
    const table = document.createElement('table');
    table.className = 'no-border-table';
    table.setAttribute('border', '0');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    table.style.border = 'none';

    children.forEach(child => {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.style.border = 'none';
      td.style.padding = '4px 0';
      td.style.fontFamily = '"Times New Roman", Times, serif';
      td.innerHTML = child.innerHTML;
      tr.appendChild(td);
      table.appendChild(tr);
    });
    
    if (parent.contains(grid)) {
      parent.replaceChild(table, grid);
    }
  });

  // 5. Handle standard tables (remove border:none overrides so Word renders formal black borders)
  const tables = clone.querySelectorAll('table');
  tables.forEach(table => {
    // Force classical black thin borders for lists and tables
    const tableClass = table.className || '';
    if (!tableClass.includes('no-border-table') && !table.style.border.includes('none')) {
      table.setAttribute('border', '1');
      table.style.border = '1pt solid #000000';
      table.style.borderCollapse = 'collapse';
      table.style.width = '100%';
      
      const cells = table.querySelectorAll('th, td');
      cells.forEach(cell => {
        const c = cell as HTMLElement;
        c.style.border = '1pt solid #000000';
        c.style.padding = '5px';
        c.style.fontFamily = '"Times New Roman", Times, serif';
      });
    }
  });

  // 6. Transpile "Helaian 2" or page boundaries into physical page breaks
  const helaianDivs = clone.querySelectorAll('.my-10.py-6.border-t-2');
  helaianDivs.forEach(div => {
    const br = document.createElement('br');
    br.setAttribute('clear', 'all');
    br.setAttribute('style', 'page-break-before:always');
    div.parentNode?.replaceChild(br, div);
  });

  // Render text-justify fully in Word
  const paragraphs = clone.querySelectorAll('p, div, span, td');
  paragraphs.forEach((el: any) => {
    if (el.className && el.className.includes('text-justify')) {
      el.style.textAlign = 'justify';
      el.style.textJustify = 'inter-word';
    }
  });

  // Construct Microsoft Word document standard header
  const html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${filename}</title>
      <!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        @page {
          size: 8.5in 13in; /* Indonesian F4 format / custom letter size binding standard */
          margin: 1.0in 0.8in 1.0in 1.25in; /* 1.25 inch Left Margin (3.17cm) represents binding perfectly */
        }
        @page BookSection {
          size: 8.5in 13in;
          margin: 1.0in 0.8in 1.0in 1.25in;
        }
        body { 
          font-family: "Times New Roman", Times, serif; 
          font-size: 11pt; 
          line-height: 1.4;
          color: #000000;
        }
        div.Section1 {
          page: BookSection;
        }
        h1 { font-family: "Times New Roman", Times, serif; font-size: 18pt; font-weight: bold; text-align: center; margin-bottom: 12pt; }
        h2 { font-family: "Times New Roman", Times, serif; font-size: 14pt; font-weight: bold; margin-top: 18pt; margin-bottom: 6pt; }
        h3 { font-family: "Times New Roman", Times, serif; font-size: 12pt; font-weight: bold; margin-top: 12pt; margin-bottom: 4pt; }
        p { font-family: "Times New Roman", Times, serif; font-size: 11pt; text-align: justify; text-justify: inter-word; margin-bottom: 8pt; }
        table { border-collapse: collapse; width: 100%; margin-top: 10pt; margin-bottom: 10pt; }
        th { font-weight: bold; background-color: #f2f2f2; text-align: center; }
        td, th { padding: 6px; vertical-align: top; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .font-bold { font-weight: bold; }
        .italic { font-style: italic; }
        .whitespace-pre-wrap { white-space: pre-wrap; }
        .uppercase { text-transform: uppercase; }
        
        table.no-border-table, table.no-border-table td, table.no-border-table th {
          border: none !important;
          border-width: 0 !important;
        }

        /* 
         * Extreme High Preservation style overrides for Indonesian Cover Page (Sampul) 
         * to guarantee everything fits on exactly 1 single page.
         */
        #print-section-sampul {
          width: 100% !important;
          text-align: center !important;
        }
        #print-section-sampul table {
          margin-top: 4pt !important;
          margin-bottom: 8pt !important;
        }
        #print-section-sampul h1 {
          font-family: "Times New Roman", Times, serif !important;
          font-size: 20pt !important;
          margin: 4pt 0 !important;
          line-height: 1.1 !important;
        }
         #print-section-sampul h2 {
          font-family: "Times New Roman", Times, serif !important;
          font-size: 12pt !important;
          margin: 3pt 0 !important;
          line-height: 1.1 !important;
        }
        #print-section-sampul p {
          font-family: "Times New Roman", Times, serif !important;
          font-size: 11pt !important;
          text-align: center !important;
          margin: 2pt 0 !important;
          padding: 0 !important;
          line-height: 1.2 !important;
        }
        #print-section-sampul .my-16 {
          margin-top: 14pt !important;
          margin-bottom: 14pt !important;
        }
        #print-section-sampul .mb-20 {
          margin-bottom: 15pt !important;
        }
        #print-section-sampul .space-y-4 > p {
          margin: 2pt 0 !important;
          font-size: 10.5pt !important;
          line-height: 1.2 !important;
        }
        #print-section-sampul .space-y-3 > h1 {
          font-size: 24pt !important;
          margin: 0 !important;
          line-height: 1.1 !important;
        }
        #print-section-sampul .max-w-2xl {
          margin-top: 10pt !important;
          margin-bottom: 0 !important;
        }
      </style>
    </head>
    <body>
      <div class="Section1">
        ${clone.innerHTML}
      </div>
    </body>
    </html>
  `;

  // Create standard Office Blob
  const blob = new Blob(['\ufeff', html], {
    type: 'application/msword'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.doc`;
  document.body.appendChild(link);
  
  // Save blob
  const nav = window.navigator as any;
  if (nav && nav.msSaveOrOpenBlob) {
    nav.msSaveOrOpenBlob(blob, `${filename}.doc`); 
  } else {
    link.click();
  }
  
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
