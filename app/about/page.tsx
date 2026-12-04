import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calculator, Dumbbell, Salad } from "lucide-react";

export const metadata: Metadata = {
  title: "About Dr. Flavia",
  description: "Meet Dr. Flavia, founder of Flavia Wellness, and explore the calculators, workouts, and guides she brings together in one place.",
};

const resources = [
  { href: "/calculators", title: "Fitness calculators", description: "See where your calorie, macro, or lifting targets might start.", icon: Calculator },
  { href: "/workouts", title: "Workout plans", description: "Find a training plan that fits your schedule and equipment.", icon: Dumbbell },
  { href: "/nutrition", title: "Nutrition guides", description: "Plan meals you can make and habits you can keep.", icon: Salad },
];

export default function AboutPage() {
  return <div className="shell about-page">
    <section className="about-hero" aria-labelledby="about-title">
      <div className="about-intro">
        <p className="eyebrow">FOUNDER OF FLAVIA WELLNESS</p>
        <h1 id="about-title">MEET<br /> <em>DR. FLAVIA.</em></h1>
        <p>Dr. Flavia founded Flavia Wellness to make fitness and nutrition information easier to put into practice.</p>
        <Link className="button button-primary" href="/calculators">Explore fitness tools <ArrowUpRight size={18} /></Link>
      </div>
      <figure className="about-portrait">
        <div className="about-portrait-image">
          <Image src="/images/about-portrait.webp" alt="Illustration of a smiling Black woman in a plum blazer"
            fill preload sizes="(max-width: 720px) 100vw, 45vw" />
        </div>
        <figcaption>AI-generated portrait of a fictional person</figcaption>
      </figure>
    </section>
    <section className="about-mission" aria-labelledby="about-mission-title">
      <h2 id="about-mission-title">FITNESS THAT FITS YOUR LIFE.</h2>
      <div>
        <p>Dr. Flavia built this site around everyday questions. How much should I eat to fuel my training? What can I do with the equipment I have? Which features matter when I’m buying gear?</p>
        <p>Flavia Wellness brings the tools and guides for those decisions together. Our calculators explain the formulas behind their estimates, our workouts give you a weekly schedule, and our buying guides help you compare the details that matter to you.</p>
      </div>
    </section>
    <section className="about-resources" aria-labelledby="about-resources-title">
      <div className="section-heading"><h2 id="about-resources-title">WHERE TO START.</h2></div>
      <div className="tool-grid">
        {resources.map(({ href, title, description, icon: Icon }) => <Link className="tool-card" href={href} key={href}>
          <span className="tool-icon violet"><Icon size={23} strokeWidth={1.8} /></span>
          <ArrowUpRight className="card-arrow" size={20} aria-hidden="true" />
          <h3>{title}</h3>
          <p>{description}</p>
        </Link>)}
      </div>
    </section>
  </div>;
}
