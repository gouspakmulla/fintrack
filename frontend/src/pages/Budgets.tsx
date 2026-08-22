import { useState, useEffect } from 'react';
import { apiClient, APIError } from '../api/client';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function Budgets() {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const [formData, setFormData] = useState({ amount: '', month: currentMonth, year: currentYear, categoryId: '' });

  useEffect(() => {
    fetchCategories();
    fetchBudgets();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await apiClient.get<any>('/categories');
      // Only expenses usually have budgets, but let's let the user pick
      setCategories(res.categories.filter((c: any) => c.type === 'EXPENSE'));
    } catch (err) {}
  };

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<any>('/budgets');
      setBudgets(res.budgets);
    } catch (err) {
      setError('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const payload = {
      amount: formData.amount,
      month: Number(formData.month),
      year: Number(formData.year),
      categoryId: formData.categoryId === 'GLOBAL' ? undefined : formData.categoryId
    };

    try {
      if (isEditing) {
        await apiClient.patch(`/budgets/${currentId}`, payload);
      } else {
        await apiClient.post('/budgets', payload);
      }
      setIsModalOpen(false);
      fetchBudgets();
    } catch (err: any) {
      if (err instanceof APIError) {
        setError(err.data.message || 'Failed to save budget');
      } else {
        setError('Network error');
      }
    }
  };

  const handleEdit = (budget: any) => {
    setIsEditing(true);
    setCurrentId(budget.id);
    setFormData({
      amount: budget.amount,
      month: budget.month,
      year: budget.year,
      categoryId: budget.categoryId || 'GLOBAL'
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) return;
    try {
      await apiClient.delete(`/budgets/${id}`);
      fetchBudgets();
    } catch (err) {
      alert('Failed to delete budget');
    }
  };

  const openNewModal = () => {
    setIsEditing(false);
    setFormData({ amount: '', month: currentMonth, year: currentYear, categoryId: 'GLOBAL' });
    setIsModalOpen(true);
  };

  const formatMoney = (amount: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount));
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="page-container">
      <header className="page-header flex-between">
        <div>
          <h1>Budgets</h1>
          <p>Set global or category limits and track your spending.</p>
        </div>
        <button onClick={openNewModal} className="btn-primary flex-center gap-2">
          <Plus size={18} /> Add Budget
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : budgets.length === 0 ? (
          <p className="empty-state">No budgets found.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Target</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map(b => {
                const category = categories.find(c => c.id === b.categoryId);
                return (
                  <tr key={b.id}>
                    <td>{monthNames[b.month - 1]} {b.year}</td>
                    <td>{b.categoryId ? (category?.name || 'Unknown Category') : <span className="badge safe">Global</span>}</td>
                    <td className="text-right amount">{formatMoney(b.amount)}</td>
                    <td className="text-right actions-cell">
                      <button onClick={() => handleEdit(b)} className="icon-btn edit"><Edit2 size={16}/></button>
                      <button onClick={() => handleDelete(b.id)} className="icon-btn delete"><Trash2 size={16}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{isEditing ? 'Edit Budget' : 'New Budget'}</h2>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Amount Limit</label>
                <input type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required min="0.01" />
              </div>
              <div className="form-group">
                <label>Budget Target</label>
                <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} required>
                  <option value="GLOBAL">Global (All Expenses)</option>
                  <optgroup label="Specific Category">
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Month</label>
                  <select value={formData.month} onChange={e => setFormData({...formData, month: Number(e.target.value)})} required>
                    {monthNames.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Year</label>
                  <input type="number" value={formData.year} onChange={e => setFormData({...formData, year: Number(e.target.value)})} required min="2000" max="2100" />
                </div>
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
