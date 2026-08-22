import { useState, useEffect } from 'react';
import { apiClient, APIError } from '../api/client';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await apiClient.get<any>('/categories');
      setCategories(res.categories);
    } catch (err) {
      setError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isEditing) {
        await apiClient.patch(`/categories/${currentId}`, { name, type });
      } else {
        await apiClient.post('/categories', { name, type });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      if (err instanceof APIError) {
        setError(err.data.message || 'Failed to save category');
      } else {
        setError('Network error');
      }
    }
  };

  const handleEdit = (category: any) => {
    setIsEditing(true);
    setCurrentId(category.id);
    setName(category.name);
    setType(category.type);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await apiClient.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err: any) {
      if (err instanceof APIError && err.status === 409) {
        alert('Cannot delete category: It is currently used by existing transactions or budgets.');
      } else {
        alert('Failed to delete category');
      }
    }
  };

  const openNewModal = () => {
    setIsEditing(false);
    setName('');
    setType('EXPENSE');
    setIsModalOpen(true);
  };

  if (loading) return <div className="loading-screen">Loading categories...</div>;

  return (
    <div className="page-container">
      <header className="page-header flex-between">
        <div>
          <h1>Categories</h1>
          <p>Manage your income and expense categories.</p>
        </div>
        <button onClick={openNewModal} className="btn-primary flex-center gap-2">
          <Plus size={18} /> Add Category
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        {categories.length === 0 ? (
          <p className="empty-state">No categories found. Create one to get started!</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id}>
                  <td>{cat.name}</td>
                  <td>
                    <span className={`badge ${cat.type.toLowerCase()}`}>{cat.type}</span>
                  </td>
                  <td className="text-right actions-cell">
                    <button onClick={() => handleEdit(cat)} className="icon-btn edit" title="Edit"><Edit2 size={16}/></button>
                    <button onClick={() => handleDelete(cat.id)} className="icon-btn delete" title="Delete"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{isEditing ? 'Edit Category' : 'New Category'}</h2>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Category Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={type} onChange={e => setType(e.target.value)} required>
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>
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
