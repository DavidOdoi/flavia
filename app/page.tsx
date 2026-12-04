import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Asterisk, Dumbbell, Flame, Salad, ScanLine } from "lucide-react";
import { CalculatorCards } from "@/components/calculator-cards";
import { sections } from "@/data/editorial";

const categories = [
  { name: "Training", title: "Strength plans for home or gym", description: "Choose a plan that fits your schedule and equipment.", href: "/workouts", image: "/images/card-workouts.jpg" },
  { name: "Nutrition", title: "Build meals around protein", description: "Start with guides to protein, calories, and weekly meal prep.", href: "/nutrition", image: "/images/card-nutrition.jpg" },
  { name: "Reviews", title: "Gear worth making room for", description: "Compare what matters when buying weights, scales, or protein powders.", href: "/reviews", image: "/images/card-reviews.jpg" },
];

const reviewImages: Readonly<Record<string, string>> = {
  "adjustable-dumbbells": "/images/home-review-dumbbells.webp",
  "clean-whey-isolate": "/images/home-review-protein.webp",
  "digital-food-scale": "/images/home-review-scale.webp",
};

const featuredReviews = sections.reviews.articles.slice(0, 3);

export default function Home() {
  return <>
    <div className="shell home">
      <section className="hero" aria-labelledby="hero-title">
        <Image src="/images/flavia-hero.webp" alt="" fill preload sizes="(max-width: 720px) 100vw, 1280px" className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="hero-kicker"><Asterisk size={16} strokeWidth={2.5} /> The Flavia Wellness Hub</p>
          <h1 id="hero-title">Stronger<br /><em>Starts Here.</em></h1>
          <p className="hero-description">Know your numbers, find a workout that fits, and build habits you can stick with.</p>
          <div className="hero-actions">
            <Link className="button button-lavender" href="/calculators/tdee">Find my calories <ArrowUpRight size={19} /></Link>
            <Link className="hero-link" href="/workouts">Explore workouts <ArrowRight size={17} /></Link>
          </div>
        </div>
        <a href="#tools" className="hero-down" aria-label="Jump to fitness calculators"><ArrowDown size={20} /></a>
      </section>
      <nav className="quick-nav" aria-label="Explore Flavia">
        <span>Quick Links</span>
        <Link href="/calculators"><Flame size={17} /> Fitness tools</Link>
        <Link href="/workouts"><Dumbbell size={17} /> Workout plans</Link>
        <Link href="/nutrition"><Salad size={17} /> Nutrition guides</Link>
        <Link href="#reviews"><ScanLine size={17} /> Reviews &amp; best picks</Link>
      </nav>
      <section id="tools" className="home-section" aria-labelledby="tools-title">
        <div className="section-heading">
          <div><p className="eyebrow">Free Fitness Tools</p><h2 id="tools-title">Know Your Numbers.</h2></div>
          <Link className="text-link" href="/calculators">All calculators <ArrowUpRight size={17} /></Link>
        </div>
        <CalculatorCards />
      </section>
      <section id="reviews" className="home-section" aria-labelledby="reviews-title">
        <div className="section-heading">
          <div><p className="eyebrow">Gear &amp; Supplements</p><h2 id="reviews-title">Reviews &amp; Best Picks.</h2></div>
          <Link className="text-link" href="/reviews">All reviews <ArrowUpRight size={17} /></Link>
        </div>
        <div className="editorial-grid">
          {featuredReviews.map((article) => <Link href={`/reviews/${article.id}`} className="editorial-card" key={article.id}>
            <div className="editorial-image">
              <Image src={reviewImages[article.id] ?? article.image} alt="" fill sizes="(max-width: 720px) 100vw, 33vw" />
              <span>{article.tags[0]}</span>
            </div>
            <div className="editorial-body"><h3>{article.title}</h3><p>{article.summary}</p><ArrowUpRight size={19} className="card-arrow" /></div>
          </Link>)}
        </div>
      </section>
      <section className="home-section home-editorial" aria-labelledby="library-title">
        <div className="section-heading">
          <div><p className="eyebrow">The Flavia Library</p><h2 id="library-title">Find Your Next Step.</h2></div>
        </div>
        <div className="editorial-grid">
          {categories.map((item) => <Link href={item.href} className="editorial-card" key={item.href}>
            <div className="editorial-image"><Image src={item.image} alt="" fill sizes="(max-width: 650px) 100vw, (max-width: 940px) 50vw, 33vw" /><span>{item.name}</span></div>
            <div className="editorial-body"><h3>{item.title}</h3><p>{item.description}</p><ArrowUpRight size={19} className="card-arrow" /></div>
          </Link>)}
        </div>
      </section>
    </div>
    <section className="closing">
      <div className="shell closing-inner"><div><p className="eyebrow">Daily Calorie Calculator</p><h2>What Fuels Your Day?</h2></div>
        <Link className="button button-primary" href="/calculators/tdee">Calculate my calories <ArrowUpRight size={18} /></Link>
      </div>
    </section>
  </>;
}
