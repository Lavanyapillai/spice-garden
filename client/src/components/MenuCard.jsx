// One dish card. "dish" is one OBJECT from the menu array.
// quantity = how many of this dish are in the cart (0 = none)
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600';

export default function MenuCard({ dish, quantity, onAdd, onSetQty }) {
    const veg = Number(dish.is_veg) === 1;
    return (
        <article className="menu-card">
            <img src={dish.image} alt={dish.name} loading="lazy"
                 onError={e => { if (e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG; }} />
            <div className="menu-card-body">
                <div className="menu-card-top">
                    <h4>
                        {dish.is_veg !== undefined && (
                            <span className={`veg-mark ${veg ? 'veg' : 'nonveg'}`} title={veg ? 'Veg' : 'Non-veg'} />
                        )}
                        {dish.name}
                    </h4>
                    <span className="price">₹{dish.price}</span>
                </div>
                <p>{dish.description}</p>

                <div className="menu-card-actions">
                    {quantity > 0 ? (
                        <div className="qty">
                            <button onClick={() => onSetQty(dish.id, quantity - 1)} aria-label="Remove one">−</button>
                            <span>{quantity}</span>
                            <button onClick={() => onSetQty(dish.id, quantity + 1)} aria-label="Add one">+</button>
                        </div>
                    ) : (
                        <button className="btn-outline" onClick={() => onAdd(dish)}>+ Add</button>
                    )}
                </div>
            </div>
        </article>
    );
}
