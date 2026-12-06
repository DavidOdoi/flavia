import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Activity, Apple, ArrowDown, ArrowUpRight, BookOpen, Check, ChevronRight, CircleMinus, Clock, Droplets, List, ScanLine, SlidersHorizontal, Target, Utensils } from "lucide-react";
import { foodTrackingGuide, foodTrackingProfiles, freeAppRankings, trackingQuestions } from "@/data/food-tracking-apps";
import { siteUrl } from "@/data/site-url";
import styles from "./food-tracking.module.css";

export const metadata: Metadata = {
  title: foodTrackingGuide.title,
  description: foodTrackingGuide.description,
  alternates: { canonical: siteUrl(foodTrackingGuide.href) },
};

const appIcons = {
  cronometer: SlidersHorizontal,
  "lose-it": Target,
  myfitnesspal: ScanLine,
  mynetdiary: BookOpen,
  weightwatchers: Activity,
  noom: Apple,
  lifesum: Droplets,
  yazio: Clock,
  simple: Utensils,
};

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
            <h1>{foodTrackingGuide.title}</h1>
            <p>Find a food diary that fits the way you eat, whether you want to check calories, track nutrients, or keep a simple record of your meals.</p>
            <span className={styles.byline}>By Flavia Wellness</span>
            <a href="#top-picks" className="button button-primary">See the top picks <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <div className={styles.heroImage}>
            <Image src={foodTrackingGuide.image} alt="A food diary on a phone next to a bowl of grains and vegetables" fill preload sizes="(max-width: 800px) 100vw, 55vw" />
          </div>
        </div>
      </div>

      <div className={`shell ${styles.articleLayout}`}>
        <nav className={styles.contents} aria-label="In this guide">
          <p><List size={18} aria-hidden="true" /> In this guide</p>
          <ul>
            <li><a href="#top-picks">Top picks</a></li>
            {foodTrackingProfiles.map((app) => <li key={app.id}><a href={`#${app.id}`}>{app.name}</a></li>)}
            <li><a href="#choosing-an-app">How to choose</a></li>
            <li><a href="#common-questions">Common questions</a></li>
          </ul>
        </nav>

        <div className={styles.articleBody}>
          <section className={styles.picks} id="top-picks" aria-labelledby="top-picks-heading">
            <h2 id="top-picks-heading">Our Top Picks</h2>
            <div className={styles.rankingPanel}>
              <table className={styles.rankingTable} aria-describedby="ranking-source">
                <caption>Best free food tracking apps, 2026</caption>
                <thead>
                  <tr>
                    <th scope="col">Rank</th>
                    <th scope="col">App</th>
                    <th scope="col">Score <span>/ 200</span></th>
                    <th scope="col" className={styles.audienceColumn}>Best for</th>
                  </tr>
                </thead>
                <tbody>
                  {freeAppRankings.map(({ app, score, highlight }, rank) => {
                    const Icon = appIcons[app.id];
                    return (
                      <tr key={app.id} data-app={app.id}>
                        <td><span className={styles.rank}>{rank + 1}</span></td>
                        <th scope="row">
                          <div className={styles.rankedApp}>
                            <span className={styles.appIcon}><Icon size={21} aria-hidden="true" /></span>
                            <div>
                              <a href={`#${app.id}`}>{app.name}</a>
                              <span className={styles.highlight}>{highlight}</span>
                              <span className={styles.mobileAudience}>{app.audience}</span>
                            </div>
                          </div>
                        </th>
                        <td><span className={styles.score}>{score}</span></td>
                        <td className={styles.audienceColumn}>{app.audience}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p id="ranking-source" className={styles.rankingSource}>Scores come from the reference comparison.</p>
            </div>
          </section>

          <section aria-labelledby="all-apps-heading">
            <h2 id="all-apps-heading">All 9 Apps Compared</h2>
            <ol className={styles.appList}>
              {foodTrackingProfiles.map((app) => {
                const Icon = appIcons[app.id];
                return (
                  <li key={app.id} id={app.id} data-app={app.id} className={styles.app}>
                    <div className={styles.profileLead}>
                      <figure className={styles.appVisual}>
                        <div className={styles.phone} aria-hidden="true">
                          <div className={styles.phoneHeader}>
                            <Icon size={18} />
                            <strong>{app.name}</strong>
                          </div>
                          <div className={styles.phoneSummary}><Icon size={24} /><span>{app.use}</span></div>
                          {app.visual.map((label) => <div className={styles.phoneRow} key={label}><span>{label}</span><ChevronRight size={12} /></div>)}
                        </div>
                        <figcaption>Illustrative preview</figcaption>
                      </figure>
                      <div className={styles.profileIntro}>
                        <p className={styles.profileUse}>{app.use}</p>
                        <h3>{app.name}</h3>
                        <p>{app.summary}</p>
                        <a className="button button-primary" href={app.site}>Visit {app.name} <ArrowUpRight size={16} aria-hidden="true" /></a>
                      </div>
                    </div>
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
                    <div className={styles.appBody}>
                      <h4>Who it’s best for</h4>
                      <p>{app.audience}</p>
                      <h4>How it works</h4>
                      <p>{app.workflow}</p>
                      <dl className={styles.access}><dt>Access</dt><dd>{app.access}</dd></dl>
                    </div>
                  </li>
                );
              })}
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
