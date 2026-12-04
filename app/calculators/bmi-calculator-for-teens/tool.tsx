import { ArrowUpRight } from "lucide-react";

export const cdcCalculatorUrl = "https://www.cdc.gov/bmi/child-teen-calculator/";

export function Tool() {
  return <section className="panel" aria-labelledby="cdc-child-teen-calculator">
    <h2 id="cdc-child-teen-calculator">CDC Child and Teen BMI Calculator</h2>
    <p className="page-intro">Use the official CDC tool for ages 2 through 19. Enter measurements on the CDC website.
      Flavia Wellness does not collect measurements or results on this page.</p>
    <a className="button button-primary" href={cdcCalculatorUrl} rel="noreferrer">
      Open the CDC calculator <ArrowUpRight size={19} aria-hidden="true" />
    </a>
  </section>;
}
