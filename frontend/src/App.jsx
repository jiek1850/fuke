import { useState, useEffect } from 'react';
import './index.css';
import './App.css';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [sources, setSources] = useState([]);
  const [currentSource, setCurrentSource] = useState('github');
  const [hotData, setHotData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('hot');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    fetchSources();
  }, []);

  useEffect(() => {
    if (currentSource) {
      fetchHotData(currentSource);
    }
  }, [currentSource]);

  useEffect(() => {
    if (isDark) {
      document.body.style.setProperty('--paper-bg', '#3e2723');
      document.body.style.setProperty('--paper-dark', '#4e342e');
      document.body.style.setProperty('--paper-light', '#5d4037');
      document.body.style.setProperty('--text-dark', '#faf3e6');
      document.body.style.setProperty('--text-medium', '#e8d5b0');
      document.body.style.setProperty('--text-light', '#d4b896');
      document.body.style.setProperty('--border-color', '#8d6e63');
      document.body.style.setProperty('--accent', '#ff8a65');
      document.body.style.setProperty('--accent-light', '#ffab91');
      document.body.style.setProperty('--shadow', 'rgba(0, 0, 0, 0.5)');
    } else {
      document.body.style.setProperty('--paper-bg', '#f5e6c8');
      document.body.style.setProperty('--paper-dark', '#e8d5b0');
      document.body.style.setProperty('--paper-light', '#faf3e6');
      document.body.style.setProperty('--text-dark', '#3e2723');
      document.body.style.setProperty('--text-medium', '#5d4037');
      document.body.style.setProperty('--text-light', '#8d6e63');
      document.body.style.setProperty('--border-color', '#d4b896');
      document.body.style.setProperty('--accent', '#bf360c');
      document.body.style.setProperty('--accent-light', '#ff8a65');
      document.body.style.setProperty('--shadow', 'rgba(139, 105, 53, 0.3)');
    }
  }, [isDark]);

  const fetchSources = async () => {
    try {
      const res = await fetch(`${API_BASE}/sources`);
      const data = await res.json();
      if (data.success) {
        setSources(data.sources);
      }
    } catch (err) {
      console.error('获取数据源失败:', err);
    }
  };

  const fetchHotData = async (source) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/data/${source}`);
      const data = await res.json();
      if (data.success) {
        setHotData(data.data);
      } else {
        setError('数据加载失败');
      }
    } catch (err) {
      setError('无法连接后端服务，请确保后端已启动');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      const res = await fetch(`${API_BASE}/refresh/${currentSource}`);
      const data = await res.json();
      if (data.success) {
        fetchHotData(currentSource);
      }
    } catch (err) {
      console.error('刷新失败:', err);
    }
  };

  const formatTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleString('zh-CN');
  };

  return (
    <div>
      <header className="header">
        <div className="header-content">
          <div className="logo">热榜<span>聚合</span></div>
          <nav className="nav">
            <span className="nav-item active">开发</span>
            <span className="nav-item">科技</span>
            <span className="nav-item">财经</span>
            <span className="nav-item">娱乐</span>
          </nav>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              onClick={() => setIsDark(!isDark)}
              style={{
                padding: '8px 16px',
                border: '1px solid var(--border-color)',
                background: 'var(--paper-light)',
                color: 'var(--text-medium)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontFamily: 'Georgia, serif'
              }}
            >
              {isDark ? '☀️ 日间' : '🌙 夜间'}
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        <div className="main-content">
          <aside className="sidebar">
            <h3>热门榜单</h3>
            <ul className="source-list">
              {sources.map(source => (
                <li
                  key={source.id}
                  className={`source-item ${currentSource === source.id ? 'active' : ''}`}
                  onClick={() => setCurrentSource(source.id)}
                >
                  {source.name}
                </li>
              ))}
            </ul>
          </aside>

          <main className="content">
            <div className="content-header">
              <h2 className="content-title">
                {hotData?.source || '加载中...'}
                <span style={{ fontSize: '0.9rem', marginLeft: '10px', color: 'var(--text-light)' }}>
                  {hotData?.total || 0}个
                </span>
              </h2>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--paper-light)',
                    color: 'var(--text-medium)',
                    borderRadius: '4px',
                    fontFamily: 'Georgia, serif'
                  }}
                >
                  <option value="hot">热门</option>
                  <option value="new">最新</option>
                </select>
                <button
                  onClick={handleRefresh}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--paper-light)',
                    color: 'var(--text-medium)',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontFamily: 'Georgia, serif'
                  }}
                >
                  刷新
                </button>
              </div>
            </div>

            {hotData?.updatedAt && (
              <div className="update-time">
                最后更新: {formatTime(hotData.updatedAt)}
              </div>
            )}

            {loading && <div className="loading">正在加载热榜数据...</div>}

            {error && <div className="error">{error}</div>}

            {!loading && !error && hotData && (
              <ul className="hot-list">
                {hotData.items?.map((item) => (
                  <li key={item.rank} className="hot-item">
                    <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                      <span className="hot-rank">{item.rank}</span>
                      <div style={{ flex: 1 }}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="hot-title">
                          {item.title}
                        </a>
                        {item.description && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: '6px' }}>
                            {item.description}
                          </div>
                        )}
                        <div className="hot-meta">
                          {item.hot && `热度: ${item.hot}`}
                          {item.stars && ` ⭐ ${item.stars}`}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </main>
        </div>
      </div>

      <footer className="footer">
        <p>热榜聚合 &copy; 2026 - 牛皮纸风格热榜网站</p>
        <p style={{ marginTop: '10px', fontSize: '0.8rem' }}>
          数据来源: GitHub Trending, CSDN, 掘金, 开源中国
        </p>
      </footer>
    </div>
  );
}

export default App;
