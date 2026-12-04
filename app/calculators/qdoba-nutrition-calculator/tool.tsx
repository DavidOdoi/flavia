import { RestaurantBuilder } from "@/components/restaurant-builder";
import { qdobaMenu } from "@/data/qdoba-menu";

export function Tool() {
  return <RestaurantBuilder menu={qdobaMenu} fractional
    source="https://assets.ctfassets.net/0tc4847zqy12/bQFJBCmsAk4ww4qzdfAOm/43aa302d523214dcd4e395ec2207d81a/Nutrition_11.3.26__2_.pdf"
    note="This builder uses selected U.S. servings from the November 2026 brochure. Choose a published serving size when available. Fractional portions are estimates. For tacos, enter shells separately and enter fillings for the whole order. Signature meals already include their standard ingredients." />;
}
