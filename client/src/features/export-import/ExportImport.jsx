import { useRef } from 'react';
import toast from 'react-hot-toast';
import { exportService } from '../../api/services.js';

export default function ExportImport({ onImport }) {
  const fileRef = useRef(null);

  const doExport = async (format) => {
    try {
      const blob = await exportService.notes(format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `notes-${Date.now()}.${format === 'md' || format === 'markdown' ? 'md' : format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Export failed');
    }
  };

  const doImport = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const fd = new FormData();
      fd.append('file', f);
      const r = await exportService.import(fd);
      toast.success(`Imported ${r?.data?.imported || 0} notes`);
      onImport?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="export-import">
      <button type="button" className="btn ghost small" onClick={() => doExport('json')}>Export JSON</button>
      <button type="button" className="btn ghost small" onClick={() => doExport('md')}>Export MD</button>
      <button type="button" className="btn ghost small" onClick={() => doExport('pdf')}>Export PDF</button>
      <button type="button" className="btn ghost small" onClick={() => fileRef.current?.click()}>Import</button>
      <input ref={fileRef} type="file" accept="application/json" onChange={doImport} hidden />
    </div>
  );
}