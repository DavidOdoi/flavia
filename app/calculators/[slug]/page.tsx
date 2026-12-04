import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { CalculatorForm } from "@/components/calculator-form";
import { CALCULATORS, getCalculatorBySlug } from "@/data/calculators";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CALCULATORS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const calculator = getCalculatorBySlug((await params).slug);
  return { title: calculator?.title, description: calculator?.summary };
}

export default async function CalculatorPage({ params }: Props) {
  const { slug } = await params;
  const calculator = getCalculatorBySlug(slug);
  if (!calculator || (slug !== "tdee" && slug !== "macro" && slug !== "bmi" && slug !== "1rm")) notFound();

  return <div className="shell inner-page">
    <Link className="back-link" href="/calculators"><ArrowLeft size={16} /> All calculators</Link>
    <p className="eyebrow">{calculator.category}</p>
    <h1>{calculator.title}</h1>
    <p className="page-intro">{calculator.summary}</p>
    <CalculatorForm slug={slug} />
  </div>;
}
