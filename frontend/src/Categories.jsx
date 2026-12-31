
import { useState } from "react";
import "./Categories.css";

const extensions = ["jpg", "png", "jpeg", "webp", "jfif", "avif"];

export function FoodImage({ file, alt, className }) {
  const [i, setI] = useState(0);

  return (
    <img
      className={className}
      src={encodeURI(`/categories/${file}.${extensions[i]}`)}
      alt={alt}
      onError={() => {
        if (i < extensions.length - 1) {
          setI((prev) => prev + 1);
        }
      }}
    />
  );
}

// Specific food names must come before general names.

const dishImages = [
  // Chaat
  [/dahi\s*puri/i, "dahi puri"],
  [/bhel\s*puri/i, "bhel puri"],
  [/sev\s*puri/i, "sev puri"],

  // Chinese
  [/spring\s*roll/i, "spring roll"],
  [/veg\s*manchurian/i, "veg manchurian"],
  [/gobi\s*manchurian/i, "gobi manchurian"],
  [/chilli\s*paneer/i, "chilli paneer"],
  [/paneer\s*65/i, "paneer 65"],
  [/chicken.*fried rice/i, "chicken fried rice"],
  [/egg.*fried rice/i, "egg fried rice"],
  [/fried rice/i, "veg fried rice"],
  [/noodle|chowmein|manchurian|momo/i, "chinese"],

  // South Indian
  [/dosa|uttapam/i, "dosa"],
  [/idli/i, "idli sambar"],
  [/idli\s*sambar/i, "idli sambar"],
  [/idli/i, "idli sambar"],
  [/paneer\s*dosa/i, "paneer dosa"],
  [/dosa|uttapam/i, "dosa"],

  // Rice
  [/lemon rice/i, "lemon rice"],
  [/biryani/i, "biryani"],
  [/khichdi/i, "khichdi"],
  [/rice|pulao|pongal|poha/i, "rice"],

  // Fast food
  [/pizza/i, "pizza"],
  [/burger/i, "burgers"],
  [/sandwich/i, "sandwich"],
  [/roll/i, "roll"],
  [/fries/i, "fries"],
  [/white sauce/i, "white sauce pasta"],
  [/pasta/i, "pasta"],

  // Indian food
  [/aloo paratha/i, "aloo paratha"],
  [/gobi paratha/i, "gobi paratha"],
  [/paneer paratha/i, "paneer-paratha"],
  [/naan/i, "plain naan"],
  [/paneer butter|paneer/i, "paneer butter masala"],
  [/chole|bhature/i, "chole-bhature"],
  [/butter\s*naan/i, "butter naan"],
  [/garlic\s*naan/i, "garlic naan"],
  [/plain\s*naan/i, "plain naan"],
  [/naan/i, "plain naan"],
  
  // Snacks - individual food images
  [/medu\s*vada/i, "medu-vada"],
  [/vada\s*pav/i, "vada pav"],
  [/samosa/i, "samosa"],
  [/onion\s*pakoda/i, "onion pakoda"],
  [/paneer\s*pakoda/i, "paneer pakoda"],
  [/aloo\s*tikki/i, "aloo tikki"],
  [/french\s*fries|fries/i, "french fries"],
  [/pakoda/i, "onion pakoda"],
  [/tikki/i, "aloo tikki"],


  // Desserts
  [/chhena poda/i, "chhena poda"],
  [/brownie/i, "chocolate brownie"],
  [/gulab|jamun/i, "gulab jamun"],
  [/rasmalai/i, "rasmalai"],
  [/rasgulla/i, "rasgulla"],
  [/halwa/i, "gajar halwa"],
  [/kheer/i, "kheer"],
  [/vanil+a/i, "vanila ice cream"],
  [/chocolate.*ice.?cream/i, "chocolate ice cream"],
  [/strawberry.*ice.?cream/i, "strawberry ice cream"],
  [/ice.?cream|kulfi/i, "ice-cream"],
  [/cake|pastry/i, "cakes"],

  // Drinks
  [/chocolate.*shake/i, "chocolate shake"],
  [/butter.?milk/i, "buttermilk"],
  [/lassi|shake/i, "lassi"],
  [/lime/i, "fresh lime soda"],
  [/sprite/i, "sprite"],
  [/thum.?s/i, "thumps up"],
  [/cola|fanta|limca|soda|soft drink/i, "soft-drinks"],
  [/watermelon/i, "watermelon juice"],
  [/juice/i, "juice"],
  [/water/i, "water"],
  [/coffee|chai|\btea\b/i, "tea-coffee"],

  // Non-vegetarian
  [/fish/i, "fish"],
  [/chicken|mutton/i, "chicken"],
  [/\begg/i, "egg"],

  [/salad/i, "salad"],
  [/dessert/i, "dessert"],
];

export const getImage = (name = "") =>
  dishImages.find(([pattern]) => pattern.test(name))?.[1]
  ?? "north-indian";

// Category tiles
const categories = [
  ["Biryani", "biryani", /biryani/i],
  ["Pizza", "pizza", /pizza/i],
  ["Burgers", "burgers", /burger/i],
  ["Sandwich", "sandwich", /sandwich/i],
  ["Rolls", "roll", /roll/i],
  ["Chinese", "chinese", /noodle|chowmein|manchurian|fried rice|momo|chilli (chicken|paneer)/i],
  ["Pasta", "pasta", /pasta/i],
  ["North Indian", "north-indian", /paneer|dal|rajma|naan|roti/i],
  ["Paratha", "aloo paratha", /paratha/i],
  ["Chole Bhature", "chole-bhature", /chole|bhature/i],
  ["Dosa & Idli", "dosa", /dosa|uttapam|idli/i],
  ["Rice", "rice", /rice|pulao|pongal|khichdi/i],
  ["Khichdi", "khichdi", /khichdi/i],
  ["Chicken", "chicken", /chicken|mutton/i],
  ["Fish", "fish", /fish/i],
  ["Egg", "egg", /egg/i],
  ["Snacks", "snacks", /samosa|pakoda|vada|tikki|fries/i],
  ["Salad", "salad", /salad/i],
  ["Cakes", "cakes", /cake|pastry/i],
  ["Ice Cream", "ice-cream", /ice.?cream|kulfi/i],
  ["Dessert", "dessert", /brownie|rasgulla|rasmalai|jamun|kheer|halwa|chhena/i],
  ["Drinks", "soft-drinks", /cola|sprite|thum.?s|fanta|limca|soda|juice|lassi|shake|butter.?milk|water|coffee|chai|\btea\b/i],
];

export default function Categories({ onPick }) {
  return (
    <section className="categories">
      <h2>What's on your mind?</h2>

      <div className="category-grid">
        {categories.map(([name, file, pattern]) => (
          <button
            type="button"
            className="category-card"
            key={name}
            onClick={() => onPick?.(pattern)}
          >
            <FoodImage file={file} alt={name} />
            <p>{name}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
