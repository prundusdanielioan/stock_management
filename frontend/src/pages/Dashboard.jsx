import { useState, useEffect } from 'react';
import { api } from '../api/api';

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
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const result = await api.getDashboard();
      setData(result);
    } catch (err) {
      console.error('Eroare la încărcarea dashboard-ului:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚠️</div>
        <div className="empty-state-text">Nu s-au putut încărca datele</div>
        <button className="btn btn-primary" onClick={loadDashboard}>Reîncearcă</button>
      </div>
    );
  }

  const maxSale = Math.max(...data.sales_by_day.map(d => d.total), 1);

  return (
    <>
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Sumar general al magazinului</p>
          </div>
          <button className="btn btn-secondary" onClick={loadDashboard}>
            🔄 Actualizează
          </button>
        </div>
      </div>

      <div className="page-content">
        {/* Stat Cards */}
        <div className="stats-grid animate-stagger">
          <div className="stat-card animate-fade-in">
            <div className="stat-card-top">
              <span className="stat-card-label">Vânzări luna aceasta</span>
              <div className="stat-card-icon green">💰</div>
            </div>
            <div className="stat-card-value">{formatCurrency(data.monthly_sales)}</div>
            <div className="stat-card-sub">{data.monthly_sales_count} tranzacții finalizate</div>
          </div>

          <div className="stat-card animate-fade-in">
            <div className="stat-card-top">
              <span className="stat-card-label">Total produse</span>
              <div className="stat-card-icon blue">📦</div>
            </div>
            <div className="stat-card-value">{data.total_products}</div>
            <div className="stat-card-sub">{data.total_suppliers} furnizori activi</div>
          </div>

          <div className="stat-card animate-fade-in">
            <div className="stat-card-top">
              <span className="stat-card-label">Clienți</span>
              <div className="stat-card-icon purple">👥</div>
            </div>
            <div className="stat-card-value">{data.total_clients}</div>
            <div className="stat-card-sub">{data.pending_sales} vânzări în așteptare</div>
          </div>

          <div className="stat-card animate-fade-in">
            <div className="stat-card-top">
              <span className="stat-card-label">Stoc scăzut</span>
              <div className="stat-card-icon red">⚠️</div>
            </div>
            <div className="stat-card-value">{data.low_stock_count}</div>
            <div className="stat-card-sub">produse sub 5 unități</div>
          </div>
        </div>

        {/* Charts + Top Products */}
        <div className="dashboard-grid">
          {/* Sales Chart */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Vânzări ultimele 7 zile</h3>
                <p className="card-subtitle">Evoluția zilnică a vânzărilor</p>
              </div>
            </div>
            <div className="chart-container">
              <div className="bar-chart">
                {data.sales_by_day.map((day, i) => (
                  <div key={i} className="bar-chart-item">
                    <div className="bar-chart-value">
                      {day.total > 0 ? formatCurrency(day.total) : '—'}
                    </div>
                    <div
                      className="bar-chart-bar"
                      style={{ height: `${Math.max((day.total / maxSale) * 140, 4)}px` }}
                      title={`${day.count} vânzări`}
                    />
                    <div className="bar-chart-label">{day.day_name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Products */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Top produse</h3>
                <p className="card-subtitle">Cele mai vândute luna aceasta</p>
              </div>
            </div>
            {data.top_products.length === 0 ? (
              <div className="empty-state" style={{ padding: '30px' }}>
                <div className="empty-state-text" style={{ fontSize: '14px' }}>Nicio vânzare luna aceasta</div>
              </div>
            ) : (
              data.top_products.map((product, i) => (
                <div key={i} className="top-product-item">
                  <div className="top-product-rank">{i + 1}</div>
                  <div className="top-product-info">
                    <div className="top-product-name">{product.name}</div>
                    <div className="top-product-qty">{product.quantity} buc. vândute</div>
                  </div>
                  <div className="top-product-revenue">{formatCurrency(product.revenue)}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Second Row: Recent Sales + Low Stock */}
        <div className="dashboard-grid">
          {/* Recent Sales */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Vânzări recente</h3>
                <p className="card-subtitle">Ultimele 10 tranzacții</p>
              </div>
            </div>
            <div className="table-container" style={{ border: 'none', background: 'transparent' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Client</th>
                    <th>Sumă</th>
                    <th>Plata</th>
                    <th>Status</th>
                    <th>Data</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent_sales.map(sale => (
                    <tr key={sale.id}>
                      <td className="table-cell-mono">#{sale.id}</td>
                      <td className="table-cell-primary">{sale.client_name}</td>
                      <td className="price price-profit">{formatCurrency(sale.total_amount)}</td>
                      <td>{sale.payment_method === 'cash' ? '💵 Cash' : sale.payment_method === 'card' ? '💳 Card' : '🏦 Transfer'}</td>
                      <td><span className={`badge badge-${sale.status}`}>{sale.status === 'completed' ? 'Finalizat' : sale.status === 'pending' ? 'În așteptare' : 'Anulat'}</span></td>
                      <td style={{ fontSize: '13px' }}>{formatDate(sale.sale_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">⚠️ Stoc scăzut</h3>
                <p className="card-subtitle">Produse care necesită reaprovizionare</p>
              </div>
            </div>
            {data.low_stock_products.length === 0 ? (
              <div className="empty-state" style={{ padding: '30px' }}>
                <div className="empty-state-icon">✅</div>
                <div className="empty-state-text" style={{ fontSize: '14px' }}>Toate produsele sunt în stoc</div>
              </div>
            ) : (
              data.low_stock_products.map(product => (
                <div key={product.id} className="low-stock-item">
                  <div>
                    <div className="low-stock-name">{product.name}</div>
                    <div className="low-stock-category">{product.category}</div>
                  </div>
                  <div className="low-stock-qty">{product.stock} buc.</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sales by Category */}
        {data.sales_by_category.length > 0 && (
          <div className="card" style={{ marginBottom: '28px' }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Vânzări pe categorii</h3>
                <p className="card-subtitle">Total vânzări per categorie de produse</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              {data.sales_by_category.map((cat, i) => (
                <div key={i} style={{
                  padding: '16px',
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px'
                }}>
                  <span style={{ fontSize: '28px' }}>{cat.icon}</span>
                  <div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{cat.name}</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(cat.total)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
