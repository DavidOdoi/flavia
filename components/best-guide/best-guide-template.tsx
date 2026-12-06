import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowDown, ArrowUpRight, BookOpen, CalendarDays, Compass, ListChecks, Target } from "lucide-react";
import { ProductFinder, ComparisonTable } from "./guide-tools";
import { SubscriptionCalculator } from "./subscription-calculator";
import { billingLabels, featureStatus, formatPrice, productDestination,
  type BestGuide, type Product,
} from "@/data/best-guides";
import { guideDestinations } from "@/data/guide-destinations";
import { siteUrl } from "@/data/site-url";
import "./best-guide.css";

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
const productIcons = { calendar: CalendarDays, targets: Target, list: ListChecks, book: BookOpen, discover: Compass };
const billingModes = ["monthly", "annual", "oneTime"] as const;

export function bestGuideMetadata(guide: BestGuide): Metadata {
  const canonical = siteUrl(guide.path);
  return {
    title: { absolute: guide.seoTitle },
    description: guide.description,
    alternates: { canonical },
    robots: guide.draft || process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : undefined,
    openGraph: { type: "article", title: guide.seoTitle, description: guide.description, url: canonical,
      siteName: "Flavia Wellness",
      images: guide.heroImage ? [{ url: siteUrl(guide.heroImage.src), width: guide.heroImage.width, height: guide.heroImage.height, alt: guide.heroImage.alt }] : undefined,
      modifiedTime: `${guide.updated}T00:00:00Z`, locale: "en_US" },
  };
}

function ExternalAction({ product, country }: { product: Product; country: string }) {
  const destination = guideDestinations[product.id];
  if (!destination) return null;
  const { href, rel } = productDestination(destination, country);
  return <a className="guide-button guide-button-light" href={href} rel={rel}>
    {product.cta ?? "Visit website"} <ArrowUpRight size={17} aria-hidden="true" />
  </a>;
}

function ProductImage({ imagery }: { imagery: Product["imagery"] }) {
  if (!imagery) return null;
  return <figure className="guide-product-image">
    <Image src={imagery.src} alt={imagery.alt} width={imagery.width} height={imagery.height}
      sizes="(max-width: 700px) 90vw, 380px" />
    <figcaption>{imagery.caption} <a href={imagery.source}>Image source</a></figcaption>
  </figure>;
}

function CostSummary({ product }: { product: Product }) {
  const documented = billingModes.filter((billing) => typeof product.prices?.[billing] === "number" ||
    (billing === "annual" && product.annualMonthlyEquivalent !== undefined));
  return <>
    <span>{product.freePlan === undefined ? "Free plan unverified" : product.freePlan ? "Permanent free plan" : "Paid plans"}</span>
    {product.priceSummary ? <span>{product.priceSummary}</span> : documented.length
      ? documented.map((billing) => <span key={billing}>{billingLabels[billing]} · {formatPrice(product, billing)}</span>)
      : <span>Check current paid pricing</span>}
  </>;
}

function ProductIcon({ product }: { product: Product }) {
  const Icon = product.icon ? productIcons[product.icon] : null;
  return Icon ? <span className="guide-product-icon"><Icon size={20} aria-hidden="true" /></span> : null;
}

function TopPicks({ guide }: { guide: BestGuide }) {
  return <section className="guide-section guide-top-picks" id="top-picks" aria-labelledby="guide-top-title">
    <div className="guide-section-heading"><h2 id="guide-top-title">Top picks at a glance</h2>
      <p>Start with the job you need help with. Open a profile for the details behind each pick.</p></div>
    <ul className="guide-picks">
      {guide.products.map((product) => {
        const features = product.review.benefits;
        return <li className="guide-panel guide-pick" key={product.id}>
          <div className="guide-pick-heading">
            {product.logo ? <Image className="guide-app-logo" src={product.logo.src} alt={product.logo.alt}
              width={product.logo.width} height={product.logo.height} sizes="42px" /> : <ProductIcon product={product} />}
            <h3>{product.name}</h3>
          </div>
          <p className="guide-use">{product.use}</p>
          {guide.subscriptions && <div className="guide-pricing"><CostSummary product={product} /></div>}
          {features.length > 0 && <ul className="guide-feature-summary">{features.map((label) => <li key={label}>{label}</li>)}</ul>}
          <p className="guide-pick-caveat">{product.limitation}</p>
          <div className="guide-pick-end">
            <a href={`#${product.id}`} aria-label={`Read the ${product.name} profile`}>Read profile <ArrowDown size={15} aria-hidden="true" /></a>
            <ExternalAction product={product} country={guide.country} />
          </div>
        </li>;
      })}
    </ul>
  </section>;
}

