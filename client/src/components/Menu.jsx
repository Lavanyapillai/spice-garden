import { useEffect, useMemo, useState } from 'react';
import { getMenu } from '../api';
import { groupByCategory } from '../utils/groupByCategory';
import MenuCard from './MenuCard';

const FILTERS = [
    { key: 'all',    label: 'All' },
    { key: 'veg',    label: '🟢 Veg' },
    { key: 'nonveg', label: '🔴 Non-veg' }
];

// Loads the menu from the Node API and shows it grouped by category, with search + veg filter
export default function Menu({ cart }) {
    const [dishes, setDishes] = useState([]);      // ARRAY of dish objects
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [type, setType] = useState('all');       // all | veg | nonveg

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

    // Keep only dishes that match the search words AND the veg filter
    const shown = useMemo(() => {
        const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
        return dishes.filter(d => {
            const veg = Number(d.is_veg) === 1;
            if (type === 'veg' && !veg) return false;
            if (type === 'nonveg' && veg) return false;
            const text = `${d.name} ${d.description}`.toLowerCase();
            return words.every(w => text.includes(w));             // every word must appear
        });
    }, [dishes, search, type]);

    const groups = groupByCategory(shown);          // MAP: category -> dishes
    const filtering = search.trim() !== '' || type !== 'all';
    const slug = (name) => 'cat-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    return (
        <section id="menu" className="section">
            <h2 className="section-title">Our Menu</h2>
            <p className="center subtitle">Pizzas, pasta and desserts, made fresh to order.</p>

            {!loading && !error && (
                <div className="menu-tools">
                    <div className="menu-search">
                        <span>🔍</span>
                        <input type="search" placeholder="Search dishes, e.g. paneer, pesto, cheese..."
                               value={search} onChange={e => setSearch(e.target.value)} />
                        {search && <button onClick={() => setSearch('')} aria-label="Clear search">✕</button>}
                    </div>
                    <div className="menu-filters">
                        {FILTERS.map(f => (
                            <button key={f.key} className={`chip ${type === f.key ? 'active' : ''}`} onClick={() => setType(f.key)}>
                                {f.label}
                            </button>
                        ))}
                    </div>
                    <div className="menu-jump">
                        {[...groups.keys()].map(cat => <a key={cat} href={`#${slug(cat)}`}>{cat}</a>)}
                    </div>
                    {filtering && (
                        <p className="menu-count">
                            {shown.length} {shown.length === 1 ? 'dish' : 'dishes'} found
                            <button className="link-btn" onClick={() => { setSearch(''); setType('all'); }}>Show all</button>
                        </p>
                    )}
                </div>
            )}

            {loading && <p className="center">Loading menu...</p>}
            {error && <p className="center error-text">{error}</p>}
            {!loading && !error && shown.length === 0 && (
                <p className="center muted menu-empty">No dishes found. Try another word or filter.</p>
            )}

            {[...groups].map(([category, items]) => (
                <div key={category} id={slug(category)} className="menu-group">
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
