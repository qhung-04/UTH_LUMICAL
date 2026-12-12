"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-brand">
      <Printer size={15} />
      In hoặc lưu PDF 300 DPI
    </button>
  );
}
