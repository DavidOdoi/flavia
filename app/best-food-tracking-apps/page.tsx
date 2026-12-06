import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, CircleMinus, List, ScanLine, SlidersHorizontal, Utensils } from "lucide-react";
import { foodTrackingApps, trackingQuestions } from "@/data/food-tracking-apps";
import styles from "./food-tracking.module.css";

export const metadata: Metadata = {
  title: "9 Best Food Tracking Apps for Different Goals",
  description: "Compare nine food tracking apps for calorie logging, nutrients, meal habits, and more. See what each app does well and where it falls short.",
  robots: { index: false, follow: false },
};

const featured = [
  { app: foodTrackingApps[0], icon: ScanLine },
  { app: foodTrackingApps[1], icon: BookOpen },
  { app: foodTrackingApps[5], icon: SlidersHorizontal },
];

export default function FoodTrackingGuide() {
  return (
    <article className={styles.guide}>
      <div className="shell">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/nutrition">Nutrition</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">Food tracking apps</span>
        </nav>

        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1>9 Best Food Tracking Apps for Different Goals</h1>
            <p>Find a food diary that fits the way you eat, whether you want to check calories, track nutrients, or keep a simple record of your meals.</p>
            <span className={styles.byline}>By Flavia Wellness</span>
            <a href="#top-picks" className="button button-primary">See the top picks <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <div className={styles.heroImage}>
            <Image src="/images/food-tracking-guide.webp" alt="A food diary on a phone next to a bowl of grains and vegetables" fill preload sizes="(max-width: 800px) 100vw, 55vw" />
          </div>
        </div>
      </div>

      <div className={`shell ${styles.articleLayout}`}>
        <nav className={styles.contents} aria-label="In this guide">
          <p><List size={18} aria-hidden="true" /> In this guide</p>
          <ul>
            <li><a href="#top-picks">Top picks</a></li>
            {foodTrackingApps.map((app) => <li key={app.id}><a href={`#${app.id}`}>{app.name}</a></li>)}
            <li><a href="#choosing-an-app">How to choose</a></li>
            <li><a href="#common-questions">Common questions</a></li>
          </ul>
        </nav>

        <div className={styles.articleBody}>
          <section className={styles.picks} id="top-picks" aria-labelledby="top-picks-heading">
            <h2 id="top-picks-heading">Our Top Picks</h2>
            <div className={styles.pickGrid}>
              {featured.map(({ app, icon: Icon }) => (
                <a key={app.id} href={`#${app.id}`} className={styles.pick}>
                  <span className={styles.pickIcon}><Icon size={23} aria-hidden="true" /></span>
                  <span>{app.use}</span>
                  <strong>{app.name}</strong>
                  <ArrowRight className={styles.pickArrow} size={17} aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>

          <section aria-labelledby="all-apps-heading">
            <h2 id="all-apps-heading">All 9 Apps Compared</h2>
            <ol className={styles.appList}>
              {foodTrackingApps.map((app) => (
                <li key={app.id} id={app.id} className={styles.app}>
                  <div className={styles.appBar}>
                    <div><p>{app.use}</p><h3>{app.name}</h3></div>
                  </div>
                  <div className={styles.appBody}>
                    <p>{app.summary}</p>
                    <div className={styles.tradeoffs}>
                      <div>
                        <h4><Check size={17} aria-hidden="true" /> Pros</h4>
                        <ul>{app.strengths.map((point) => <li key={point}>{point}</li>)}</ul>
                      </div>
                      <div>
                        <h4><CircleMinus size={17} aria-hidden="true" /> Cons</h4>
                        <ul>{app.limits.map((point) => <li key={point}>{point}</li>)}</ul>
                      </div>
                    </div>
                    <h4>How it works</h4>
                    <p>{app.workflow}</p>
                    <a className={styles.appLink} href={app.site}>Visit {app.name} <ArrowUpRight size={16} aria-hidden="true" /></a>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="choosing-an-app" className={styles.advice} aria-labelledby="choosing-heading">
            <span className={styles.pickIcon}><Utensils size={23} aria-hidden="true" /></span>
            <h2 id="choosing-heading">How to Choose a Food Tracking App</h2>
            <p>Start with the detail you actually need. A calorie diary can help you check your daily totals, while a nutrient tracker can show how your vitamin and mineral intake adds up. A short meal journal may suit you if you mainly want to spot patterns.</p>
            <p>Check how quickly you can log meals you eat regularly and which features are available before upgrading. If you only need an estimate to start with, use Flavia’s <Link href="/calculators/tdee">daily calorie calculator</Link>.</p>
          </section>

          <section id="common-questions" className={styles.questions} aria-labelledby="questions-heading">
            <h2 id="questions-heading">Common Questions</h2>
            {trackingQuestions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </section>
        </div>
      </div>
    </article>
  );
}
