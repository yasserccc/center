/**
 * Utility for exporting data to a printable PDF format using a hidden iframe.
 * This approach is extremely reliable inside iframe environments and doesn't require bulky libraries.
 */

interface PDFExportOptions {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: string[][];
  summaryCards?: { title: string; value: string | number; color?: string }[];
}

export const exportToPDF = ({
  title,
  subtitle = `تاريخ التصدير: ${new Date().toLocaleDateString('ar-EG')} - الوقت: ${new Date().toLocaleTimeString('ar-EG')}`,
  headers,
  rows,
  summaryCards = []
}: PDFExportOptions) => {
  let centerName = 'سنتر اليسر التعليمي';
  try {
    const saved = localStorage.getItem('edu_center_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      const settingsObj = Array.isArray(parsed) ? parsed[0] : parsed;
      if (settingsObj && settingsObj.centerName) {
        centerName = settingsObj.centerName;
      }
    }
  } catch (e) {
    console.error(e);
  }

  // Create an iframe to hold the print document
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  iframe.style.zIndex = '-1000';
  
  document.body.appendChild(iframe);
  
  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (!doc) {
    console.error('Could not access iframe document');
    return;
  }

  // Generate Summary Cards HTML
  const summaryHTML = summaryCards.length > 0 
    ? `
      <div class="meta-grid">
        ${summaryCards.map(card => `
          <div class="meta-card">
            <div class="meta-title">${card.title}</div>
            <div class="meta-value" style="color: ${card.color || '#0f172a'}">${card.value}</div>
          </div>
        `).join('')}
      </div>
    `
    : '';

  // Generate Table Header HTML
  const headerHTML = `
    <tr>
      ${headers.map(h => `<th>${h}</th>`).join('')}
    </tr>
  `;

  // Generate Table Rows HTML
  const rowsHTML = rows.map(row => `
    <tr>
      ${row.map(cell => `<td>${cell || '-'}</td>`).join('')}
    </tr>
  `).join('');

  // Assemble HTML content
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap');
        
        * {
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Cairo', sans-serif;
          direction: rtl;
          text-align: right;
          color: #1e293b;
          padding: 30px;
          background-color: #white;
          margin: 0;
        }
        
        .header {
          border-bottom: 2px solid #1e3a8a;
          padding-bottom: 16px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .logo-section {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .logo-box {
          width: 44px;
          height: 44px;
          background-color: #1e3a8a;
          color: white;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          font-weight: 800;
          box-shadow: 0 4px 6px -1px rgba(30, 58, 138, 0.2);
        }
        
        .brand-name {
          font-size: 18px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.2;
        }
        
        .brand-desc {
          font-size: 10px;
          color: #64748b;
          font-weight: 600;
        }
        
        .report-info {
          text-align: left;
        }
        
        .title {
          font-size: 22px;
          font-weight: 800;
          color: #1e3a8a;
          margin: 0;
        }
        
        .subtitle {
          font-size: 11px;
          color: #64748b;
          margin-top: 6px;
          font-weight: 600;
        }
        
        .meta-grid {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 16px;
          border-radius: 12px;
        }
        
        .meta-card {
          flex: 1;
          background: white;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid #f1f5f9;
          box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }
        
        .meta-title {
          color: #64748b;
          font-weight: 700;
          font-size: 11px;
        }
        
        .meta-value {
          color: #0f172a;
          font-weight: 800;
          font-size: 14px;
          margin-top: 4px;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
          font-size: 11px;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        
        th {
          background-color: #1e3a8a;
          color: white;
          font-weight: 700;
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          text-align: right;
        }
        
        td {
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          color: #334155;
          font-weight: 500;
        }
        
        tr:nth-child(even) {
          background-color: #f8fafc;
        }
        
        tr:hover {
          background-color: #f1f5f9;
        }
        
        .footer {
          text-align: center;
          font-size: 10px;
          color: #94a3b8;
          border-top: 1px solid #e2e8f0;
          padding-top: 16px;
          margin-top: 40px;
          font-weight: 600;
        }
        
        @media print {
          body {
            padding: 0;
            background-color: white;
          }
          .meta-grid {
            background-color: #f8fafc !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          th {
            background-color: #1e3a8a !important;
            color: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          tr:nth-child(even) {
            background-color: #f8fafc !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-section">
          <div class="logo-box">${centerName.charAt(0)}</div>
          <div>
            <div class="brand-name">${centerName}</div>
            <div class="brand-desc">النظام السحابي الذكي لإدارة السناتر والمتابعة الشاملة</div>
          </div>
        </div>
        
        <div class="report-info">
          <h1 class="title">${title}</h1>
          <div class="subtitle">${subtitle}</div>
        </div>
      </div>
      
      ${summaryHTML}
      
      <table>
        <thead>
          ${headerHTML}
        </thead>
        <tbody>
          ${rowsHTML}
        </tbody>
      </table>
      
      <div class="footer">
        تم توليد هذا التقرير آلياً عبر نظام ${centerName} المطور © 2026 - بوابة الإشراف والمتابعة الفورية للسناتر
      </div>
      
      <script>
        // Auto trigger print when loaded
        window.addEventListener('DOMContentLoaded', () => {
          setTimeout(() => {
            window.print();
          }, 500);
        });
      </script>
    </body>
    </html>
  `;

  doc.open();
  doc.write(htmlContent);
  doc.close();

  // Remove the iframe after printing dialog closes (give it ample time)
  setTimeout(() => {
    document.body.removeChild(iframe);
  }, 10000);
};
