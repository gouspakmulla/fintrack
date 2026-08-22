import { useState, useEffect } from 'react';
import { apiClient, APIError } from '../api/client';
import { Plus, Edit2, Trash2, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

export default function Transactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  // Pagination & Filter state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  const [formData, setFormData] = useState({ amount: '', type: 'EXPENSE', categoryId: '', date: '', description: '' });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [page, filterType, filterCategory, sortBy, sortOrder]);

  const fetchCategories = async () => {
    try {
      const res = await apiClient.get<any>('/categories');
      setCategories(res.categories);
    } catch (err) {}
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        sortBy,
        sortOrder
      });
      if (filterType) params.append('type', filterType);
      if (filterCategory) params.append('categoryId', filterCategory);

      const res = await apiClient.get<any>(`/transactions?${params.toString()}`);
      setTransactions(res.transactions);
      setTotalPages(res.pagination.totalPages);
      setTotalRecords(res.pagination.totalRecords);
    } catch (err) {
      setError('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Create an ISO date string
    let isoDate;
    try {
      isoDate = new Date(formData.date).toISOString();
    } catch (e) {
      return setError('Invalid date format');
    }

    const payload = {
      ...formData,
      date: isoDate
    };

    try {
      if (isEditing) {
        await apiClient.patch(`/transactions/${currentId}`, payload);
      } else {
        await apiClient.post('/transactions', payload);
      }
      setIsModalOpen(false);
      fetchTransactions();
    } catch (err: any) {
      if (err instanceof APIError) {
        setError(err.data.message || 'Failed to save transaction');
      } else {
        setError('Network error');
      }
    }
  };

  const handleEdit = (tx: any) => {
    setIsEditing(true);
    setCurrentId(tx.id);
    setFormData({
      amount: tx.amount,
      type: tx.type,
      categoryId: tx.categoryId,
      date: new Date(tx.date).toISOString().slice(0, 16), // datetime-local format
      description: tx.description || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await apiClient.delete(`/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      alert('Failed to delete transaction');
    }
  };

  const openNewModal = () => {
    setIsEditing(false);
    setFormData({ amount: '', type: 'EXPENSE', categoryId: '', date: new Date().toISOString().slice(0, 16), description: '' });
    setIsModalOpen(true);
  };

  const formatMoney = (amount: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount));
  };

  return (
    <div className="page-container">
      <header className="page-header flex-between">
        <div>
          <h1>Transactions</h1>
          <p>View and manage your transactions.</p>
        </div>
        <button onClick={openNewModal} className="btn-primary flex-center gap-2">
          <Plus size={18} /> Add Transaction
        </button>
      </header>

      <div className="filters-bar card flex-between">
        <div className="filter-group">
          <Filter size={18} className="text-muted" />
          <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }}>
            <option value="">All Types</option>
            <option value="EXPENSE">Expenses</option>
            <option value="INCOME">Income</option>
          </select>
          <select value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="sort-group">
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date">Sort by Date</option>
            <option value="amount">Sort by Amount</option>
            <option value="createdAt">Sort by Created At</option>
          </select>
          <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : transactions.length === 0 ? (
          <p className="empty-state">No transactions found.</p>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx.id}>
                    <td>{format(new Date(tx.date), 'MMM dd, yyyy HH:mm')}</td>
                    <td>{tx.description || '-'}</td>
                    <td>{tx.category ? tx.category.name : 'Uncategorized'}</td>
                    <td><span className={`badge ${tx.type.toLowerCase()}`}>{tx.type}</span></td>
                    <td className={`text-right amount ${tx.type.toLowerCase()}`}>{tx.type === 'INCOME' ? '+' : '-'}{formatMoney(tx.amount)}</td>
                    <td className="text-right actions-cell">
                      <button onClick={() => handleEdit(tx)} className="icon-btn edit"><Edit2 size={16}/></button>
                      <button onClick={() => handleDelete(tx.id)} className="icon-btn delete"><Trash2 size={16}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pagination">
              <span className="text-muted">Showing page {page} of {totalPages} ({totalRecords} total)</span>
              <div className="pagination-controls">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary"><ChevronLeft size={16}/></button>
                <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary"><ChevronRight size={16}/></button>
              </div>
            </div>
          </>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{isEditing ? 'Edit Transaction' : 'New Transaction'}</h2>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Amount</label>
                <input type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required min="0.01" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} required>
                    <option value="EXPENSE">Expense</option>
                    <option value="INCOME">Income</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} required>
                    <option value="" disabled>Select Category</option>
                    {categories.filter(c => c.type === formData.type).map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Date & Time</label>
                <input type="datetime-local" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Description (Optional)</label>
                <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} maxLength={255} />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{isEditing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
