import { useState, useEffect } from 'react';
import { api } from '../api/api';
import Modal from '../components/Modal';

const emptyClient = {
  name: '', email: '', phone: '', address: '', city: '',
  client_type: 'persoana_fizica', cui: ''
};

export default function Clients({ addToast }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptyClient });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const data = await api.getClients();
      setClients(data);
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function filtered() {
    let list = clients;
    if (typeFilter !== 'all') {
      list = list.filter(c => c.client_type === typeFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    }
    return list;
  }

  function openAdd() {
    setEditing(null);
    setForm({ ...emptyClient });
    setModalOpen(true);
  }

  function openEdit(client) {
    setEditing(client);
    setForm({
      name: client.name,
      email: client.email,
      phone: client.phone,
      address: client.address,
      city: client.city,
      client_type: client.client_type,
      cui: client.cui
    });
    setModalOpen(true);
  }

  async function handleSave() {
    try {
      if (editing) {
        await api.updateClient(editing.id, form);
        addToast(`Clientul "${form.name}" a fost actualizat!`);
      } else {
        await api.createClient(form);
        addToast(`Clientul "${form.name}" a fost adăugat!`);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  async function handleDelete(client) {
    if (!confirm(`Sigur vrei să ștergi clientul "${client.name}"?`)) return;
    try {
      await api.deleteClient(client.id);
      addToast(`Clientul "${client.name}" a fost șters!`);
      loadData();
    } catch (err) {
      addToast('Eroare: ' + err.message, 'error');
    }
  }

  if (loading) {
    return <div className="loading-container"><div className="loading-spinner"></div></div>;
  }

  const list = filtered();
  const personCount = clients.filter(c => c.client_type === 'persoana_fizica').length;
  const firmaCount = clients.filter(c => c.client_type === 'firma').length;

  return (
    <>
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Clienți</h1>
            <p className="page-subtitle">{clients.length} clienți ({personCount} persoane fizice, {firmaCount} firme)</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            ➕ Adaugă client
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
                placeholder="Caută client..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <button className={`filter-pill ${typeFilter === 'all' ? 'active' : ''}`} onClick={() => setTypeFilter('all')}>
                Toți ({clients.length})
              </button>
              <button className={`filter-pill ${typeFilter === 'persoana_fizica' ? 'active' : ''}`} onClick={() => setTypeFilter('persoana_fizica')}>
                👤 Persoane fizice ({personCount})
              </button>
              <button className={`filter-pill ${typeFilter === 'firma' ? 'active' : ''}`} onClick={() => setTypeFilter('firma')}>
                🏢 Firme ({firmaCount})
              </button>
            </div>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-text">Niciun client găsit</div>
            <div className="empty-state-sub">Adaugă primul client</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Tip</th>
                  <th>Email</th>
                  <th>Telefon</th>
                  <th>Oraș</th>
                  <th>CUI</th>
                  <th>Cumpărări</th>
                  <th>Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {list.map(client => (
                  <tr key={client.id}>
                    <td>
                      <div className="table-cell-primary">{client.name}</div>
                      {client.address && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {client.address}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${client.client_type === 'firma' ? 'badge-info' : 'badge-completed'}`}>
                        {client.client_type === 'firma' ? '🏢 Firmă' : '👤 PF'}
                      </span>
                    </td>
                    <td>
                      {client.email ? <a href={`mailto:${client.email}`}>{client.email}</a> : '—'}
                    </td>
                    <td>{client.phone || '—'}</td>
                    <td>{client.city || '—'}</td>
                    <td className="table-cell-mono">{client.cui || '—'}</td>
                    <td>
                      <span className="badge badge-info">{client.total_purchases}</span>
                    </td>
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-secondary btn-icon" onClick={() => openEdit(client)} title="Editează">✏️</button>
                        <button className="btn btn-danger btn-icon" onClick={() => handleDelete(client)} title="Șterge">🗑️</button>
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
        title={editing ? 'Editează client' : 'Adaugă client nou'}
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
          <label className="form-label">Nume client *</label>
          <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nume complet sau denumire firmă" />
        </div>

        <div className="form-group">
          <label className="form-label">Tip client</label>
          <select className="form-select" value={form.client_type} onChange={e => setForm({ ...form, client_type: e.target.value })}>
            <option value="persoana_fizica">Persoană fizică</option>
            <option value="firma">Firmă</option>
          </select>
        </div>

        {form.client_type === 'firma' && (
          <div className="form-group">
            <label className="form-label">CUI</label>
            <input className="form-input" value={form.cui} onChange={e => setForm({ ...form, cui: e.target.value })} placeholder="RO12345678" />
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@exemplu.ro" />
          </div>
          <div className="form-group">
            <label className="form-label">Telefon</label>
            <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="07xxxxxxxx" />
          </div>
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
