import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ProductFinder, ComparisonTable } from "./guide-tools";
import { SubscriptionCalculator } from "./subscription-calculator";
import { billingLabels, featureStatus, formatPrice, productDestination,
  type BestGuide, type Product,
} from "@/data/best-guides";
import { guideDestinations } from "@/data/guide-destinations";
import { siteUrl } from "@/data/site-url";
import "./best-guide.css";

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
const billingModes = ["monthly", "annual", "oneTime"] as const;

export function bestGuideMetadata(guide: BestGuide): Metadata {
  const canonical = siteUrl(guide.path);
  return {
    title: { absolute: guide.seoTitle },
    description: guide.description,
    alternates: { canonical },
    robots: guide.draft || process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : undefined,
    openGraph: { type: "article", title: guide.seoTitle, description: guide.description, url: canonical,
      siteName: "Flavia Wellness", modifiedTime: `${guide.updated}T00:00:00Z`, locale: "en_US" },
  };
}

function ExternalAction({ product, country }: { product: Product; country: string }) {
  const destination = guideDestinations[product.id];
  if (!destination) return null;
  const { href, rel } = productDestination(destination, country);
  return <a className="guide-button guide-button-light" href={href} rel={rel} aria-label={`Visit the ${product.name} website`}>
    Visit website <ArrowUpRight size={17} aria-hidden="true" />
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
    {documented.length ? documented.map((billing) => <span key={billing}>{billingLabels[billing]} · {formatPrice(product, billing)}</span>)
      : <span>Price unverified</span>}
  </>;
}

function TopPicks({ guide }: { guide: BestGuide }) {
  return <section className="guide-section" id="top-picks" aria-labelledby="guide-top-title">
    <div className="guide-section-heading"><h2 id="guide-top-title">Top picks at a glance</h2>
      <p>Compare the shortlist by use case.</p></div>
    <ul className="guide-picks">
      {guide.products.map((product) => {
        const features = guide.criteria.filter(({ kind, id }) => kind === "feature" &&
          ["free", "paid", "available"].includes(featureStatus(product, id))).slice(0, 3);
        const supported = guide.devices?.filter(({ id }) => ["free", "paid", "available"].includes(featureStatus(product, id)));
        return <li className="guide-panel guide-pick" key={product.id}>
          <div>
            <ProductImage imagery={product.imagery} />
            <h3>{product.name}</h3><p className="guide-use">{product.use}</p>
          </div>
          <div className="guide-pick-facts">
            {guide.subscriptions && <div className="guide-pricing"><CostSummary product={product} /></div>}
            {features.length > 0 && <ul>{features.map(({ id, label }) => <li key={id}>{label}</li>)}</ul>}
            {guide.devices && <p className="guide-caption">{supported?.length ? supported.map(({ label }) => label).join(" · ") : "Device support unverified"}</p>}
            <p><strong>Check before choosing</strong> {product.limitation}</p>
          </div>
          <div className="guide-actions">
            <ExternalAction product={product} country={guide.country} />
            <a href={`#${product.id}`}>Read profile <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </li>;
      })}
    </ul>
  </section>;
}

function ProductProfiles({ guide }: { guide: BestGuide }) {
  return <section id="app-profiles" className="guide-section" aria-labelledby="profile-title">
    <div className="guide-section-heading"><h2 id="profile-title">{guide.sections.profiles}</h2></div>
    {guide.products.map((product) => <section className="guide-panel guide-profile" id={product.id} key={product.id}>
      <div className="guide-profile-top"><div><h3>{product.name}</h3><p className="guide-use">{product.use}</p></div>
        <ExternalAction product={product} country={guide.country} /></div>
      {guide.subscriptions && <div className="guide-pricing"><CostSummary product={product} /></div>}
      <p>{product.shortlist}</p>
      <div className="guide-profile-columns">
        <div><h4>Workflow to try</h4><p>{product.workflow}</p></div>
        <div><h4>Who it could suit</h4><p>{product.audience}</p><h4>When to look elsewhere</h4><p>{product.alternative}</p></div>
      </div>
      <div className="guide-profile-columns guide-pros-cons">
        <div><h4>Documented strengths</h4>{product.pros.length ? <ul>{product.pros.map((item) => <li key={item}>{item}</li>)}</ul>
          : <p>Evidence review pending.</p>}</div>
        <div><h4>Limitations and open questions</h4><ul>{product.cons.map((item) => <li key={item}>{item}</li>)}</ul></div>
      </div>
    </section>)}
  </section>;
}

