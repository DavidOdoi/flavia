import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getSection, sections } from "@/data/editorial";

type Props = { params: Promise<{ section: string; slug: string }> };

export function generateStaticParams() {
  return Object.entries(sections).flatMap(([section, library]) =>
    library.articles.map(({ id: slug }) => ({ section, slug })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, slug } = await params;
  const article = getSection(section)?.articles.find(({ id }) => id === slug);
  return { title: article?.title, description: article?.summary };
}

export default async function ArticlePage({ params }: Props) {
  const { section, slug } = await params;
  const library = getSection(section);
  const article = library?.articles.find(({ id }) => id === slug);
  if (!library || !article) notFound();

  return <article className="shell inner-page">
    <Link className="back-link" href={`/${section}`}><ArrowLeft size={16} /> All {library.name.toLowerCase()}</Link>
    <p className="eyebrow">{library.label}</p>
    <h1>{article.title}</h1>
    <p className="page-intro">{article.summary}</p>
    <div className="article-grid">
      <div className="panel article-copy">
        <div className="article-tags">{article.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        <h2>{article.heading}</h2>
        <ul>{article.points.map((point) => <li key={point}>{point}</li>)}</ul>
        {article.detail && <p>{article.detail}</p>}
        {section === "workouts" && <Link className="text-link" href="/calculators/1rm">Estimate your one-rep max <ArrowUpRight size={17} /></Link>}
        {section === "nutrition" && <Link className="text-link" href="/calculators/macro">Calculate your macros <ArrowUpRight size={17} /></Link>}
      </div>
      <div className="article-image"><Image src={article.image} alt="" fill sizes="(max-width: 800px) 100vw, 40vw" /></div>
    </div>
  </article>;
}