function GuideMarkdown({ children }: { children: string }) {
  return <div className="guide-prose"><Markdown skipHtml remarkPlugins={[remarkGfm]} components={{
    table: ({ node: _node, ...props }) => <div className="guide-table-wrapper guide-prose-table" role="region"
      tabIndex={0} aria-label="Price comparison"><table {...props} /></div>,
  }}>{children}</Markdown></div>;
}

function ReviewSection({ section, product }: { section: Product["review"]["sections"][number]; product: Product }) {
  const context = /pricing/i.test(section.title) ? "pricing" : /^How /.test(section.title) ? "workflow" : undefined;
  const sources = context ? product.sources?.filter((source) => source.context === context) : undefined;
  return <div><h4>{section.title}</h4><GuideMarkdown>{section.text}</GuideMarkdown>
    {!!sources?.length && <ul className="guide-source-links">{sources.map(({ label, href }) =>
      <li key={href}><a href={href}>{label} <ArrowUpRight size={14} aria-hidden="true" /></a></li>)}</ul>}
  </div>;
}

function ProductProfiles({ guide }: { guide: BestGuide }) {
  return <section id="app-profiles" className="guide-section" aria-labelledby="profile-title">
    <div className="guide-section-heading"><h2 id="profile-title">{guide.sections.profiles}</h2></div>
    {guide.products.map((product) => {
      const details = product.review.sections.filter(({ title }) => title !== "Pros" && title !== "Cons");
      const prosCons = product.review.sections.filter(({ title }) => title === "Pros" || title === "Cons");
      const audience = details.find(({ title }) => title.startsWith("Who should"));
      const supported = guide.devices?.filter(({ id }) => ["available", "free", "paid"].includes(featureStatus(product, id)));
      return <section className="guide-panel guide-profile" id={product.id} key={product.id}>
        <div className="guide-profile-top"><div className="guide-profile-name"><ProductIcon product={product} /><div>
          <h3>{product.name}</h3><p className="guide-use">Best for {product.use.toLowerCase()}</p>
        </div></div><ExternalAction product={product} country={guide.country} /></div>
        <ProductImage imagery={product.imagery} />
        <GuideMarkdown>{product.review.atGlance}</GuideMarkdown>
        {!!supported?.length && <p className="guide-caption">Platforms · {supported.map(({ id, label }) =>
          id === "desktop" ? product.featureNotes?.desktop?.replace(/\.$/, "") ?? label : label).join(" · ")}</p>}
        <div className="guide-profile-columns guide-review-sections">
          {details.filter((section) => section !== audience).map((section) => <ReviewSection section={section} product={product} key={section.title} />)}
        </div>
        {!!prosCons.length && <div className="guide-profile-columns guide-pros-cons">
          {prosCons.map((section) => <ReviewSection section={section} product={product} key={section.title} />)}
        </div>}
        {audience && <div className="guide-profile-audience"><ReviewSection section={audience} product={product} /></div>}
      </section>;
    })}
  </section>;
}

