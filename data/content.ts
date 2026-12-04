const workoutsImg = "/images/card-workouts.jpg";
const nutritionImg = "/images/card-nutrition.jpg";
const reviewsImg = "/images/card-reviews.jpg";

export interface WorkoutPlan {
  id: string;
  title: string;
  level: string;
  duration: string;
  frequency: string;
  summary: string;
  image: string;
}

export interface NutritionGuide {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  image: string;
}

export interface ProductReview {
  id: string;
  category: string;
  image: string;
}

export const WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: "lean-strong-women",
    title: "8-Week Lean & Strong Dumbbell Plan",
    level: "Beginner – Intermediate",
    duration: "8 Weeks",
    frequency: "4 Days / Week",
    summary: "Progressive full-body and upper/lower dumbbell sessions designed for busy schedules at home or the gym.",
    image: workoutsImg,
  },
  {
    id: "metabolic-fat-loss",
    title: "6-Week Metabolic Fat Loss Split",
    level: "Intermediate",
    duration: "6 Weeks",
    frequency: "4 Days / Week",
    summary: "Pairs compound strength work with low-impact conditioning finishers to preserve lean muscle in a calorie deficit.",
    image: workoutsImg,
  },
  {
    id: "barbell-foundation",
    title: "10-Week Barbell Strength Foundation",
    level: "All Levels",
    duration: "10 Weeks",
    frequency: "3 Days / Week",
    summary: "Structured linear progression around squat, bench, deadlift, and overhead press using your 1RM percentages.",
    image: workoutsImg,
  },
];

export const NUTRITION_GUIDES: NutritionGuide[] = [
  {
    id: "protein-first-framework",
    title: "The Protein-First Plate Method",
    category: "Macro Strategy",
    readTime: "6 min read",
    summary: "How to anchor every meal around 30–40g of protein without weighing every gram of food all day.",
    image: nutritionImg,
  },
  {
    id: "sustainable-deficit",
    title: "Building a Sustainable 400-Calorie Deficit",
    category: "Fat Loss",
    readTime: "8 min read",
    summary: "Why modest energy deficits outperform crash diets for energy, sleep quality, and long-term adherence.",
    image: nutritionImg,
  },
  {
    id: "sunday-prep-blueprint",
    title: "90-Minute Sunday Wellness Meal Prep",
    category: "Meal Prep",
    readTime: "5 min read",
    summary: "Batch-cook two proteins, two complex carbs, and roasted vegetables to assemble balanced bowls in 5 minutes.",
    image: nutritionImg,
  },
];

export const PRODUCT_REVIEWS: ProductReview[] = [
  {
    id: "clean-whey-isolate",
    category: "Supplements",
    image: reviewsImg,
  },
  {
    id: "adjustable-dumbbells",
    category: "Home Gym Gear",
    image: reviewsImg,
  },
  {
    id: "digital-food-scale",
    category: "Tracking Tools",
    image: reviewsImg,
  },
];
