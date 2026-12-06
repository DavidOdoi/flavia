import type { MetadataRoute } from "next";
import { CALCULATORS } from "@/data/calculators";
import { sections } from "@/data/editorial";
import { foodTrackingGuide } from "@/data/food-tracking-apps";
import { sleepingEyeMasksGuide } from "@/data/sleeping-eye-masks";
import { siteUrl } from "@/data/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about", "/terms-of-service", "/privacy-policy", "/calculators", "/calculators/chipotle-calorie-calculator",
    "/calculators/bench-press-calculator",
    "/calculators/body-fat-percentage-calculator",
    "/calculators/basal-metabolic-rate-calculator",
    "/calculators/army-body-fat-calculator",
    "/calculators/body-surface-area-calculator",
    "/calculators/dental-implant-cost-calculator",
    "/calculators/vo2-max-calculator",
    "/calculators/heart-rate-zone-calculator",
    "/calculators/steps-to-calories-calculator",
    "/calculators/chick-fil-a-nutrition-calculator",
    "/calculators/dots-calculator",
    "/calculators/implantation-calculator",
    "/calculators/qdoba-nutrition-calculator",
    "/calculators/bmi-calculator-for-seniors",
    "/calculators/cycling-calories-calculator",
    "/calculators/max-squat-calculator",
    foodTrackingGuide.href,
    sleepingEyeMasksGuide.href,
    ...CALCULATORS.map(({ slug }) => `/calculators/${slug}`),
    ...Object.entries(sections).flatMap(([section, { articles }]) =>
      [`/${section}`, ...articles.map(({ id }) => `/${section}/${id}`)],
    ),
  ];
  return paths.map((path) => ({ url: siteUrl(path) }));
}
