import "./Categories.css";

// Change the extensions to match your files
const categories = [
  { name: "Biryani", file: "biryani.png" },
  { name: "Burgers", file: "burgers.png" },
  { name: "Cakes", file: "cakes.png" },
  { name: "Chinese", file: "chinese.png" },
  { name: "Chole Bhature", file: "chole-bhature.png" },
  { name: "Dessert", file: "dessert.png" },
  { name: "Dosa", file: "dosa.png" },
  { name: "Ice Cream", file: "ice-cream.png" },
  { name: "Khichdi", file: "khichdi.png" },
  { name: "North Indian", file: "north-indian.png" },
  { name: "Pasta", file: "pasta.png" },
  { name: "Salad", file: "salad.png" },
];

export default function Categories() {
  return (
    <section className="categories">
      <h2>What's on your mind?</h2>
      <div className="category-grid">
        {categories.map((c) => (
          <div className="category-card" key={c.name}>
            <img src={`/categories/${c.file}`} alt={c.name} />
            <p>{c.name}</p>
          </div>
        ))}
      </div>
    </section>
  );
}