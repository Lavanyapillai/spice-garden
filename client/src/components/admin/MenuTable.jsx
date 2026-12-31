import { useCallback, useEffect, useState } from 'react';
import { getAdminMenu, addDish, editDish, setDishVisibility, deleteDish } from '../../api';
import DishForm from './DishForm';

// Menu management: list ALL dishes (visible + hidden), add, edit, hide/show, delete
export default function MenuTable({ categories, flash, onLogout, onChanged }) {
    const [menu, setMenu] = useState([]);           // ARRAY of dish objects
    const [category, setCategory] = useState('all');
    const [editing, setEditing] = useState(null);   // null = form closed, 'new' = add, {dish} = edit

    // Load every dish from GET /api/admin/menu
    const loadMenu = useCallback(async () => {
        const res = await getAdminMenu();
        if (res.status === 401) return onLogout();
        if (res.success) setMenu(res.dishes);
        else flash('error', res.message);
    }, [flash, onLogout]);

    useEffect(() => { loadMenu(); }, [loadMenu]);

    // After any change: reload this table AND the dashboard counts
    function refresh(res) {
        flash(res.success ? 'success' : 'error', res.message || 'Please fix the form');
        loadMenu();
        onChanged();
    }

    // Add or Edit (called by DishForm)
    async function handleSave(form) {
        const res = editing === 'new' ? await addDish(form) : await editDish(editing.id, form);
        if (res.status === 401) return onLogout();
        if (!res.success) return res;                 // give errors back to the form
        setEditing(null);
        refresh(res);
    }

    async function handleVisibility(dish) {
        const res = await setDishVisibility(dish.id, !dish.is_available);
        if (res.status === 401) return onLogout();
        refresh(res);
    }

    async function handleDelete(dish) {
        if (!window.confirm(`Delete "${dish.name}" forever? This cannot be undone.\nTip: use Hide if you only want to remove it from the website for now.`)) return;
        const res = await deleteDish(dish.id);
        if (res.status === 401) return onLogout();
        refresh(res);
    }

    // Unique category names (a Set removes duplicates)
    const categoryNames = [...new Set(menu.map(d => d.category_name))];
    const rows = category === 'all' ? menu : menu.filter(d => d.category_name === category);
    const hiddenCount = menu.filter(d => !d.is_available).length;

    // Every category: the dashboard list PLUS any category a dish uses (MAP: id → category)
    const allCategories = [...new Map(
        [...(categories || []), ...menu.map(d => ({ id: d.category_id, name: d.category_name }))]
            .map(c => [Number(c.id), { id: Number(c.id), name: c.name }])
    ).values()];

    return (
        <section className="admin-panel">
            {editing && (
                <DishForm
                    key={editing === 'new' ? 'new' : editing.id}
                    dish={editing === 'new' ? null : editing}
                    categories={allCategories}
                    onSave={handleSave}
                    onClose={() => setEditing(null)}
                />
            )}

            <div className="admin-toolbar">
                <button className="btn" onClick={() => setEditing('new')}>+ Add dish</button>
                <select value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="all">All categories</option>
                    {categoryNames.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <span className="admin-count">
                    Showing {rows.length} of {menu.length} dishes · {hiddenCount} hidden
                </span>
            </div>

            <div className="table-wrap">
                <table className="admin-table">
                    <thead>
                        <tr><th>#</th><th>Dish</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {rows.map(d => (
                            <tr key={d.id} className={d.is_available ? '' : 'row-hidden'}>
                                <td>{d.id}</td>
                                <td>
                                    <div className="dish-cell">
                                        {d.image && <img src={d.image} alt={d.name} />}
                                        <div>
                                            <span className="cust-name">{d.is_veg !== undefined && <span className={Number(d.is_veg) ? "veg-mark veg" : "veg-mark nonveg"} />}{d.name}</span>
                                            <div className="small">{d.description}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>{d.category_name}</td>
                                <td className="price">₹{d.price}</td>
                                <td>
                                    <span className={`badge ${d.is_available ? 'confirmed' : 'hidden'}`}>
                                        {d.is_available ? 'Visible' : 'Hidden'}
                                    </span>
                                </td>
                                <td>
                                    <div className="actions">
                                        <button className="btn-sm edit" onClick={() => setEditing(d)}>Edit</button>
                                        <button className="btn-sm restore" onClick={() => handleVisibility(d)}>
                                            {d.is_available ? 'Hide' : 'Show'}
                                        </button>
                                        <button className="btn-sm delete" onClick={() => handleDelete(d)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
