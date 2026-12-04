import type { Metadata } from "next";
import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { siteUrl } from "@/data/site-url";
import "./calculator-page.css";

type PageDetails = { path: string; name: string; title: string; description: string; externalCalculator?: string };

export function calculatorMetadata({ path, title, description }: PageDetails): Metadata {
  const canonical = siteUrl(path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "Flavia Wellness", locale: "en_US", type: "website" },
    twitter: { card: "summary", title, description },
    robots: process.env.VERCEL_ENV === "preview" ? { index: false, follow: true } : undefined,
  };
}

const markdownComponents: Components = {
  table({ node: _node, ...props }) {
    return <div className="calculator-table" tabIndex={0} role="region" aria-label="Reference table"><table {...props} /></div>;
  },
};

export function CalculatorPage({ details, introduction, article, featured, className, children }: {
  details: PageDetails;
  introduction: string;
  article: string;
  featured?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const { path, name, title, description, externalCalculator } = details;
  const canonical = siteUrl(path);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage", "@id": canonical, url: canonical, name: title,
        description, inLanguage: "en-US",
        ...(externalCalculator
          ? { relatedLink: externalCalculator }
          : { mainEntity: { "@id": canonical + "#calculator" } }),
        breadcrumb: { "@id": canonical + "#breadcrumbs" },
      },
      ...(externalCalculator ? [] : [{
        "@type": "WebApplication", "@id": canonical + "#calculator", name, url: canonical, description,
        applicationCategory: "HealthApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
        publisher: { "@type": "Organization", name: "Flavia Wellness", url: siteUrl("/") },
      }]),
      {
        "@type": "BreadcrumbList", "@id": canonical + "#breadcrumbs",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Calculators", item: siteUrl("/calculators") },
          { "@type": "ListItem", position: 3, name, item: canonical },
        ],
      },
    ],
  };

  return <div className={`shell inner-page calculator-content${className ? ` ${className}` : ""}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <nav className="calculator-breadcrumb" aria-label="Breadcrumb">
      <ol><li><Link href="/">Home</Link></li><li><Link href="/calculators">Calculators</Link></li>
        <li aria-current="page">{name}</li></ol>
    </nav>
    <h1>{name}</h1>
    {featured}
    <div className="calculator-intro"><Markdown skipHtml>{introduction}</Markdown></div>
    {children}
    <article className="calculator-article">
      <Markdown skipHtml remarkPlugins={[remarkGfm]} components={markdownComponents}>{article}</Markdown>
    </article>
  </div>;
}
