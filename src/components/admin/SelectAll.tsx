'use client';
export default function SelectAll() {
  return <input type="checkbox" aria-label="Select all" onChange={(e) => { const f = e.currentTarget.form; f?.querySelectorAll<HTMLInputElement>('input[name=ids]').forEach((c) => (c.checked = e.currentTarget.checked)); }} />;
}
