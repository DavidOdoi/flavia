"use client";

import { ArrowUpRight, Asterisk, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export const navigation = [
  { href: "/calculators", label: "Calculators" },
  { href: "/workouts", label: "Workouts" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
];

export function Brand() {
  return <Link className="brand" href="/" aria-label="Flavia Wellness home">
    <span className="brand-mark"><Asterisk size={24} strokeWidth={2.7} /></span>
    <span>flavia<span className="brand-dot">.</span><small>WELLNESS</small></span>
  </Link>;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;

  return <header className="site-header" onKeyDown={(event) => {
    if (event.key === "Escape" && open) {
      setMenuPath(null);
      document.getElementById("menu-toggle")?.focus();
    }
  }}>
    <div className="shell header-inner">
      <Brand />
      <nav id="site-navigation" aria-label="Main navigation" className={open ? "nav is-open" : "nav"}>
        {navigation.map(({ href, label }) => (
          <Link key={href} href={href} onClick={() => setMenuPath(null)}
            aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <Link className="button button-header" href="/calculators/tdee">Find my calories <ArrowUpRight size={17} /></Link>
      <button className="menu-toggle" id="menu-toggle" type="button" onClick={() => setMenuPath(open ? null : pathname)}
        aria-expanded={open} aria-controls="site-navigation" aria-label={open ? "Close menu" : "Open menu"}>
        {open ? <X /> : <Menu />}
      </button>
    </div>
  </header>;
}
