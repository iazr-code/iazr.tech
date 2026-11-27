"use client";

import { ScanLine } from "lucide-react";

import { emit, PAGE_EVENTS } from "@/lib/events";

/** Opens the camera scanner that the flow section on the same page hosts. */
export function ScannerButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn btn--primary" onClick={() => emit(PAGE_EVENTS.scanner)}>
      <ScanLine className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