export function BestGuideTemplate({ guide }: { guide: BestGuide }) {
  const url = siteUrl(guide.path);
  const sponsored = guide.products.some(({ id }) => guideDestinations[id] && productDestination(guideDestinations[id], guide.country).sponsored);
  const toolProps = { products: guide.products, criteria: guide.criteria, devices: guide.devices, goals: guide.goals, pricing: !!guide.subscriptions, featuredComparison: guide.featuredComparison };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", "@id": `${url}#article`, url, headline: guide.title, description: guide.description,
        dateModified: guide.updated, author: { "@type": "Organization", name: guide.author },
        publisher: { "@type": "Organization", name: "Flavia Wellness", url: siteUrl("/") }, inLanguage: "en-US", mainEntityOfPage: url, image: guide.heroImage ? siteUrl(guide.heroImage.src) : undefined },
      { "@type": "BreadcrumbList", "@id": `${url}#breadcrumbs`, itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
        { "@type": "ListItem", position: 2, name: guide.categoryName, item: siteUrl(guide.categoryUrl) },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ] },
      { "@type": "ItemList", "@id": `${url}#top-picks`, itemListOrder: "https://schema.org/ItemListUnordered",
        itemListElement: guide.products.map((product, index) => ({
          "@type": "ListItem", position: index + 1, name: product.name, url: `${url}#${product.id}`,
        })) },
    ],
  };
  return <article className="shell best-guide">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll("<", "\\u003c") }} />
    <nav className="guide-breadcrumb" aria-label="Breadcrumb">
      <ol><li><Link href="/">Home</Link></li><li><Link href={guide.categoryUrl}>{guide.categoryName}</Link></li><li aria-current="page">{guide.breadcrumb}</li></ol>
    </nav>
    <header className="guide-hero">
      <div className="guide-hero-copy">
        <p className="guide-category">{guide.category}</p>
        <h1>{guide.title}</h1>
        <p className="guide-lede">{guide.intro[0]}</p>
        <p className="guide-byline">{guide.author} <span aria-hidden="true">·</span>
          {" "}<time dateTime={guide.updated}>{dateFormatter.format(new Date(`${guide.updated}T00:00:00Z`))}</time></p>
        {guide.draft && <p className="guide-caption">Editorial draft</p>}
        <div className="guide-hero-actions">
          <a className="guide-button guide-button-primary" href="#comparison">Compare the apps <ArrowDown size={16} aria-hidden="true" /></a>
          <a className="guide-button guide-button-light" href="#finder">Find my match</a>
        </div>
        {sponsored && <p className="guide-disclosure">Flavia Wellness may earn a commission if you purchase through certain links on this page. Our recommendations are based on editorial research and are independent of commission amounts.</p>}
      </div>
      {guide.heroImage && <Image className="guide-hero-image" {...guide.heroImage}
        sizes="(max-width: 640px) calc(100vw - 44px), (max-width: 1000px) 40vw, 440px" preload />}
    </header>
    <nav className="guide-jump" aria-label="On this page">
      <a href="#top-picks">Top picks</a><a href="#comparison">Side-by-side comparison</a><a href="#finder">Find my match</a>
      {guide.subscriptions && <a href="#subscription-cost">Compare costs</a>}<a href="#methodology">Our research</a>
    </nav>
    <TopPicks guide={guide} />
    <ComparisonTable {...toolProps} />
    <ProductFinder {...toolProps} />
    <div className="guide-intro">{guide.intro.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    <ProductProfiles guide={guide} />
    <section className="guide-section guide-copy" id="lifestyle">
      <h2>{guide.sections.scenarios}</h2>
      <GuideMarkdown>{guide.scenarios}</GuideMarkdown>
    </section>
    {guide.subscriptions && <SubscriptionCalculator products={guide.products} defaultProduct={guide.subscriptions.defaultProduct} />}
    <section className="guide-section guide-copy" id="buying-guide"><h2>{guide.sections.buyerTips}</h2>
      <ol className="guide-tips">{guide.buyerTips.map(({ title, text }) => <li key={title}><h3>{title}</h3><GuideMarkdown>{text}</GuideMarkdown></li>)}</ol>
    </section>
    <section className="guide-section guide-copy" id="methodology"><h2>{guide.sections.methodology}</h2>
      <GuideMarkdown>{guide.methodology}</GuideMarkdown>
    </section>
    <section className="guide-section guide-copy" id="related-tools"><h2>Related Flavia resources</h2>
      <ul>{guide.related.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
    </section>
    <section className="guide-section guide-copy" id="faq"><h2>Frequently asked questions</h2>
      {guide.faqs.map(({ question, answer }) => <div className="guide-faq" key={question}><h3>{question}</h3><GuideMarkdown>{answer}</GuideMarkdown></div>)}
    </section>
    <section className="guide-section guide-copy" id="conclusion"><h2>Conclusion</h2><GuideMarkdown>{guide.conclusion}</GuideMarkdown></section>
    <section className="guide-section guide-copy" id="sources"><h2>Sources and verification status</h2>
      <ul className="guide-evidence">{guide.evidence.map((source) => <li key={source.url}>
        <a href={source.url}>{source.title} <ArrowUpRight size={15} aria-hidden="true" /></a>
        <p className="guide-caption">{source.region} · {source.tier} · Platform: {source.platform}
          {" · "}{source.status === "confirmed" && source.checkedOn ? `Research reviewed ${dateFormatter.format(new Date(`${source.checkedOn}T00:00:00Z`))}`
            : source.status === "brief" ? "Supplied research · independent verification pending" : "Independent verification pending"}</p>
        <ul>{source.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      </li>)}</ul>
    </section>
  </article>;
}
