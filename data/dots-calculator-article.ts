export const introduction = `Our free DOTS calculator helps you calculate your bodyweight-adjusted powerlifting score using your squat, bench press and deadlift results.

Whether you compete in powerlifting competitions or track your strength training progress, DOTS provides a mathematical way to compare lifting totals across different body weights.

Enter your body weight, select the applicable competition category and provide your individual lifts or combined powerlifting total. The calculator automatically generates your DOTS score using the established scoring coefficients.

You can also compare two lifting performances and calculate the total corresponding to a selected DOTS score.`;

export const article = `## How to Use This Calculator

Calculating your DOTS score requires only a few measurements.

### Step 1: Select your measurement system

Choose kilograms or pounds.

Although the DOTS equation uses kilograms internally, the calculator automatically converts imperial measurements into the required units.

### Step 2: Select your competition category

Choose the men's or women's scoring coefficients.

The DOTS formula uses different mathematical coefficients for these competition categories.

Select the category applicable to the performance you are evaluating.

### Step 3: Enter your body weight

Enter your recorded body weight.

When analyzing a competition performance, use your official competition weigh-in measurement rather than your current everyday weight.

### Step 4: Enter your lifting results

You can enter your individual squat, bench press and deadlift results or provide your combined powerlifting total directly.

For competition comparisons, enter the best successful attempt from each lift during the same competition.

### Step 5: Review your DOTS score

The calculator displays your DOTS score, combined lifting total, scoring coefficient and total-to-bodyweight ratio.

You can also open the comparison mode to evaluate another performance using the same scoring system.

## What Is a DOTS Score?

DOTS is a mathematical scoring system used to compare powerlifting performances while accounting for differences in body weight.

Powerlifting competitions are organized into weight categories because body size can influence absolute lifting performance.

For example, one athlete might lift a combined total of 500 kilograms while another lifts 600 kilograms. Comparing only their totals does not account for differences in their body weights.

DOTS applies a bodyweight-dependent coefficient to each athlete's total.

The resulting score provides another way to compare performances across weight categories.

Competition databases such as [OpenPowerlifting](https://www.openpowerlifting.org/) provide powerlifting results and bodyweight-adjusted scores for performance analysis.

A DOTS score is a mathematical competition measurement rather than an assessment of overall health, athletic ability or personal worth.

## How Does the DOTS Calculator Work?

The calculator first determines your combined powerlifting total.

**Powerlifting total = Squat + Bench press + Deadlift**

Next, it calculates a coefficient using your body weight and the applicable scoring constants.

The formula is:

**DOTS = (500 × Total lifted) ÷ (a × BW⁴ + b × BW³ + c × BW² + d × BW + e)**

BW represents body weight in kilograms, while a, b, c, d and e represent the category-specific coefficients.

The calculation uses a fourth-degree polynomial rather than simply dividing lifting performance by body weight.

The [OpenPowerlifting project](https://gitlab.com/openpowerlifting/opl) provides an open-source implementation of powerlifting scoring systems.

Our calculator follows the published DOTS coefficient approach and performs all necessary measurement conversions automatically.

## DOTS Formula Coefficients

The men's and women's equations use different mathematical constants.

| Coefficient | Men's category | Women's category |
| ----------- | -------------- | ---------------- |
| a           | −0.0000010930  | −0.0000010706    |
| b           | 0.0007391293   | 0.0005158568     |
| c           | −0.1918759221  | −0.1126655495    |
| d           | 24.0900756     | 13.6175032       |
| e           | −307.75076     | −57.96288        |

These coefficients must be entered in the correct order for the equation to produce the intended result.

The scoring formula also uses defined bodyweight boundaries.

The men's equation uses a scoring bodyweight range of 40 to 210 kilograms, while the women's equation uses 40 to 150 kilograms.

If an entered bodyweight falls outside the supported range, the calculator uses the nearest boundary weight when determining the scoring coefficient.

The actual entered bodyweight remains visible, and the calculator identifies when a boundary substitution has occurred.

## DOTS Score Calculation Example

Consider a hypothetical powerlifter competing in the men's category.

| Measurement | Value  |
| ----------- | ------ |
| Body weight | 83 kg  |
| Squat       | 220 kg |
| Bench press | 140 kg |
| Deadlift    | 240 kg |

First, calculate the powerlifting total:

220 + 140 + 240 = 600 kg.

Next, substitute the body weight into the men's DOTS polynomial.

The resulting coefficient is approximately 0.6751.

Multiply the lifting total by that coefficient:

600 × 0.6751 = approximately 405.05 DOTS points when calculated using full internal precision.

The calculator performs the complete polynomial calculation automatically.

It does not round the intermediate coefficient before calculating the final result.

## DOTS Score Reference Chart

The following examples illustrate how different lifting totals affect DOTS at a fixed bodyweight of 80 kilograms using the men's scoring coefficients.

| Powerlifting total | Approximate DOTS score |
| ------------------ | ---------------------- |
| 300 kg             | 206.86                 |
| 400 kg             | 275.82                 |
| 500 kg             | 344.77                 |
| 600 kg             | 413.73                 |
| 700 kg             | 482.68                 |
| 800 kg             | 551.63                 |

These examples demonstrate the mathematical relationship between lifting total and DOTS when body weight remains unchanged.

They do not represent required competition standards or recommended lifting targets.

Individual competition rankings depend on the actual results, divisions and scoring rules applicable to a particular event.

## What Is a Good DOTS Score?

There is no universal DOTS score that defines a good powerlifting performance for every athlete.

A meaningful comparison depends on several factors, including:

- Competition category.
- Age division.
- Equipment category.
- Training and competition experience.
- Competition organization.
- Whether the performance was recorded in an official competition.

Rather than relying on arbitrary beginner, intermediate or elite classifications, compare your results with relevant competition records.

The [OpenPowerlifting rankings database](https://www.openpowerlifting.org/rankings) provides a useful starting point for exploring documented performances.

When making comparisons, select appropriate filters so that the results represent athletes competing under reasonably comparable circumstances.

A recreational lifter does not need to achieve a particular DOTS score to benefit from strength training.

## DOTS vs. Wilks vs. IPF GL Points

Several mathematical scoring systems have been developed to compare powerlifting performances across bodyweight categories.

DOTS, Wilks and IPF GL points are among the commonly encountered systems.

### DOTS

DOTS uses a fourth-degree polynomial with separate men's and women's coefficients.

It is commonly encountered in powerlifting performance databases and competitions that adopt this scoring method.

### Wilks

The original Wilks formula uses a different polynomial and coefficient dataset.

Although both formulas adjust lifting totals according to bodyweight, their numerical results are not directly interchangeable.

### IPF GL points

IPF GL points represent a separate scoring methodology used by the International Powerlifting Federation for applicable competition comparisons.

The [IPF's official rules and technical information](https://www.powerlifting.sport/rules/codes/info/ipf-formula) provide information about its scoring system.

| Scoring system | Main purpose                                             |
| -------------- | -------------------------------------------------------- |
| DOTS           | Bodyweight-adjusted powerlifting performance comparisons |
| Wilks          | Alternative historical bodyweight-adjusted scoring       |
| IPF GL points  | Comparisons under the applicable IPF scoring framework   |

A score of 400 under one formula should not automatically be interpreted as equivalent to 400 under another.

Before entering a competition, confirm which scoring system its organizer uses.

## How to Calculate Your Powerlifting Total

A standard three-lift powerlifting total combines the best successful squat, bench press and deadlift performed during a competition.

Consider this example:

| Lift        | Best successful attempt |
| ----------- | ----------------------- |
| Squat       | 200 kg                  |
| Bench press | 120 kg                  |
| Deadlift    | 230 kg                  |
| Total       | 550 kg                  |

For official competition totals, unsuccessful attempts do not contribute to the result.

The [International Powerlifting Federation's technical rules](https://www.powerlifting.sport/rules/codes/info/technical-rules) explain how competition lifts are judged and recorded.

Gym performances can also be entered into our calculator for informal comparisons.

However, a combined total assembled from separate personal records is not necessarily equivalent to a competition total recorded during one event.

The calculator allows you to distinguish between competition results and informal training results.

## How Body Weight Affects DOTS

Body weight affects the coefficient used to calculate DOTS.

When two athletes lift identical totals but have different body weights, their DOTS scores can differ.

However, the relationship is not a simple weight-to-strength ratio.

The polynomial accounts for bodyweight using a nonlinear mathematical relationship.

This is why dividing your lifting total by your body weight will not reproduce your DOTS score.

Changes in an athlete's body weight may also affect their lifting performance, recovery and training circumstances.

For that reason, a mathematical scoring advantage at a different bodyweight should not be interpreted as a recommendation to lose or gain weight.

Our calculator does not provide weight-cutting instructions or suggest changing body weight to maximize a competition score.

## How to Calculate a Total From a DOTS Score

The reverse DOTS calculation allows you to determine the mathematical lifting total corresponding to a selected score.

Instead of entering your lifting total, you enter your bodyweight, competition category and a hypothetical DOTS value.

The calculator rearranges the equation:

**Total lifted = DOTS score ÷ DOTS coefficient**

For example, suppose the scoring coefficient is 0.70.

A hypothetical score of 350 corresponds to a lifting total of:

350 ÷ 0.70 = 500 kg.

This is a mathematical conversion rather than a training prescription.

It does not determine whether a particular lifting total is achievable or safe for an individual athlete.

## How Accurate Is the DOTS Calculator?

The calculator accurately applies the documented mathematical scoring equation when valid inputs and coefficients are supplied.

However, discrepancies between calculators can occur for several reasons.

One tool may round the bodyweight before performing the calculation. Another may use an approximate conversion from pounds to kilograms.

Some calculators may also apply different bodyweight boundary conventions or display fewer decimal places.

Our calculator keeps full internal precision and uses the exact conversion of 0.45359237 kilograms per pound.

For official rankings or competition awards, the organizer's scoring implementation remains authoritative.

The calculator cannot verify whether a lift meets official competition standards or whether a submitted performance is eligible for a particular ranking.

## Frequently Asked Questions

### Can I calculate DOTS using pounds instead of kilograms?

Yes. Enter your bodyweight and lifting results in pounds. The calculator converts those measurements into kilograms before applying the DOTS formula, producing the same score as equivalent metric measurements.

### Does DOTS include age?

The standard DOTS equation does not include age as a direct mathematical input. Age divisions and age-adjusted scoring systems are separate competition considerations that depend on the relevant organization's rules.

### Is DOTS the same as Wilks?

No. DOTS and Wilks both calculate bodyweight-adjusted powerlifting scores, but they use different mathematical formulas and coefficients. Their resulting point values are not directly interchangeable.

## Conclusion

The DOTS calculator provides a straightforward way to calculate bodyweight-adjusted powerlifting scores using your bodyweight and lifting total.

By supporting individual lift inputs, automatic unit conversions, transparent formulas and performance comparisons, the calculator makes it easier to understand how DOTS scoring works.

Use your results as an informative performance reference, and always consult the applicable competition rules when calculating official rankings or awards.`;
