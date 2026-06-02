import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Alert from '../components/Alert';
import Modal from '../components/Modal';

const emptyItem = { product_id: '', quantity: '1' };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFormData = useCallback(async () => {
    try {
      const [customerData, productData] = await Promise.all([
        api.getCustomers(),
        api.getProducts(),
      ]);
      setCustomers(customerData);
      setProducts(productData);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openCreate = async () => {
    setCustomerId('');
    setItems([{ ...emptyItem }]);
    setError('');
    await loadFormData();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCustomerId('');
    setItems([{ ...emptyItem }]);
  };

  const updateItem = (index, field, value) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { ...emptyItem }]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!customerId) return 'Please select a customer';
    for (const item of items) {
      if (!item.product_id) return 'Each line item must have a product';
      if (!item.quantity || Number(item.quantity) <= 0) return 'Quantity must be greater than 0';
    }
    const productIds = items.map((item) => item.product_id);
    if (new Set(productIds).size !== productIds.length) {
      return 'Duplicate products in the same order are not allowed';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await api.createOrder({
        customer_id: Number(customerId),
        items: items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        })),
      });
      setSuccess('Order created successfully');
      closeModal();
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this order? Stock will be restored.')) return;
    try {
      setError('');
      await api.deleteOrder(id);
      setSuccess('Order cancelled successfully');
      await loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleString();

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Orders</h2>
          <p>Create and manage customer orders</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Create Order
        </button>
      </div>

      {error && !showModal && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <section className="card">
        {loading ? (
          <div className="loading">Loading orders...</div>
        ) : orders.length === 0 ? (
          <p className="empty-state">No orders yet. Create your first order when ready.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><Link to={`/orders/${order.id}`} className="link">#{order.id}</Link></td>
                    <td>{order.customer_name || `Customer #${order.customer_id}`}</td>
                    <td>${order.total_amount.toFixed(2)}</td>
                    <td>{formatDate(order.created_at)}</td>
                    <td className="actions">
                      <Link to={`/orders/${order.id}`} className="btn btn-sm btn-secondary">View</Link>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(order.id)}>
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showModal && (
        <Modal title="Create Order" onClose={closeModal}>
          {error && <Alert type="error" message={error} />}
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="customer_id">Customer *</label>
              <select id="customer_id" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.full_name} ({customer.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="order-items-section">
              <div className="order-items-header">
                <label>Order Items *</label>
                <button type="button" className="btn btn-sm btn-secondary" onClick={addItem}>
                  + Add Item
                </button>
              </div>
              {items.map((item, index) => (
                <div key={index} className="order-item-row">
                  <select
                    value={item.product_id}
                    onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                  >
                    <option value="">Select product</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} — ${product.price.toFixed(2)} (stock: {product.quantity_in_stock})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                    placeholder="Qty"
                  />
                  {items.length > 1 && (
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(index)}>
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Order'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
