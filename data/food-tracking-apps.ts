export const screenshotCredit = "https://www.goodhousekeeping.com/what-to-buy/g28245675/best-food-tracking-apps/";

export const foodTrackingGuide = {
  href: "/best-food-tracking-apps",
  title: "9 Best Food Tracking Apps for Different Goals",
  description: "Compare nine food tracking apps for calorie logging, nutrients, meal habits, and more. See what each app does well and where it falls short.",
  image: "/images/food-tracking-guide.webp",
};

const foodTrackingApps = [
  {
    id: "myfitnesspal", name: "MyFitnessPal", use: "Everyday calorie logging", site: "https://www.myfitnesspal.com/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1661385244-3b38a8fc-796c-4545-8394-ac9a7bfe3455-1661385196.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "People who frequently log packaged foods or restaurant meals.",
    access: "Free tier with optional Premium plans",
    visual: ["Breakfast", "Lunch", "Dinner"],
    summary: "A familiar food diary that’s especially practical if you log a mix of packaged foods, home recipes, and restaurant meals.",
    strengths: ["Large searchable food database", "Save recurring meals and recipes"],
    limits: ["Similar entries can have different nutrition values", "Some logging shortcuts require a paid plan"],
    workflow: "Search for the food, confirm the serving size, and add it to your diary. Save meals you repeat so you can log them again with fewer taps.",
  },
  {
    id: "mynetdiary", name: "MyNetDiary", use: "A straightforward diary", site: "https://www.mynetdiary.com/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1668133691-16d3673c-a8bd-40eb-8900-cfba9cc3c4a9-1659719385.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "People who want an organized daily diary and clear nutrition targets.",
    access: "Free tier with optional paid plans",
    visual: ["Meal log", "Daily goals", "Progress"],
    summary: "A structured diary for people who want their meals, daily targets, and progress in one place.",
    strengths: ["Meal-by-meal diary with daily totals", "Tools for setting and monitoring nutrition goals"],
    limits: ["Advanced nutrition reports sit in paid plans", "Goal prompts may be more structure than you need"],
    workflow: "Set a goal, log meals by searching for foods, then use the daily summary to see how your entries add up.",
  },
  {
    id: "weightwatchers", name: "WeightWatchers", use: "A points-based program", site: "https://www.weightwatchers.com/us/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1660675566-e2357b10-d214-49c7-9213-4453b92859e7-1660675490.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "People who prefer a points system and the structure of a membership program.",
    access: "Paid membership plans",
    visual: ["Points budget", "Meals", "Activity"],
    summary: "A membership program that uses Points to give you a daily framework for food choices.",
    strengths: ["A clear daily Points framework", "Program resources and community support"],
    limits: ["Requires a membership for the full experience", "Points work differently from calories and macros"],
    workflow: "Log meals against your Points budget. If you already track macros for training, decide whether you want to manage both systems.",
  },
  {
    id: "lose-it", name: "Lose It!", use: "Calorie budgeting", site: "https://www.loseit.com/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1668132753-4720dcd6-674b-4097-a9b4-6652be7070b7-1668132665.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "Beginners who want a straightforward way to start tracking calories.",
    access: "Free tier with an optional Premium plan",
    visual: ["Daily budget", "Logged meals", "Remaining"],
    summary: "A diary designed around a daily calorie budget with a clear view of how much of it you’ve used.",
    strengths: ["Calorie budget is easy to find", "Diary can reuse foods you’ve logged before"],
    limits: ["Some analysis and shortcuts require Premium", "Detailed nutrient tracking is secondary to the calorie budget"],
    workflow: "Enter a goal to establish a budget, then log the meals you eat. Check the running total across the day.",
  },
  {
    id: "noom", name: "Noom", use: "Habit coaching", site: "https://www.noom.com/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1661388064-noom-1-1661388015.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "People who want lessons and coaching alongside a food diary.",
    access: "Paid program plans",
    visual: ["Food log", "Daily lesson", "Check-in"],
    summary: "A structured program that pairs a food log with lessons about eating habits and behavior.",
    strengths: ["Short lessons alongside the diary", "Designed around recurring habits and routines"],
    limits: ["Subscription plans and pricing can vary", "Lessons add time to a daily logging routine"],
    workflow: "Log meals and work through the program’s lessons. This format suits people who want regular guidance in addition to a diary.",
  },
  {
    id: "cronometer", name: "Cronometer", use: "Detailed nutrient tracking", site: "https://cronometer.com/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1736448586-ios-diary-dark-67801a31493fd.png?crop=0.487xw:0.637xh;0.255xw,0.187xh&resize=560:*",
    audience: "People who want to track vitamins and minerals alongside their macros.",
    access: "Free tier with an optional Gold plan",
    visual: ["Protein", "Vitamin C", "Iron"],
    summary: "A detailed diary for people who want to see vitamins and minerals alongside calories and macros.",
    strengths: ["Tracks micronutrients and macronutrients", "Food entries identify their data source"],
    limits: ["The diary takes time to learn", "Nutrient detail depends on the database entry you choose"],
    workflow: "Choose the entry that best matches your food, adjust its weight or serving, and review totals by nutrient.",
  },
  {
    id: "lifesum", name: "Lifesum", use: "Visual meal feedback", site: "https://lifesum.com/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1736532413-lifesum-678161add5794.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "People who want to see food and water patterns at a glance.",
    access: "Free tier with an optional Premium plan",
    visual: ["Meal summary", "Water log", "Daily targets"],
    summary: "A visual diary for logging food and water, with meal plans and recipes available on some plans.",
    strengths: ["Easy-to-scan meal summaries", "Food and water logs in the same app"],
    limits: ["Some meal plans and insights require a subscription", "Meal feedback may feel too broad if you want detailed nutrient data"],
    workflow: "Add food to each meal and use the visual diary to spot patterns across the day. Explore the recipes if you also want ideas for what to cook.",
  },
  {
    id: "yazio", name: "Yazio", use: "Food logging with fasting tools", site: "https://www.yazio.com/en",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1736532434-yazio-678161cb5f071.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "People who want to log meals and optionally keep track of eating windows.",
    access: "Free tier with an optional Pro plan",
    visual: ["Food diary", "Macros", "Eating window"],
    summary: "A food diary that brings meal tracking and optional fasting timers into one app.",
    strengths: ["Daily calorie and macro summaries", "Fasting tools available alongside the diary"],
    limits: ["Some recipes and insights sit behind a subscription", "Fasting tools may be unnecessary for your goals"],
    workflow: "Log meals and review your daily totals. Use the diary on its own if tracking meal timing isn’t part of your routine.",
  },
  {
    id: "simple", name: "Simple", use: "Meal and habit check-ins", site: "https://simple.life/",
    screenshot: "https://hips.hearstapps.com/vader-prod.s3.amazonaws.com/1736532456-simple-678161decafad.png?crop=1xw:1xh;0xw,0xh&resize=560:*",
    audience: "People who prefer quick check-ins and a lighter meal journal.",
    access: "Subscription options vary by offer",
    visual: ["Meal check-in", "Hydration", "Daily habits"],
    summary: "A lighter journal for recording meals, hydration, and habits without weighing every ingredient.",
    strengths: ["Meal-based check-ins can be quick", "Hydration and other daily habits can be recorded alongside meals"],
    limits: ["Less suited to precise nutrient tracking", "Review the plan terms before subscribing"],
    workflow: "Record what you eat and use the check-ins to reflect on patterns. Choose a more detailed diary if you need exact portions or nutrient totals.",
  },
] as const;

