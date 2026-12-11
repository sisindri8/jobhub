'use client';
import { FileDown } from 'lucide-react';
export default function PrintButton() {
  return <button onClick={() => window.print()} className="btn-ghost no-print"><FileDown className="h-4 w-4" />Download PDF</button>;
}
