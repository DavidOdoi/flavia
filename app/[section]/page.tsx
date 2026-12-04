import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getSection, sections } from "@/data/editorial";

type Props = { params: Promise<{ section: string }> };

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = getSection((await params).section);
  return { title: section?.name, description: section?.description };
}

export default async function LibraryPage({ params }: Props) {
  const { section } = await params;
  const library = getSection(section);
  if (!library) notFound();

  return <div className="shell inner-page">
    <p className="eyebrow">{library.label}</p>
    <h1>{library.title}</h1>
    <p className="page-intro">{library.description}</p>
    <div className="editorial-grid">
      {library.articles.map((article) => <Link href={`/${section}/${article.id}`} className="editorial-card" key={article.id}>
        <div className="editorial-image">
          <Image src={article.image} alt="" fill sizes="(max-width: 650px) 100vw, (max-width: 940px) 50vw, 33vw" /><span>{article.tags[0]}</span>
        </div>
        <div className="editorial-body"><h2>{article.title}</h2><p>{article.summary}</p><ArrowUpRight size={19} className="card-arrow" /></div>
      </Link>)}
    </div>
  </div>;
}
