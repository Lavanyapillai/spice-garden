import { useEffect, useState } from 'react';
import { getMenu } from '../api';
import { groupByCategory } from '../utils/groupByCategory';
import MenuCard from './MenuCard';

// Loads the menu from the Node API and shows it grouped by category
export default function Menu({ cart }) {
    const [dishes, setDishes] = useState([]);      // ARRAY of dish objects
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Runs once when the page opens
    useEffect(() => {
        getMenu()
            .then(res => {
                if (res.success) setDishes(res.data);
                else setError(res.message);
            })
            .catch(() => setError('Could not reach the server. Is the Node API running?'))
            .finally(() => setLoading(false));
    }, []);

    const groups = groupByCategory(dishes);        // MAP: category -> dishes

    return (
        <section id="menu" className="section">
            <h2 className="section-title">Our Menu</h2>
            <p className="center subtitle">Pizzas, pasta and desserts, made fresh to order.</p>

            {loading && <p className="center">Loading menu...</p>}
            {error && <p className="center error-text">{error}</p>}

            {[...groups].map(([category, items]) => (
                <div key={category} className="menu-group">
                    <h3 className="menu-category">{category}</h3>
                    <div className="menu-grid">
                        {items.map(dish => (
                            <MenuCard key={dish.id} dish={dish} quantity={cart.cart[dish.id]?.quantity || 0}
                                      onAdd={cart.add} onSetQty={cart.setQty} />
                        ))}
                    </div>
                </div>
            ))}
        </section>
    );
}