export function BestGuideTemplate({ guide }: { guide: BestGuide }) {
  const url = siteUrl(guide.path);
  const sponsored = guide.products.some(({ id }) => guideDestinations[id] && productDestination(guideDestinations[id], guide.country).sponsored);
  const toolProps = { products: guide.products, criteria: guide.criteria, devices: guide.devices, goals: guide.goals, pricing: !!guide.subscriptions };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", "@id": `${url}#article`, url, headline: guide.title, description: guide.description,
        dateModified: guide.updated, author: { "@type": "Organization", name: guide.author },
        publisher: { "@type": "Organization", name: "Flavia Wellness", url: siteUrl("/") }, inLanguage: "en-US", mainEntityOfPage: url },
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
      <div>
        <p className="guide-category">{guide.category}</p>
        <h1>{guide.title}</h1>
        <p className="guide-lede">{guide.intro[0]}</p>
        <p className="guide-byline">{guide.author} <span aria-hidden="true">·</span>
          {" "}<time dateTime={guide.updated}>{dateFormatter.format(new Date(`${guide.updated}T00:00:00Z`))}</time></p>
        {guide.draft && <p className="guide-caption">Editorial draft · Product research and review pending</p>}
        {sponsored && <p className="guide-disclosure">Flavia Wellness may earn a commission if you purchase through certain links on this page. Our recommendations are based on editorial research and are independent of commission amounts.</p>}
      </div>
      <section className="guide-quick" aria-labelledby="quick-title">
        <h2 id="quick-title">Quick answer</h2>
        <p>Start with the use case that fits your needs.</p>
        <ul>{guide.products.map(({ use, name, id }) => <li key={id}><a href={`#${id}`}>{name}</a><span>{use}</span></li>)}</ul>
      </section>
    </header>
    <nav className="guide-jump" aria-label="On this page">
      <a href="#finder">Find a match</a><a href="#top-picks">Top picks</a><a href="#comparison">Compare products</a>
      {guide.subscriptions && <a href="#subscription-cost">Calculate cost</a>}<a href="#methodology">How we evaluated</a>
    </nav>
    <div className="guide-intro">{guide.intro.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    <ProductFinder {...toolProps} />
    <TopPicks guide={guide} />
    <ComparisonTable {...toolProps} />
    <ProductProfiles guide={guide} />
    <section className="guide-section guide-copy" id="lifestyle">
      <h2>{guide.sections.scenarios}</h2>
      <div className="guide-scenarios">{guide.scenarios.map(({ title, text }) => <div className="guide-panel" key={title}><h3>{title}</h3><p>{text}</p></div>)}</div>
    </section>
    {guide.subscriptions && <SubscriptionCalculator examples={guide.subscriptions} />}
    <section className="guide-section guide-copy" id="buying-guide"><h2>{guide.sections.buyerTips}</h2>
      <ol className="guide-tips">{guide.buyerTips.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
    </section>
    <section className="guide-section guide-copy" id="methodology"><h2>{guide.sections.methodology}</h2>
      {guide.methodology.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>
    <section className="guide-section guide-copy" id="related-tools"><h2>Related Flavia resources</h2>
      <ul>{guide.related.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
    </section>
    <section className="guide-section guide-copy" id="faq"><h2>Frequently asked questions</h2>
      {guide.faqs.map(({ question, answer }) => <div className="guide-faq" key={question}><h3>{question}</h3><p>{answer}</p></div>)}
    </section>
    <section className="guide-section guide-copy" id="sources"><h2>Sources and verification status</h2>
      <ul className="guide-evidence">{guide.evidence.map((source) => <li key={source.url}>
        <a href={source.url}>{source.title} <ArrowUpRight size={15} aria-hidden="true" /></a>
        <p className="guide-caption">{source.region} · {source.tier} · Platform: {source.platform}
          {" · "}{source.status === "confirmed" && source.checkedOn ? `Verified ${source.checkedOn}`
            : source.status === "brief" ? "Supplied research · independent verification pending" : "Independent verification pending"}</p>
        <ul>{source.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      </li>)}</ul>
    </section>
  </article>;
}
