import { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { TrendingUp, TrendingDown, Wallet, Activity } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await apiClient.get<any>('/dashboard/summary');
      setData(res);
    } catch (err: any) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-screen">Loading dashboard...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!data) return null;

  const formatMoney = (amount: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount));
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Your financial summary at a glance.</p>
      </header>

      <div className="summary-grid">
        <div className="summary-card">
          <div className="card-icon income"><TrendingUp size={24} /></div>
          <div className="card-info">
            <h3>Total Income</h3>
            <p className="amount positive">{formatMoney(data.totalIncome)}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="card-icon expense"><TrendingDown size={24} /></div>
          <div className="card-info">
            <h3>Total Expenses</h3>
            <p className="amount negative">{formatMoney(data.totalExpenses)}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="card-icon balance"><Wallet size={24} /></div>
          <div className="card-info">
            <h3>Net Balance</h3>
            <p className="amount">{formatMoney(data.currentBalance)}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="card-icon activity"><Activity size={24} /></div>
          <div className="card-info">
            <h3>Transactions</h3>
            <p className="amount">{data.transactionCount}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-transactions card">
          <h2>Recent Transactions</h2>
          {data.recentTransactions.length === 0 ? (
            <p className="empty-state">No transactions found.</p>
          ) : (
            <div className="transaction-list">
              {data.recentTransactions.map((tx: any) => (
                <div key={tx.id} className="transaction-item">
                  <div className="tx-details">
                    <span className="tx-desc">{tx.description}</span>
                    <span className="tx-meta">{format(new Date(tx.date), 'MMM dd, yyyy')} • {tx.categoryName}</span>
                  </div>
                  <div className={`tx-amount ${tx.type === 'INCOME' ? 'positive' : 'negative'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}{formatMoney(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="budget-overview card">
          <h2>Budget Overview</h2>
          {data.budgetSummary.length === 0 ? (
            <p className="empty-state">No active budgets for this month.</p>
          ) : (
            <div className="budget-list">
              {data.budgetSummary.map((budget: any) => (
                <div key={budget.id} className="budget-item">
                  <div className="budget-header">
                    <span className="budget-name">{budget.categoryName}</span>
                    <span className="budget-amounts">{formatMoney(budget.spent)} / {formatMoney(budget.amount)}</span>
                  </div>
                  <div className="progress-bar-container">
                    <div 
                      className={`progress-bar ${Number(budget.utilizationPercentage) > 90 ? 'danger' : 'safe'}`}
                      style={{ width: `${Math.min(100, Number(budget.utilizationPercentage))}%` }}
                    ></div>
                  </div>
                  <div className="budget-footer">
                    <span>{budget.utilizationPercentage}% used</span>
                    <span>{formatMoney(budget.remaining)} left</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
