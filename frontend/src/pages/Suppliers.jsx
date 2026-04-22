import { useState, useEffect } from 'react';
import { api } from '../api/api';
import Modal from '../components/Modal';

const emptySupplier = {
  name: '', contact_person: '', email: '', phone: '', address: '', city: ''
};

export default function Suppliers({ addToast }) {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptySupplier });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const data = await api.getSuppliers();
      setSuppliers(data);
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function filtered() {
    if (!search) return suppliers;
    const q = search.toLowerCase();
    return suppliers.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.contact_person.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q)
    );
  }

  function openAdd() {
    setEditing(null);
    setForm({ ...emptySupplier });
    setModalOpen(true);
  }

  function openEdit(supplier) {
    setEditing(supplier);
    setForm({
      name: supplier.name,
      contact_person: supplier.contact_person,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      city: supplier.city
    });
    setModalOpen(true);
  }

  async function handleSave() {
    try {
      if (editing) {
        await api.updateSupplier(editing.id, form);
        addToast(`Furnizorul "${form.name}" a fost actualizat!`);
      } else {
        await api.createSupplier(form);
        addToast(`Furnizorul "${form.name}" a fost adăugat!`);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  async function handleDelete(supplier) {
    if (!confirm(`Sigur vrei să ștergi furnizorul "${supplier.name}"?`)) return;
    try {
      await api.deleteSupplier(supplier.id);
      addToast(`Furnizorul "${supplier.name}" a fost șters!`);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div></div>;
  }

  const list = filtered();

  return (
    <>
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Furnizori</h1>
            <p className="page-subtitle">{suppliers.length} furnizori înregistrați</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            ➕ Adaugă furnizor
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-bar">
              <span className="search-bar-icon">🔍</span>
              <input
                type="text"
                placeholder="Caută furnizor..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏭</div>
            <div className="empty-state-text">Niciun furnizor găsit</div>
            <div className="empty-state-sub">Adaugă primul furnizor</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Furnizor</th>
                  <th>Persoană de contact</th>
                  <th>Email</th>
                  <th>Telefon</th>
                  <th>Oraș</th>
                  <th>Produse</th>
                  <th>Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {list.map(supplier => (
                  <tr key={supplier.id}>
                    <td>
                      <div className="table-cell-primary">{supplier.name}</div>
                      {supplier.address && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {supplier.address}
                        </div>
                      )}
                    </td>
                    <td>{supplier.contact_person || '—'}</td>
                    <td>
                      {supplier.email ? (
                        <a href={`mailto:${supplier.email}`}>{supplier.email}</a>
                      ) : '—'}
                    </td>
                    <td>{supplier.phone || '—'}</td>
                    <td>{supplier.city || '—'}</td>
                    <td>
                      <span className="badge badge-info">{supplier.product_count}</span>
                    </td>
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-secondary btn-icon" onClick={() => openEdit(supplier)} title="Editează">✏️</button>
                        <button className="btn btn-danger btn-icon" onClick={() => handleDelete(supplier)} title="Șterge">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editează furnizor' : 'Adaugă furnizor nou'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Anulează</button>
            <button className="btn btn-primary" onClick={handleSave}>
              {editing ? 'Salvează' : 'Adaugă'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nume furnizor *</label>
          <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="ex: TechDistribution SRL" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Persoană de contact</label>
            <input className="form-input" value={form.contact_person} onChange={e => setForm({ ...form, contact_person: e.target.value })} placeholder="Nume contact" />
          </div>
          <div className="form-group">
            <label className="form-label">Telefon</label>
            <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="07xxxxxxxx" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@furnizor.ro" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Adresă</label>
            <input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Strada, număr" />
          </div>
          <div className="form-group">
            <label className="form-label">Oraș</label>
            <input className="form-input" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="București" />
          </div>
        </div>
      </Modal>
    </>
  );
}
