import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Flavia Wellness handles calculator entries and information associated with website visits.",
};

export default function PrivacyPolicyPage() {
  return <article className="shell inner-page policy-page">
    <h1>Privacy Policy</h1>
    <p className="page-intro">This policy describes how Flavia Wellness handles information when you visit the site or use a calculator.</p>
    <p className="policy-date">Last updated December 4, 2026</p>
    <div className="panel policy-copy">
      <section>
        <h2>Calculator entries</h2>
        <p>Your browser uses the values you enter, such as age, height, weight, or lifting numbers, to calculate your result. Those entries and results stay in the page while you use it.</p>
      </section>
      <section>
        <h2>Website visits and hosting</h2>
        <p>Our hosting provider, Vercel, receives technical information when your browser requests a page, such as your IP address, the requested URL, and browser details. The provider may process this information to deliver, secure, and troubleshoot the website. <a href="https://vercel.com/legal/privacy-policy">Vercel Privacy Policy</a></p>
      </section>
      <section>
        <h2>Accounts and tracking</h2>
        <p>The current site works without accounts. It does not include advertising trackers or save your calculator history in cookies or browser storage.</p>
      </section>
      <section>
        <h2>Other websites</h2>
        <p>When you follow an external link, the destination may collect information under its own privacy policy. A merchant may use a referral identifier or cookie to attribute a purchase made through an affiliate link.</p>
      </section>
      <section>
        <h2>Updates</h2>
        <p>We may revise this policy as the site develops. The date at the top of this page shows the latest revision. <Link href="/terms-of-service">Terms of Service</Link></p>
      </section>
    </div>
  </article>;
}
