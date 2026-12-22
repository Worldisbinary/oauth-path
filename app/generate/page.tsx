import { Suspense } from "react";
import type { Metadata } from "next";
import { GenerateClient } from "@/components/generate-client";

export const metadata: Metadata = {
  title: "Live agent",
  description:
    "Name any app or website and get a structured, schema-validated OAuth setup guide. Clearly labeled as docs-based.",
};

export default function GeneratePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl px-4 py-16 text-sm text-zinc-500 sm:px-6">Loading the live agent…</div>
      }
    >
      <GenerateClient />
    </Suspense>
  );
}
