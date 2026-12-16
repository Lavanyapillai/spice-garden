// One dish card. "dish" is one OBJECT from the menu array.
export default function MenuCard({ dish }) {
    return (
        <article className="menu-card">
            <img src={dish.image} alt={dish.name} loading="lazy" />
            <div className="menu-card-body">
                <div className="menu-card-top">
                    <h4>{dish.name}</h4>
                    <span className="price">₹{dish.price}</span>
                </div>
                <p>{dish.description}</p>
            </div>
        </article>
    );
}