import { WORKOUT_PLANS, NUTRITION_GUIDES, PRODUCT_REVIEWS } from "./content";

type Article = {
  id: string;
  title: string;
  summary: string;
  image: string;
  tags: string[];
  heading: string;
  points: string[];
  detail?: string;
};

const workoutSchedules: Record<string, { points: string[]; detail: string }> = {
  "lean-strong-women": {
    points: [
      "Monday · Upper body — dumbbell bench press, one-arm row, and overhead press.",
      "Tuesday · Lower body — goblet squat, dumbbell Romanian deadlift, and reverse lunge.",
      "Thursday · Upper body — incline dumbbell press, chest-supported row, and lateral raise.",
      "Saturday · Lower body — split squat, dumbbell hip thrust, and standing calf raise.",
    ],
    detail: "Weeks 1–2: start with 2 sets of 8–12 reps per exercise. Weeks 3–5: add a third set where recovery allows. Week 6: return to 2 easy sets. Weeks 7–8: build back to 3 sets and increase weight once every set reaches 12 clean reps. Rest 1–2 minutes between sets.",
  },
  "metabolic-fat-loss": {
    points: [
      "Monday · Lower body — squat, dumbbell Romanian deadlift, and split squat.",
      "Tuesday · Upper body — dumbbell bench press, cable row, and lat pulldown.",
      "Thursday · Lower body — hip thrust, step-up, and leg curl.",
      "Saturday · Upper body — overhead press, one-arm row, and incline push-up.",
    ],
    detail: "Start with 2 sets of 8–12 reps per movement. Add a third set in weeks 3–5 if your lifts and recovery feel steady. In week 6, keep the same loads and check whether your reps have improved. After two sessions each week, try 10 minutes of brisk walking or cycling at a pace you can sustain.",
  },
  "barbell-foundation": {
    points: [
      "Monday · Squat and bench press — 3 sets of 5 each, then a light row for 2 sets of 10.",
      "Wednesday · Deadlift and overhead press — 2 sets of 5 deadlifts and 3 sets of 5 presses.",
      "Friday · Squat and bench press — 3 sets of 5 each at a lighter load than Monday.",
    ],
    detail: "Start at about 65% of your estimated one-rep max, or choose a load you could lift for at least 3 more reps at the end of each set. During weeks 2–9, add the smallest available increment when every rep moves cleanly. Repeat the load when needed. Use week 10 to review your training log and repeat a comfortable five-rep set.",
  },
};

const nutritionDetails: Record<string, { points: string[]; detail: string }> = {
  "protein-first-framework": {
    points: ["Start with a protein you enjoy, such as lentils, tofu, fish, eggs, Greek yogurt, or chicken.", "Add vegetables or fruit for fiber and a carbohydrate such as rice, potatoes, or whole-grain bread for energy.", "Keep a quick option ready for busy days, like yogurt and berries or chickpeas and pre-chopped vegetables."],
    detail: "Build one meal you can repeat comfortably. For a higher-protein lunch, try a tofu and edamame bowl with rice, cabbage, and a sesame dressing. Adjust portions to your appetite and training schedule.",
  },
  "sustainable-deficit": {
    points: ["Estimate your maintenance calories, then use your usual meals and activity to see how realistic that estimate feels.", "If a calorie deficit suits your goal, make a modest change you can sustain while keeping meals satisfying.", "Look at energy, training performance, and a few weeks of trends before making another adjustment."],
    detail: "A 400-calorie change is one example. The right size depends on your starting needs and how well you can sustain it. Keep a regular meal pattern and include protein and fiber as you adjust portions.",
  },
  "sunday-prep-blueprint": {
    points: ["Choose two proteins, a grain or potato, and two vegetables that share similar cooking times.", "Cook the grain while vegetables roast. Prepare a dressing and portion a few portable snacks.", "Refrigerate the meals you’ll eat in the next few days and freeze portions for later in the week."],
    detail: "Mix and match components throughout the week. Roasted chickpeas, chicken, quinoa, carrots, and broccoli can become a warm bowl, a salad, or a wrap with a different dressing.",
  },
};

const buyingAdvice: Record<string, Pick<Article, "title" | "summary" | "points" | "detail">> = {
  "clean-whey-isolate": {
    title: "How to compare whey and plant protein",
    summary: "Compare protein per serving, ingredients, testing, and cost before choosing a powder.",
    points: ["Compare the grams of protein per serving and the total servings in the container.", "Read the label for allergens and sweeteners you want to avoid.", "If third-party certification matters to you, verify the product in the certifier’s directory."],
    detail: "Compare the price per 25 grams of protein. Two tubs with similar prices can offer very different amounts of protein.",
  },
  "adjustable-dumbbells": {
    title: "What to look for in adjustable dumbbells",
    summary: "Compare weight range, increment size, and how much room the handles need during lifts.",
    points: ["Choose a weight range that covers both lighter accessory exercises and heavier compound lifts.", "Check the actual handle length at light settings and whether the grip is comfortable for smaller hands.", "Review the warranty and guidance on impact, storage, and replacement parts."],
    detail: "Smaller jumps between weights make progression easier on exercises like overhead presses and lateral raises.",
  },
  "digital-food-scale": {
    title: "Kitchen scales and fitness trackers",
    summary: "Work out which measurements you need and what features make a device easier to use.",
    points: ["For a kitchen scale, look for a clear display, a tare function, and enough capacity for your usual mixing bowl.", "For a tracker, prioritize fit, battery life, and the activity measures you actually check.", "Use wearable activity estimates to follow broad trends over time."],
    detail: "A simple food scale fits meal prep that uses gram-based recipes. A wearable is better suited to following steps and activity across a typical week.",
  },
};

export const sections = {
  workouts: {
    name: "Workouts", label: "Training Plans", title: "Find Your Workout.",
    description: "Choose a plan by experience, schedule, and equipment, then follow the weekly sessions.",
    articles: WORKOUT_PLANS.map((plan): Article => ({
      ...plan, tags: [plan.level, plan.duration, plan.frequency], heading: "Weekly schedule", ...workoutSchedules[plan.id],
    })),
  },
  nutrition: {
    name: "Nutrition", label: "Nutrition Guides", title: "Fuel Your Training.",
    description: "Practical ways to plan meals and make your nutrition targets easier to follow.",
    articles: NUTRITION_GUIDES.map((guide): Article => ({
      ...guide, tags: [guide.category, guide.readTime], heading: "How to get started", ...nutritionDetails[guide.id],
    })),
  },
  reviews: {
    name: "Reviews", label: "Fitness Buying Guides", title: "Choose Gear That Fits.",
    description: "Compare what matters in equipment, supplements, and tools for tracking progress.",
    articles: PRODUCT_REVIEWS.map((review): Article => ({
      id: review.id, image: review.image, tags: [review.category], heading: "What to compare", ...buyingAdvice[review.id],
    })),
  },
};

export function getSection(section: string) {
  return Object.hasOwn(sections, section) ? sections[section as keyof typeof sections] : undefined;
}
