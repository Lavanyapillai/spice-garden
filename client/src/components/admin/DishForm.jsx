import { useEffect, useRef, useState } from 'react';

const EMPTY = { name: '', category_id: '', price: '', image: '', description: '', is_veg: 1 };

// Form to ADD a new dish or EDIT an existing one
// dish = null → add mode, dish = {...} → edit mode
export default function DishForm({ dish, categories, onSave, onClose }) {
    const [form, setForm] = useState(dish ? {
        name: dish.name, category_id: dish.category_id, price: dish.price,
        image: dish.image || '', description: dish.description || '',
        is_veg: Number(dish.is_veg ?? 1)
    } : EMPTY);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');   // message for the whole form
    const [saving, setSaving] = useState(false);
    const formRef = useRef(null);

    // When the form opens, scroll up to it and put the cursor in the first box
    useEffect(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        formRef.current?.querySelector('input')?.focus({ preventScroll: true });
    }, []);

    // Update one field of the form OBJECT
    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setSaving(true);
        setFormError('');
        try {
            const result = await onSave({ ...form, price: Number(form.price), category_id: Number(form.category_id), is_veg: Number(form.is_veg) });
            if (result && result.errors) setErrors(result.errors);   // show the API's errors under each box
            if (result && !result.success) setFormError(result.message || 'Please fix the boxes marked in red');
        } catch {
            setFormError('Could not reach the server. Please try again.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="dish-form" onSubmit={submit} ref={formRef}>
            <h3>{dish ? `Edit: ${dish.name}` : 'Add a new dish'}</h3>
            {formError && <p className="message error">{formError}</p>}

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

                <div className="veg-toggle">Type
                    <div>
                        <button type="button" className={`chip ${form.is_veg ? 'active' : ''}`} onClick={() => setForm({ ...form, is_veg: 1 })}>🟢 Veg</button>
                        <button type="button" className={`chip ${!form.is_veg ? 'active' : ''}`} onClick={() => setForm({ ...form, is_veg: 0 })}>🔴 Non-veg</button>
                    </div>
                </div>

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
