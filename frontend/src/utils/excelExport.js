// Utility to export tabular data as a CSV file that opens in Excel.
// No external library required. Adds a UTF-8 BOM so ₹ and Arabic/Unicode
// text display correctly in Excel.

export const exportToCSV = (filename, headers, rows) => {
  // Sanitize filename to remove invalid characters
  const safeFilename = filename.replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_');

  const escapeCell = (value) => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerRow = headers.map(escapeCell).join(',');
  const bodyRows = rows.map((row) => headers.map((_, idx) => escapeCell(row[idx])).join(','));

  const csv = [headerRow, ...bodyRows].join('\r\n');
  // Prepend BOM (\uFEFF) for proper UTF-8 encoding recognition in Excel
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeFilename.endsWith('.csv') ? safeFilename : `${safeFilename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

