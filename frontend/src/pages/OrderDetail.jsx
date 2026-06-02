import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Alert from '../components/Alert';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getOrder(id);
      setOrder(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (loading) {
    return <div className="loading">Loading order details...</div>;
  }

  if (error || !order) {
    return (
      <div className="page">
        <Alert type="error" message={error || 'Order not found'} />
        <Link to="/orders" className="btn btn-secondary">Back to Orders</Link>
      </div>
    );
  }

  const formatDate = (dateStr) => new Date(dateStr).toLocaleString();

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <Link to="/orders" className="back-link">← Back to Orders</Link>
          <h2>Order #{order.id}</h2>
          <p>Placed on {formatDate(order.created_at)}</p>
        </div>
      </div>

      <div className="detail-grid">
        <section className="card">
          <h3>Customer</h3>
          <dl className="detail-list">
            <div>
              <dt>Name</dt>
              <dd>{order.customer_name || '—'}</dd>
            </div>
            <div>
              <dt>Customer ID</dt>
              <dd>#{order.customer_id}</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <h3>Summary</h3>
          <dl className="detail-list">
            <div>
              <dt>Total Amount</dt>
              <dd className="total-amount">${order.total_amount.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Items</dt>
              <dd>{order.items.length}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <h3>Order Items</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.product_name || `Product #${item.product_id}`}</td>
                  <td>${item.unit_price.toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>${item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3"><strong>Total</strong></td>
                <td><strong>${order.total_amount.toFixed(2)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
