import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Bar,
  BarChart,
  Legend
} from 'recharts';
import axios from 'axios';
import Screener from './Screener';

interface ChartData {
  timestamp: number;
  displayTime: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const App: React.FC = () => {
  const [ohlcData, setOHLCData] = useState<ChartData[]>([]);
  const [instrument, setInstrument] = useState('NIFTY');
  const [interval, setInterval] = useState(1);
  const chartRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'chart' | 'screener'>('chart');

  const fetchOHLC = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("http://localhost:8000/api/ohlc", {
        params: { 
          instrument,           // ✅ FIX 1: instrument (not underlying)
          interval,             // ✅ FIX 2: interval (not interval_min)
          limit: 500 
        }
      });
      
      // ✅ FIX 3: data.map() - backend returns array directly
      const fetchedData: ChartData[] = data.map((d: any) => ({
        timestamp: d.timestamp,
        displayTime: new Date(d.timestamp).toLocaleTimeString('en-IN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        open: Number(d.open || 0),
        high: Number(d.high || 0),
        low: Number(d.low || 0),
        close: Number(d.close || 0),
        volume: Number(d.volume || 0)
      }));

      setOHLCData(fetchedData);
    } catch (error) {
      console.error('API Error:', error);
    } finally {
      setLoading(false);
    }
  }, [instrument, interval]);

  useEffect(() => {
    fetchOHLC();
  }, [fetchOHLC]);

  const handleScroll = useCallback(() => {
    if (!chartRef.current || loading) return;
    
    const { scrollLeft, scrollWidth, clientWidth } = chartRef.current;
    
    if (scrollLeft < 10 && ohlcData.length > 0) {
      console.log('Scroll left - load more');
    } else if (scrollLeft + clientWidth >= scrollWidth - 10 && ohlcData.length > 0) {
      console.log('Scroll right - load more');
    }
  }, [ohlcData, loading]);

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto', fontFamily: 'system-ui' }}>
      <h1 style={{ color: '#333', marginBottom: '10px' }}>📈 Stock Visualizer</h1>
      
      <div style={{ 
        display: 'flex', 
        gap: '15px', 
        marginBottom: '25px', 
        flexWrap: 'wrap', 
        alignItems: 'center',
        background: '#f8f9fa',
        padding: '15px',
        borderRadius: '8px',
        border: '1px solid #e0e0e0'
      }}>
        <select 
          value={instrument} 
          onChange={e => setInstrument(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ddd' }}
        >
          <option>NIFTY</option>
          <option>BANKNIFTY</option>
          <option>FINNIFTY</option>
        </select>
        
        <input
          type="number"
          value={interval}
          onChange={e => setInterval(Math.max(1, Number(e.target.value)))}
          min={1}
          max={60}
          style={{ width: '120px', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
        
        <button 
          onClick={() => setView('chart')} 
          style={{ 
            padding: '8px 16px', 
            background: view === 'chart' ? '#007bff' : '#e9ecef',
            color: view === 'chart' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          📈 Chart
        </button>
        
        <button 
          onClick={() => setView('screener')} 
          style={{ 
            padding: '8px 16px', 
            background: view === 'screener' ? '#007bff' : '#e9ecef',
            color: view === 'screener' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          📊 Screener
        </button>
        
        <button 
          onClick={fetchOHLC} 
          disabled={loading}
          style={{ 
            padding: '8px 16px', 
            borderRadius: '4px', 
            border: '1px solid #ddd',
            background: loading ? '#f3f4f6' : 'white',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? '⏳ Loading...' : '🔄 Refresh'}
        </button>
        
        <div style={{ marginLeft: 'auto', fontSize: '14px', color: '#666' }}>
          {ohlcData.length} candles
        </div>
      </div>

      {view === 'chart' && (
        <div style={{ height: '600px', border: '1px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' }}>
          {ohlcData.length === 0 && !loading ? (
            <div style={{ 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              height: '100%', color: '#6b7280', flexDirection: 'column'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '10px' }}>📊</div>
              <div>Select instrument & interval</div>
            </div>
          ) : (
            <div ref={chartRef} onScroll={handleScroll} style={{ height: '100%', overflowX: 'auto' }}>
              <div style={{ height: '450px', padding: '20px 0', background: '#fafbfc' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={ohlcData} margin={{ top: 20, right: 30, left: 80, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="displayTime" 
                      angle={-45} 
                      height={70} 
                      tick={{ fontSize: 11, fill: '#64748b' }}
                    />
                    <YAxis 
                      domain={['auto', 'auto']}
                      tickFormatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                      width={80}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                    />
                    <Tooltip 
                      contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                      labelStyle={{ fontWeight: 'bold' }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                    
                    <Area 
                      type="monotone" 
                      dataKey="close" 
                      fill="#e0f2fe" 
                      fillOpacity={0.3}
                      stroke="none" 
                    />
                    
                    <Line 
                      type="monotone" 
                      dataKey="close" 
                      stroke="#2563eb" 
                      name="Close" 
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="open" 
                      stroke="#059669" 
                      name="Open" 
                      strokeDasharray="5 5"
                      strokeWidth={2}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              
              <div style={{ height: '150px', borderTop: '1px solid #e2e8f0', background: 'white' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ohlcData} margin={{ top: 10, right: 30, left: 60, bottom: 10 }}>
                    <XAxis dataKey="displayTime" angle={-45} height={50} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="volume" fill="#ef4444" name="Volume" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'screener' && <Screener />}
      
      <div style={{ 
        marginTop: '20px', 
        padding: '10px', 
        background: '#f0f9ff', 
        borderRadius: '6px', 
        fontSize: '13px', 
        color: '#0369a1',
        textAlign: 'center'
      }}>
        {/* ✅ <code>http://localhost:8000/api/ohlc?instrument={instrument}&interval={interval}&limit=500</code> */}
      </div>
    </div>
  );
};

export default App;