import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideView } from "@/components/guide-view";
import { cachedGuide, getGuide, guides } from "@/lib/guides";
import { LiveGuideLoader } from "./live-guide-loader";

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);

  if (guide) {
    return {
      title: `${guide.appName} OAuth app setup guide`,
      description: guide.tagline,
    };
  }

  if (slug === cachedGuide.slug) {
    return {
      title: `${cachedGuide.appName} OAuth guide (live agent sample)`,
      description: cachedGuide.tagline,
    };
  }

  if (slug.startsWith("live-")) {
    return { title: "Live-generated OAuth guide" };
  }

  return {};
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const guide = getGuide(slug);
  if (guide) {
    return <GuideView guide={guide} />;
  }

  if (slug === cachedGuide.slug) {
    return <LiveGuideLoader slug={slug} fallback={cachedGuide} />;
  }

  if (slug.startsWith("live-")) {
    return <LiveGuideLoader slug={slug} />;
  }

  notFound();
}
