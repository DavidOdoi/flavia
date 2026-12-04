import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return <div className="shell inner-page">
    <h1>Page Not Found</h1>
    <p className="page-intro">This page may have moved or the address may be incorrect.</p>
    <Link href="/" className="button button-primary">Back to Flavia <ArrowRight size={18} /></Link>
  </div>;
}
