import { useState, useEffect } from 'react';
import { api } from '../api/api';
import Modal from '../components/Modal';

function formatCurrency(value) {
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('ro-RO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function Sales({ addToast }) {
  const [sales, setSales] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState(null);

  // Sale form state
  const [saleForm, setSaleForm] = useState({
    client_id: '',
    payment_method: 'cash',
    notes: '',
    items: [{ product_id: '', quantity: 1 }]
  });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const [salesData, clientsData, productsData] = await Promise.all([
        api.getSales(),
        api.getClients(),
        api.getProducts()
      ]);
      setSales(salesData);
      setClients(clientsData);
      setProducts(productsData);
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function filteredSales() {
    if (statusFilter === 'all') return sales;
    return sales.filter(s => s.status === statusFilter);
  }

  function addItem() {
    setSaleForm(prev => ({
      ...prev,
      items: [...prev.items, { product_id: '', quantity: 1 }]
    }));
  }

  function removeItem(index) {
    setSaleForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  }

  function updateItem(index, field, value) {
    setSaleForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === index ? { ...item, [field]: value } : item)
    }));
  }

  function calculateTotal() {
    return saleForm.items.reduce((sum, item) => {
      const product = products.find(p => p.id === parseInt(item.product_id));
      if (!product) return sum;
      return sum + product.sell_price * (parseInt(item.quantity) || 0);
    }, 0);
  }

  function openNewSale() {
    setSaleForm({
      client_id: '',
      payment_method: 'cash',
      notes: '',
      items: [{ product_id: '', quantity: 1 }]
    });
    setModalOpen(true);
  }

  async function handleCreateSale() {
    try {
      const items = saleForm.items
        .filter(item => item.product_id)
        .map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity) || 1
        }));

      if (items.length === 0) {
        addToast('Adaugă cel puțin un produs!', 'error');
        return;
      }

      await api.createSale({
        client_id: saleForm.client_id ? parseInt(saleForm.client_id) : null,
        payment_method: saleForm.payment_method,
        notes: saleForm.notes,
        items
      });

      addToast('Vânzarea a fost înregistrată cu succes!');
      setModalOpen(false);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  async function handleStatusChange(saleId, newStatus) {
    try {
      await api.updateSaleStatus(saleId, newStatus);
      addToast(`Status actualizat la "${newStatus === 'completed' ? 'Finalizat' : newStatus === 'cancelled' ? 'Anulat' : 'În așteptare'}"`);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  async function handleDeleteSale(sale) {
    if (!confirm(`Sigur vrei să ștergi vânzarea #${sale.id}?`)) return;
    try {
      await api.deleteSale(sale.id);
      addToast(`Vânzarea #${sale.id} a fost ștearsă!`);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div></div>;
  }

  const list = filteredSales();
  const completedCount = sales.filter(s => s.status === 'completed').length;
  const pendingCount = sales.filter(s => s.status === 'pending').length;
  const cancelledCount = sales.filter(s => s.status === 'cancelled').length;
  const totalRevenue = sales.filter(s => s.status === 'completed').reduce((s, sale) => s + sale.total_amount, 0);

  return (
    <>
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Vânzări</h1>
            <p className="page-subtitle">
              {sales.length} vânzări — Total: {formatCurrency(totalRevenue)}
            </p>
          </div>
          <button className="btn btn-primary" onClick={openNewSale}>
            ➕ Vânzare nouă
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="filter-group">
              <button className={`filter-pill ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>
                Toate ({sales.length})
              </button>
              <button className={`filter-pill ${statusFilter === 'completed' ? 'active' : ''}`} onClick={() => setStatusFilter('completed')}>
                ✅ Finalizate ({completedCount})
              </button>
              <button className={`filter-pill ${statusFilter === 'pending' ? 'active' : ''}`} onClick={() => setStatusFilter('pending')}>
                ⏳ În așteptare ({pendingCount})
              </button>
              <button className={`filter-pill ${statusFilter === 'cancelled' ? 'active' : ''}`} onClick={() => setStatusFilter('cancelled')}>
                ❌ Anulate ({cancelledCount})
              </button>
            </div>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🧾</div>
            <div className="empty-state-text">Nicio vânzare găsită</div>
            <div className="empty-state-sub">Înregistrează prima vânzare</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Client</th>
                  <th>Produse</th>
                  <th>Total</th>
                  <th>Plata</th>
                  <th>Status</th>
                  <th>Data</th>
                  <th>Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {list.map(sale => (
                  <tr key={sale.id}>
                    <td className="table-cell-mono">#{sale.id}</td>
                    <td className="table-cell-primary">{sale.client_name}</td>
                    <td>
                      <span className="badge badge-info" style={{ cursor: 'pointer' }}
                        onClick={() => setDetailModal(sale)}>
                        {sale.items.length} produse
                      </span>
                    </td>
                    <td className="price price-profit">{formatCurrency(sale.total_amount)}</td>
                    <td>
                      {sale.payment_method === 'cash' ? '💵 Cash' :
                       sale.payment_method === 'card' ? '💳 Card' : '🏦 Transfer'}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        value={sale.status}
                        onChange={e => handleStatusChange(sale.id, e.target.value)}
                        style={{
                          width: 'auto',
                          padding: '4px 30px 4px 10px',
                          fontSize: '12px',
                          borderRadius: '16px',
                          background: sale.status === 'completed' ? 'var(--success-bg)' :
                                     sale.status === 'pending' ? 'var(--warning-bg)' : 'var(--danger-bg)',
                          color: sale.status === 'completed' ? 'var(--success)' :
                                 sale.status === 'pending' ? 'var(--warning)' : 'var(--danger)',
                          borderColor: 'transparent',
                          fontWeight: 600
                        }}
                      >
                        <option value="completed">✅ Finalizat</option>
                        <option value="pending">⏳ În așteptare</option>
                        <option value="cancelled">❌ Anulat</option>
                      </select>
                    </td>
                    <td style={{ fontSize: '13px' }}>{formatDate(sale.sale_date)}</td>
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-secondary btn-icon" onClick={() => setDetailModal(sale)} title="Detalii">👁️</button>
                        <button className="btn btn-danger btn-icon" onClick={() => handleDeleteSale(sale)} title="Șterge">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Sale Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Vânzare nouă"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Anulează</button>
            <button className="btn btn-primary" onClick={handleCreateSale}>
              💾 Înregistrează vânzarea
            </button>
          </>
        }
      >
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Client</label>
            <select className="form-select" value={saleForm.client_id}
              onChange={e => setSaleForm({ ...saleForm, client_id: e.target.value })}>
              <option value="">Client ocazional</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Metodă de plată</label>
            <select className="form-select" value={saleForm.payment_method}
              onChange={e => setSaleForm({ ...saleForm, payment_method: e.target.value })}>
              <option value="cash">💵 Cash</option>
              <option value="card">💳 Card</option>
              <option value="transfer">🏦 Transfer bancar</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Produse</label>
          <div className="sale-items-list">
            {saleForm.items.map((item, index) => {
              const product = products.find(p => p.id === parseInt(item.product_id));
              return (
                <div key={index} className="sale-item-row">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '11px' }}>Produs</label>
                    <select className="form-select" value={item.product_id}
                      onChange={e => updateItem(index, 'product_id', e.target.value)}>
                      <option value="">Selectează produs...</option>
                      {products.filter(p => p.stock_quantity > 0).map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatCurrency(p.sell_price)} (stoc: {p.stock_quantity})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '11px' }}>Cantitate</label>
                    <input className="form-input" type="number" min="1"
                      max={product ? product.stock_quantity : 999}
                      value={item.quantity}
                      onChange={e => updateItem(index, 'quantity', e.target.value)} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '11px' }}>Subtotal</label>
                    <div style={{ padding: '10px 0', fontWeight: 600, color: 'var(--success)' }}>
                      {product ? formatCurrency(product.sell_price * (parseInt(item.quantity) || 0)) : '—'}
                    </div>
                  </div>
                  <div style={{ paddingBottom: '4px' }}>
                    {saleForm.items.length > 1 && (
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => removeItem(index)}>✕</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button className="btn btn-secondary" onClick={addItem}>
            ➕ Adaugă produs
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Note</label>
          <textarea className="form-textarea" value={saleForm.notes}
            onChange={e => setSaleForm({ ...saleForm, notes: e.target.value })}
            placeholder="Observații opționale..." rows="2" />
        </div>

        <div className="sale-total-row">
          <span className="sale-total-label">Total de plată</span>
          <span className="sale-total-value">{formatCurrency(calculateTotal())}</span>
        </div>
      </Modal>

      {/* Sale Detail Modal */}
      <Modal
        isOpen={!!detailModal}
        onClose={() => setDetailModal(null)}
        title={detailModal ? `Detalii vânzare #${detailModal.id}` : ''}
      >
        {detailModal && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <div className="form-label">Client</div>
                <div className="table-cell-primary">{detailModal.client_name}</div>
              </div>
              <div>
                <div className="form-label">Data</div>
                <div>{formatDate(detailModal.sale_date)}</div>
              </div>
              <div>
                <div className="form-label">Metodă plată</div>
                <div>{detailModal.payment_method === 'cash' ? '💵 Cash' : detailModal.payment_method === 'card' ? '💳 Card' : '🏦 Transfer'}</div>
              </div>
              <div>
                <div className="form-label">Status</div>
                <span className={`badge badge-${detailModal.status}`}>
                  {detailModal.status === 'completed' ? 'Finalizat' : detailModal.status === 'pending' ? 'În așteptare' : 'Anulat'}
                </span>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div className="form-label" style={{ marginBottom: '10px' }}>Produse</div>
              <div className="table-container" style={{ border: '1px solid var(--border-color)' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Produs</th>
                      <th>Preț unitar</th>
                      <th>Cantitate</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailModal.items.map(item => (
                      <tr key={item.id}>
                        <td className="table-cell-primary">{item.product_name}</td>
                        <td className="price">{formatCurrency(item.unit_price)}</td>
                        <td>{item.quantity} buc.</td>
                        <td className="price price-profit">{formatCurrency(item.total_price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="sale-total-row">
              <span className="sale-total-label">Total</span>
              <span className="sale-total-value">{formatCurrency(detailModal.total_amount)}</span>
            </div>

            {detailModal.notes && (
              <div style={{ marginTop: '16px' }}>
                <div className="form-label">Note</div>
                <div style={{ color: 'var(--text-secondary)' }}>{detailModal.notes}</div>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
