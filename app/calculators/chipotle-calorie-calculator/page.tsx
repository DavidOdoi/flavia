import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { chipotleArticle, chipotleIntroduction } from "@/data/chipotle-article";
import { siteUrl } from "@/data/site-url";
import { MealBuilder } from "./meal-builder";
import "./chipotle.css";

const path = "/calculators/chipotle-calorie-calculator";
const title = "Chipotle Calorie Calculator – Free Nutrition & Macro Tool";
const description = "Use our free Chipotle calorie calculator to build your meal and calculate calories, protein, carbs, fat, fiber and sodium for bowls, burritos and tacos.";
const canonical = siteUrl(path);

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, siteName: "Flavia Wellness", locale: "en_US", type: "website" },
  twitter: { card: "summary", title, description },
  robots: process.env.VERCEL_ENV === "preview" ? { index: false, follow: true } : undefined,
};

const components: Components = {
  table({ node: _node, ...props }) {
    return <div className="chipotle-table" tabIndex={0} role="region" aria-label="Nutrition data table"><table {...props} /></div>;
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage", "@id": canonical, url: canonical, name: title,
      description, inLanguage: "en-US", mainEntity: { "@id": canonical + "#calculator" },
      breadcrumb: { "@id": canonical + "#breadcrumbs" },
    },
    {
      "@type": "WebApplication", "@id": canonical + "#calculator", name: "Chipotle Calorie Calculator",
      url: canonical, description, applicationCategory: "HealthApplication", operatingSystem: "Any",
      browserRequirements: "Requires JavaScript", isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: "Flavia Wellness", url: siteUrl("/") },
    },
    {
      "@type": "BreadcrumbList", "@id": canonical + "#breadcrumbs",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Calculators", item: siteUrl("/calculators") },
        { "@type": "ListItem", position: 3, name: "Chipotle Calorie Calculator", item: canonical },
      ],
    },
  ],
};

export default function ChipotleCalorieCalculator() {
  return <div className="shell inner-page chipotle-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <nav className="chipotle-breadcrumb" aria-label="Breadcrumb">
      <ol><li><Link href="/">Home</Link></li><li><Link href="/calculators">Calculators</Link></li>
        <li aria-current="page">Chipotle Calorie Calculator</li></ol>
    </nav>
    <h1>Chipotle Calorie Calculator</h1>
    <div className="chipotle-featured">
      <Image src="/images/chipotle-burrito-bowl.webp" alt="Chicken burrito bowl with rice, black beans, peppers, lettuce, and tomato salsa"
        fill preload sizes="(max-width: 720px) calc(100vw - 32px), 1280px" />
    </div>
    <div className="chipotle-intro"><Markdown skipHtml>{chipotleIntroduction}</Markdown></div>
    <MealBuilder />
    <article className="chipotle-article">
      <Markdown skipHtml remarkPlugins={[remarkGfm]} components={components}>{chipotleArticle}</Markdown>
    </article>
  </div>;
}
