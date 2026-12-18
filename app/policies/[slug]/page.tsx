import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { policyFor } from "@/lib/policies";
import { getLang, getT } from "@/lib/lang-server";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = policyFor(await getLang(), (await params).slug);
  return { title: p?.title ?? (await getT())("ไม่พบหน้า") };
}

export default async function PolicyPage({ params }: P) {
  const p = policyFor(await getLang(), (await params).slug);
  if (!p) notFound();
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="page-title">{p.title}</h1>
      <div className="prose-policy mt-6" dangerouslySetInnerHTML={{ __html: p.html }} />
    </div>
  );
}
