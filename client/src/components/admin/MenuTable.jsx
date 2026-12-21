import { useState } from 'react';

// All dishes, with a category filter
export default function MenuTable({ menu }) {
    const [category, setCategory] = useState('all');

    // Unique category names, in the order they appear (a Set removes duplicates)
    const categories = [...new Set(menu.map(d => d.category_name))];
    const rows = category === 'all' ? menu : menu.filter(d => d.category_name === category);

    return (
        <section className="admin-panel">
            <div className="admin-toolbar">
                <select value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="all">All categories</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <span className="admin-count">Showing {rows.length} of {menu.length} dishes</span>
            </div>

            <div className="table-wrap">
                <table className="admin-table">
                    <thead>
                        <tr><th>#</th><th>Dish</th><th>Category</th><th>Price</th><th>Description</th></tr>
                    </thead>
                    <tbody>
                        {rows.map(d => (
                            <tr key={d.id}>
                                <td>{d.id}</td>
                                <td>
                                    <div className="dish-cell">
                                        <img src={d.image} alt={d.name} />
                                        <span className="cust-name">{d.name}</span>
                                    </div>
                                </td>
                                <td>{d.category_name}</td>
                                <td className="price">₹{d.price}</td>
                                <td className="small">{d.description}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}