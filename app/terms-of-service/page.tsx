import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using Flavia Wellness calculators, workouts, guides, and reviews.",
};

export default function TermsOfServicePage() {
  return <article className="shell inner-page policy-page">
    <h1>Terms of Service</h1>
    <p className="page-intro">These terms apply when you use the Flavia Wellness website, calculators, and guides.</p>
    <p className="policy-date">Last updated December 4, 2026</p>
    <div className="panel policy-copy">
      <section>
        <h2>Using the site</h2>
        <p>You may use the tools and read the guides for personal, lawful purposes. You may share links to our pages. Ask for permission before republishing site content where permission is required by law. Please respect the site and other visitors by avoiding attempts to disrupt the service or gain unauthorized access.</p>
      </section>
      <section>
        <h2>Fitness and nutrition information</h2>
        <p>Our content is for general education. Calculator results are estimates based on the information you enter and the formulas described on each page. Consult a qualified healthcare provider for medical advice, diagnosis, or treatment and before making significant changes to your exercise or nutrition routine.</p>
      </section>
      <section>
        <h2>Product guides and external links</h2>
        <p>Third parties set their own prices, availability, warranties, and purchase terms. If you buy through a link labeled as an affiliate link, Flavia Wellness may receive a commission at no additional cost to you.</p>
      </section>
      <section>
        <h2>Availability and updates</h2>
        <p>We may update the tools, guides, and these terms as the site develops. The date at the top of this page shows the latest revision. These terms leave intact any rights you have under applicable law.</p>
      </section>
      <section>
        <h2>Privacy</h2>
        <p>Read how the site handles calculator entries and what information hosting providers may process when you visit. <Link href="/privacy-policy">Privacy Policy</Link></p>
      </section>
    </div>
  </article>;
}
