import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Alert from '../components/Alert';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getDashboard();
      setSummary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error && !summary) {
    return <Alert type="error" message={error} />;
  }

  const stats = [
    { label: 'Total Products', value: summary?.total_products ?? 0, link: '/products' },
    { label: 'Total Customers', value: summary?.total_customers ?? 0, link: '/customers' },
    { label: 'Total Orders', value: summary?.total_orders ?? 0, link: '/orders' },
    { label: 'Low Stock Items', value: summary?.low_stock_products?.length ?? 0, link: '/products' },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview of your inventory and orders</p>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="stats-grid">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.link} className="stat-card">
            <span className="stat-label">{stat.label}</span>
            <span className="stat-value">{stat.value}</span>
          </Link>
        ))}
      </div>

      <section className="card">
        <div className="card-header">
          <h3>Low Stock Products</h3>
          <span className="badge">≤ 10 units</span>
        </div>
        {summary?.low_stock_products?.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {summary.low_stock_products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td><code>{product.sku}</code></td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>
                      <span className={`stock-badge ${product.quantity_in_stock === 0 ? 'out' : 'low'}`}>
                        {product.quantity_in_stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">All products are sufficiently stocked.</p>
        )}
      </section>
    </div>
  );
}
