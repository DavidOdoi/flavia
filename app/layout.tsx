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
          <div><Brand /><p>Practical tools for feeling stronger.</p></div>
          <nav aria-label="Footer navigation">
            <Link href="/calculators">Calculators</Link><Link href="/workouts">Workouts</Link>
            <Link href="/nutrition">Nutrition</Link><Link href="/reviews">Reviews</Link>
          </nav>
          <Link href="/calculators/tdee" className="footer-link">Find my calories <ArrowUpRight size={16} /></Link>
        </div>
        <div className="shell footer-note">© {new Date().getFullYear()} Flavia Wellness</div>
      </footer>
    </body>
  </html>;
}
