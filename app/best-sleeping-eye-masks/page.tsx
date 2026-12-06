import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, ChevronRight, CircleMinus, List, MoonStar } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { sleepingEyeMasksGuide as guide } from "@/data/sleeping-eye-masks";
import { siteUrl } from "@/data/site-url";
import layout from "../best-food-tracking-apps/food-tracking.module.css";
import styles from "./sleep-masks.module.css";

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: siteUrl(guide.href) },
  robots: { index: false, follow: false },
};

export default function SleepingEyeMasksPage() {
  return (
    <article className={layout.guide}>
      <div className="shell">
        <nav className={layout.breadcrumb} aria-label="Breadcrumb">
          <Link href="/reviews">Reviews</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">Sleep &amp; Recovery</span>
        </nav>
        <div className={layout.hero}>
          <div className={layout.heroCopy}>
            <h1>{guide.title}</h1>
            <p>{guide.intro[0]}</p>
            <span className={layout.byline}>By Flavia Wellness</span>
            <a href="#top-picks" className="button button-primary">See the top picks <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <div className={layout.heroImage}>
            <Image src={guide.image} alt="Two fabric sleep masks on a softly lit bedside table" fill preload sizes="(max-width: 800px) 100vw, 55vw" />
          </div>
        </div>
      </div>

      <div className={`shell ${layout.articleLayout}`}>
        <nav className={layout.contents} aria-label="In this guide">
          <p><List size={18} aria-hidden="true" /> In this guide</p>
          <ul>
            <li><a href="#top-picks">Top picks</a></li>
            {guide.products.map((product) => <li key={product.id}><a href={`#${product.id}`}>{product.name}</a></li>)}
            <li><a href="#choosing-a-mask">How to choose</a></li>
            <li><a href="#how-we-selected">How we selected</a></li>
            <li><a href="#common-questions">Common questions</a></li>
          </ul>
        </nav>

        <div className={layout.articleBody}>
          <div className={styles.introduction}>
            {guide.intro.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>

          <section id="top-picks" className={styles.picks} aria-labelledby="picks-heading">
            <h2 id="picks-heading">Our Top Picks</h2>
            <div className={layout.rankingPanel}>
              <table className={`${layout.rankingTable} ${styles.table}`}>
                <caption>Compare fit, materials, and eye clearance</caption>
                <thead><tr><th scope="col">Sleep mask</th><th scope="col">Best for</th><th scope="col">Main advantage</th></tr></thead>
                <tbody>
                  {guide.products.map((product) => (
                    <tr key={product.id}>
                      <th scope="row"><a href={`#${product.id}`}>{product.name}</a></th>
                      <td>{product.audience}</td>
                      <td>{product.advantage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="products-heading">
            <h2 id="products-heading">All 5 Sleeping Eye Masks Compared</h2>
            <ol className={layout.appList}>
              {guide.products.map((product) => (
                <li key={product.id} id={product.id} className={layout.app}>
                  <div className={`${layout.profileIntro} ${styles.productIntro}`}>
                    <p className={layout.profileUse}>{product.category}</p>
                    <h3>{product.name}</h3>
                    {product.summary.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    <a href={product.link} className="button button-primary">{product.label} <ArrowUpRight size={16} aria-hidden="true" /></a>
                  </div>
                  <div className={layout.tradeoffs}>
                    <div>
                      <h4><Check size={17} aria-hidden="true" /> Pros</h4>
                      <ul>{product.strengths.map((point) => <li key={point}>{point}</li>)}</ul>
                    </div>
                    <div>
                      <h4><CircleMinus size={17} aria-hidden="true" /> Cons</h4>
                      <ul>{product.limits.map((point) => <li key={point}>{point}</li>)}</ul>
                    </div>
                  </div>
                  <div className={`${layout.appBody} ${styles.productBody}`}>
                    <h4>Who it&apos;s best for</h4>
                    {product.who.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    <h4>How it works</h4>
                    {product.workflow.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    <dl className={`${layout.access} ${styles.specs}`}>
                      <dt>{product.price.startsWith("$") ? "Reference price" : "Price"}</dt><dd>{product.price}</dd>
                      <dt>{product.specLabel}</dt><dd>{product.spec}</dd>
                    </dl>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="choosing-a-mask" className={`${layout.advice} ${styles.buying}`} aria-labelledby="choosing-heading">
            <span className={layout.pickIcon}><MoonStar size={22} aria-hidden="true" /></span>
            <h2 id="choosing-heading">How to Choose a Sleeping Eye Mask</h2>
            <ReactMarkdown>{guide.buying}</ReactMarkdown>
          </section>

          <section id="how-we-selected" className={styles.method} aria-labelledby="method-heading">
            <h2 id="method-heading">How We Selected These Sleeping Eye Masks</h2>
            {guide.method.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>

          <section id="common-questions" className={layout.questions} aria-labelledby="questions-heading">
            <h2 id="questions-heading">Common Questions</h2>
            {guide.questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                {answer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </details>
            ))}
          </section>

          <div className={styles.more}><Link className="text-link" href="/reviews">More Flavia Wellness reviews <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </div>
    </article>
  );
}
