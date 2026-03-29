import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { ScreenerItem } from './types';

const Screener: React.FC = () => {
  const [data, setData] = useState<ScreenerItem[]>([]);
  const [filters, setFilters] = useState({
    start_ts: (Date.now() - 30 * 24 * 60 * 60 * 1000).toString(),
    end_ts: Date.now().toString(),
    change_gt: '0',
    end_price_gt: '0',
    total_vol_gt: '0'
  });
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        start_ts: parseInt(filters.start_ts),
        end_ts: parseInt(filters.end_ts),
        change_gt: parseFloat(filters.change_gt),
        end_price_gt: parseFloat(filters.end_price_gt),
        total_vol_gt: parseInt(filters.total_vol_gt)
      };
      
      const response = await axios.get("http://localhost:8000/api/screener/", { params });
      setData(response.data);
    } catch (error) {
      console.error('Screener error:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div style={{ background: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
      <h2 style={{ marginBottom: '20px' }}>📊 Data Screener</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '25px' }}>
        <input
          placeholder="Start Timestamp (ms)"
          value={filters.start_ts}
          onChange={e => setFilters({ ...filters, start_ts: e.target.value })}
          style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
        <input
          placeholder="End Timestamp (ms)"
          value={filters.end_ts}
          onChange={e => setFilters({ ...filters, end_ts: e.target.value })}
          style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
        <input
          placeholder="Change % >"
          value={filters.change_gt}
          onChange={e => setFilters({ ...filters, change_gt: e.target.value })}
          style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
        <input
          placeholder="End Price >"
          value={filters.end_price_gt}
          onChange={e => setFilters({ ...filters, end_price_gt: e.target.value })}
          style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
        <input
          placeholder="Total Volume >"
          value={filters.total_vol_gt}
          onChange={e => setFilters({ ...filters, total_vol_gt: e.target.value })}
          style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
        <button 
          onClick={fetchData} 
          disabled={loading}
          style={{
            padding: '12px 24px',
            background: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? '🔍 Searching...' : '🔍 Apply Filters'}
        </button>
      </div>
      
      <div style={{ overflowX: 'auto' }}>
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse', 
          minWidth: '800px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Underlying', 'Start ₹', 'End ₹', 'Change %', 'High ₹', 'Low ₹', 'Total Vol'].map((header, i) => (
                <th 
                  key={i}
                  style={{ 
                    padding: '15px 12px', 
                    textAlign: 'left', 
                    borderBottom: '2px solid #e2e8f0',
                    fontWeight: '600',
                    color: '#374151'
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ 
                  padding: '40px', 
                  textAlign: 'center', 
                  color: '#6b7280',
                  fontStyle: 'italic'
                }}>
                  {loading ? 'Searching...' : 'No results matching filters'}
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr key={i} style={{ backgroundColor: i % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                  <td style={{ padding: '15px 12px', fontWeight: '500' }}>{row.underlying}</td>
                  <td style={{ padding: '15px 12px' }}>₹{row.start_price?.toLocaleString()}</td>
                  <td style={{ padding: '15px 12px', fontWeight: '600' }}>₹{row.end_price?.toLocaleString()}</td>
                  <td style={{ 
                    padding: '15px 12px',
                    color: row.change_pct! > 0 ? '#059669' : '#dc2626',
                    fontWeight: 'bold'
                  }}>
                    {row.change_pct?.toFixed(2)}%
                  </td>
                  <td style={{ padding: '15px 12px' }}>₹{row.highest_price?.toLocaleString()}</td>
                  <td style={{ padding: '15px 12px' }}>₹{row.lowest_price?.toLocaleString()}</td>
                  <td style={{ padding: '15px 12px' }}>{row.total_volume?.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Screener;