export const freeAppRankings = [
  { id: "cronometer", score: 168, highlight: "Detailed vitamins and minerals" },
  { id: "lose-it", score: 154, highlight: "A simple daily calorie budget" },
  { id: "myfitnesspal", score: 152, highlight: "A searchable everyday food diary" },
].map((ranking) => {
  const app = foodTrackingApps.find(({ id }) => id === ranking.id);
  if (!app) throw new Error(`Missing food tracking app: ${ranking.id}`);
  return { ...ranking, app };
});

export const foodTrackingProfiles = [
  ...freeAppRankings.map(({ app }) => app),
  ...foodTrackingApps.filter(({ id }) => !freeAppRankings.some((ranking) => ranking.id === id)),
];

export const trackingQuestions = [
  {
    question: "What should I look for in a food-tracking app?",
    answer: "Try logging a typical breakfast, a home-cooked dinner, and a packaged snack before you subscribe. Check whether you can use your preferred units, edit a saved recipe, and find your usual foods quickly. Review the privacy settings and what you can export or delete.",
  },
  {
    question: "How accurate are food-tracking apps?",
    answer: "Totals depend on the portions you record and the database entry you select. Similar entries may use different ingredients or serving sizes. Check packaged foods against their nutrition labels and treat restaurant totals as estimates.",
  },
  {
    question: "Can a food-tracking app help with weight management?",
    answer: "A diary can help you notice patterns in portions, meal timing, or how regularly you eat. Its totals are estimates and can’t predict your results. If logging makes eating more stressful or you need a plan for a medical condition, ask a qualified healthcare professional for guidance.",
  },
  {
    question: "Do I need to count calories to use a food diary?",
    answer: "You can use a diary to record meals, note how you feel after eating, or identify days when you skip meals. An app that accepts quick meal descriptions may suit you if calorie targets aren’t part of your goal.",
  },
];
