// All categories with how many dishes each one has
export default function CategoriesTable({ categories }) {
    return (
        <section className="admin-panel">
            <div className="table-wrap">
                <table className="admin-table">
                    <thead>
                        <tr><th>#</th><th>Category</th><th>Slug (used in URLs)</th><th>Dishes</th></tr>
                    </thead>
                    <tbody>
                        {categories.map(c => (
                            <tr key={c.id}>
                                <td>{c.id}</td>
                                <td className="cust-name">{c.name}</td>
                                <td><code>{c.slug}</code></td>
                                <td>{c.items}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}