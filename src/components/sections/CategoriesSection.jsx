import { categories } from "../../data/categories";

function CategoriesSection() {
  return (
    <section className="categories">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Excellence</p>
            <h2>Explore Our Categories</h2>
          </div>
          <a className="section-link" href="#">
            View all artists <span className="material-symbols-outlined">arrow_forward</span>
          </a>
        </div>

        <div className="categories-grid">
          {categories.map((category) => (
            <article key={category.id} className="category-card">
              <div className="category-media">
                <img src={category.image} alt={category.alt} loading="lazy" />
              </div>

              <div className="category-body">
                <div className="category-title-row">
                  <span className="material-symbols-outlined">{category.icon}</span>
                  <h3>{category.title}</h3>
                </div>
                <p>{category.description}</p>
                <button className="card-link" type="button">
                  Browse Artists <span className="material-symbols-outlined">trending_flat</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategoriesSection;
