import Link from "next/link";
import { Route } from "lucide-react";
import { site } from "@/lib/labels";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-white">
              <Route className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-semibold tracking-tight">{site.name}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-500">
            OAuth app setup guides for AI agent builders. Know the effort, the wait, and the blockers before you
            start registering.
          </p>
        </div>

        <div className="flex gap-12 text-sm">
          <div>
            <p className="label-caps">Product</p>
            <ul className="mt-3 space-y-2 text-zinc-600">
              <li>
                <Link href="/" className="hover:text-zinc-900">
                  Guide library
                </Link>
              </li>
              <li>
                <Link href="/generate" className="hover:text-zinc-900">
                  Live agent
                </Link>
              </li>
              <li>
                <Link href="/verification" className="hover:text-zinc-900">
                  Verification log
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="label-caps">Guides</p>
            <ul className="mt-3 space-y-2 text-zinc-600">
              <li>
                <Link href="/guides/github" className="hover:text-zinc-900">
                  GitHub
                </Link>
              </li>
              <li>
                <Link href="/guides/gmail" className="hover:text-zinc-900">
                  Gmail
                </Link>
              </li>
              <li>
                <Link href="/guides/salesforce" className="hover:text-zinc-900">
                  Salesforce
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-zinc-100">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Guides are research aids, not legal or procurement advice. Confirm against the live portal before production.</p>
          <p>Every guide is labeled Verified, Docs-Based, or Uncertain — and none claims Verified without portal testing.</p>
        </div>
      </div>
    </footer>
  );
}
