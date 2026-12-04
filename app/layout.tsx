import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand, SiteHeader } from "@/components/site-header";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Flavia Wellness | Strength starts here", template: "%s | Flavia Wellness" },
  description: "Free fitness calculators, practical workouts, nutrition guides, and fitness gear buying advice.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body>
      <a href="#main" className="skip-link">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="shell footer-inner">
          <div><Brand /><p>Free fitness calculators, structured workouts, practical nutrition guides, and gear buying advice.</p></div>
          <nav aria-label="Footer navigation">
            <Link href="/calculators">Calculators</Link><Link href="/workouts">Workouts</Link>
            <Link href="/nutrition">Nutrition</Link><Link href="/reviews">Reviews</Link>
          </nav>
          <Link href="/calculators/tdee" className="footer-link">Find my calories <ArrowUpRight size={16} /></Link>
        </div>
        <div className="shell footer-details">
          <nav aria-labelledby="footer-calculators">
            <h2 id="footer-calculators">Calculators</h2>
            <ul>
              <li><Link href="/calculators/tdee">TDEE Calculator</Link></li>
              <li><Link href="/calculators/macro">Macro Calculator</Link></li>
              <li><Link href="/calculators/bmi">BMI Calculator</Link></li>
              <li><Link href="/calculators/1rm">1RM Calculator</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-training">
            <h2 id="footer-training">Training &amp; Nutrition</h2>
            <ul>
              <li><Link href="/workouts">Workout Plans</Link></li>
              <li><Link href="/nutrition">Nutrition Guides</Link></li>
              <li><Link href="/reviews">Product Reviews</Link></li>
              <li><Link href="/calculators">Full Tool Directory</Link></li>
            </ul>
          </nav>
          <section className="footer-editorial" aria-labelledby="footer-editorial">
            <h2 id="footer-editorial">Editorial Standards</h2>
            <p>We name the formulas behind our calculators and explain what each estimate tells you. Our buying guides show which product features to compare and why they matter.</p>
          </section>
        </div>
        <div className="shell footer-disclosures">
          <section aria-labelledby="footer-affiliate">
            <h2 id="footer-affiliate">Affiliate Disclosure</h2>
            <p>If you buy through a link labeled as an affiliate link, Flavia Wellness may earn a commission at no extra cost to you.</p>
          </section>
          <section aria-labelledby="footer-medical">
            <h2 id="footer-medical">Medical Disclaimer</h2>
            <p>Flavia Wellness calculators, workout plans, and nutrition guides are for general education. Consult a qualified healthcare provider for medical advice, diagnosis, or treatment and before starting a new fitness or nutrition program.</p>
          </section>
        </div>
        <div className="shell footer-note">
          <span>© {new Date().getFullYear()} Flavia Wellness</span>
          <nav aria-label="About and policies">
            <Link href="/about">About</Link>
            <Link href="/terms-of-service">Terms of Service</Link>
            <Link href="/privacy-policy">Privacy Policy</Link>
          </nav>
        </div>
      </footer>
    </body>
  </html>;
}
