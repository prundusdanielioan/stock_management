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

const emptyProduct = {
  name: '', description: '', category_id: '', supplier_id: '',
  sku: '', buy_price: '', sell_price: '', stock_quantity: ''
};

export default function Products({ addToast }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({ ...emptyProduct });
  const [editingPrice, setEditingPrice] = useState(null);
  const [tempPrice, setTempPrice] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prods, cats, supps] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
        api.getSuppliers()
      ]);
      setProducts(prods);
      setCategories(cats);
      setSuppliers(supps);
    } catch (err) {
      addToast('Eroare la încărcarea datelor: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function filteredProducts() {
    let filtered = products;
    if (activeCategory !== 'all') {
      filtered = filtered.filter(p => p.category_id === parseInt(activeCategory));
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    }
    return filtered;
  }

  function openAdd() {
    setEditingProduct(null);
    setForm({ ...emptyProduct });
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      category_id: product.category_id,
      supplier_id: product.supplier_id || '',
      sku: product.sku,
      buy_price: product.buy_price,
      sell_price: product.sell_price,
      stock_quantity: product.stock_quantity
    });
    setModalOpen(true);
  }

  async function handleSave() {
    try {
      const data = {
        ...form,
        category_id: parseInt(form.category_id),
        supplier_id: form.supplier_id ? parseInt(form.supplier_id) : null,
        buy_price: parseFloat(form.buy_price) || 0,
        sell_price: parseFloat(form.sell_price) || 0,
        stock_quantity: parseInt(form.stock_quantity) || 0
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, data);
        addToast(`Produsul "${data.name}" a fost actualizat!`);
      } else {
        await api.createProduct(data);
        addToast(`Produsul "${data.name}" a fost adăugat!`);
      }

      setModalOpen(false);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  async function handleDelete(product) {
    if (!confirm(`Sigur vrei să ștergi "${product.name}"?`)) return;
    try {
      await api.deleteProduct(product.id);
      addToast(`Produsul "${product.name}" a fost șters!`);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  async function savePriceInline(product) {
    try {
      const newPrice = parseFloat(tempPrice);
      if (isNaN(newPrice) || newPrice < 0) {
        addToast('Preț invalid!', 'error');
        return;
      }
      await api.updateProduct(product.id, { sell_price: newPrice });
      setEditingPrice(null);
      addToast(`Prețul pentru "${product.name}" actualizat la ${formatCurrency(newPrice)}`);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div></div>;
  }

  const grouped = filteredProducts();

  // Group products by category for display
  const grouped_by_cat = {};
  grouped.forEach(p => {
    const catName = p.category_name || 'Fără categorie';
    if (!grouped_by_cat[catName]) grouped_by_cat[catName] = [];
    grouped_by_cat[catName].push(p);
  });

  return (
    <>
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Produse</h1>
            <p className="page-subtitle">{products.length} produse în {categories.length} categorii</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            ➕ Adaugă produs
          </button>
        </div>
      </div>

      <div className="page-content">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-bar">
              <span className="search-bar-icon">🔍</span>
              <input
                type="text"
                placeholder="Caută produs sau SKU..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="category-tabs">
          <button
            className={`category-tab ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            Toate ({products.length})
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`category-tab ${activeCategory === String(cat.id) ? 'active' : ''}`}
              onClick={() => setActiveCategory(String(cat.id))}
            >
              {cat.icon} {cat.name} ({cat.product_count})
            </button>
          ))}
        </div>

        {/* Products by Category */}
        {Object.keys(grouped_by_cat).length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <div className="empty-state-text">Niciun produs găsit</div>
            <div className="empty-state-sub">Modifică filtrele sau adaugă un produs nou</div>
          </div>
        ) : (
          Object.entries(grouped_by_cat).map(([catName, catProducts]) => (
            <div key={catName} style={{ marginBottom: '28px' }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {catName}
                <span style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-glass)',
                  padding: '2px 10px',
                  borderRadius: '12px'
                }}>
                  {catProducts.length}
                </span>
              </h3>

              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Produs</th>
                      <th>Furnizor</th>
                      <th>Preț achiziție</th>
                      <th>Preț vânzare</th>
                      <th>Profit</th>
                      <th>Stoc</th>
                      <th>Acțiuni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catProducts.map(product => (
                      <tr key={product.id}>
                        <td className="table-cell-mono">{product.sku || '—'}</td>
                        <td>
                          <div className="table-cell-primary">{product.name}</div>
                          {product.description && (
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {product.description}
                            </div>
                          )}
                        </td>
                        <td>{product.supplier_name || '—'}</td>
                        <td className="price">{formatCurrency(product.buy_price)}</td>
                        <td>
                          {editingPrice === product.id ? (
                            <div className="form-inline">
                              <input
                                className="inline-edit-input"
                                type="number"
                                value={tempPrice}
                                onChange={e => setTempPrice(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') savePriceInline(product);
                                  if (e.key === 'Escape') setEditingPrice(null);
                                }}
                                autoFocus
                              />
                              <button className="btn btn-success btn-sm" onClick={() => savePriceInline(product)}>✓</button>
                              <button className="btn btn-secondary btn-sm" onClick={() => setEditingPrice(null)}>✗</button>
                            </div>
                          ) : (
                            <span
                              className="price"
                              style={{ cursor: 'pointer', borderBottom: '1px dashed var(--text-muted)' }}
                              onClick={() => { setEditingPrice(product.id); setTempPrice(String(product.sell_price)); }}
                              title="Click pentru editare rapidă"
                            >
                              {formatCurrency(product.sell_price)}
                            </span>
                          )}
                        </td>
                        <td>
                          <span className={`price ${product.profit_margin > 0 ? 'price-profit' : 'price-loss'}`}>
                            {formatCurrency(product.profit_margin)}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`badge ${product.stock_quantity < 5 ? 'badge-cancelled' : product.stock_quantity < 10 ? 'badge-pending' : 'badge-completed'}`}
                            style={{ fontSize: '13px' }}
                          >
                            {product.stock_quantity}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group">
                            <button className="btn btn-secondary btn-icon" onClick={() => openEdit(product)} title="Editează">✏️</button>
                            <button className="btn btn-danger btn-icon" onClick={() => handleDelete(product)} title="Șterge">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? 'Editează produs' : 'Adaugă produs nou'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Anulează</button>
            <button className="btn btn-primary" onClick={handleSave}>
              {editingProduct ? 'Salvează' : 'Adaugă'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nume produs *</label>
          <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="ex: ASUS ROG Strix G16" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Categorie *</label>
            <select className="form-select" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
              <option value="">Selectează...</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Furnizor</label>
            <select className="form-select" value={form.supplier_id} onChange={e => setForm({ ...form, supplier_id: e.target.value })}>
              <option value="">Selectează...</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Descriere</label>
          <textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descriere produs..." />
        </div>

        <div className="form-group">
          <label className="form-label">SKU</label>
          <input className="form-input" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} placeholder="ex: LAP-ASUS-001" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Preț achiziție (RON)</label>
            <input className="form-input" type="number" value={form.buy_price} onChange={e => setForm({ ...form, buy_price: e.target.value })} placeholder="0" />
          </div>
          <div className="form-group">
            <label className="form-label">Preț vânzare (RON)</label>
            <input className="form-input" type="number" value={form.sell_price} onChange={e => setForm({ ...form, sell_price: e.target.value })} placeholder="0" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Cantitate stoc</label>
          <input className="form-input" type="number" value={form.stock_quantity} onChange={e => setForm({ ...form, stock_quantity: e.target.value })} placeholder="0" />
        </div>
      </Modal>
    </>
  );
}
