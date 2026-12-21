import { useState } from 'react';

const EMPTY = { name: '', category_id: '', price: '', image: '', description: '' };

// Form to ADD a new dish or EDIT an existing one
// dish = null → add mode, dish = {...} → edit mode
export default function DishForm({ dish, categories, onSave, onClose }) {
    const [form, setForm] = useState(dish ? {
        name: dish.name, category_id: dish.category_id, price: dish.price,
        image: dish.image || '', description: dish.description || ''
    } : EMPTY);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    // Update one field of the form OBJECT
    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setSaving(true);
        const result = await onSave({ ...form, price: Number(form.price), category_id: Number(form.category_id) });
        setSaving(false);
        if (result && result.errors) setErrors(result.errors);   // show the API's errors under each box
    }

    return (
        <form className="dish-form" onSubmit={submit}>
            <h3>{dish ? `Edit: ${dish.name}` : 'Add a new dish'}</h3>

            <div className="dish-form-grid">
                <label>Dish name
                    <input name="name" value={form.name} onChange={change} required />
                    {errors.name && <small className="field-error">{errors.name}</small>}
                </label>

                <label>Category
                    <select name="category_id" value={form.category_id} onChange={change} required>
                        <option value="">Choose...</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {errors.category_id && <small className="field-error">{errors.category_id}</small>}
                </label>

                <label>Price (₹)
                    <input name="price" type="number" min="1" step="1" value={form.price} onChange={change} required />
                    {errors.price && <small className="field-error">{errors.price}</small>}
                </label>

                <label>Image link
                    <input name="image" value={form.image} onChange={change} placeholder="https://..." />
                    {errors.image && <small className="field-error">{errors.image}</small>}
                </label>

                <label className="full">Description
                    <textarea name="description" rows="2" value={form.description} onChange={change} />
                    {errors.description && <small className="field-error">{errors.description}</small>}
                </label>
            </div>

            <div className="dish-form-actions">
                <button type="submit" className="btn" disabled={saving}>
                    {saving ? 'Saving...' : dish ? 'Save changes' : 'Add dish'}
                </button>
                <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
            </div>
        </form>
    );
}
