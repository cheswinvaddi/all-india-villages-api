import React, { useState, useEffect } from 'react';
import './index.css';

const API_URL = 'http://localhost:3000';

function App() {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [villages, setVillages] = useState([]);
  
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });

  // Fetch States on load
  useEffect(() => {
    fetchStates();
  }, []);

  // Fetch Districts when State changes
  useEffect(() => {
    if (selectedState) {
      fetchDistricts(selectedState);
    } else {
      setDistricts([]);
      setSelectedDistrict('');
    }
  }, [selectedState]);

  // Fetch Villages when District or Page changes
  useEffect(() => {
    if (selectedDistrict && !searchQuery) {
      fetchVillages(selectedDistrict, meta.page);
    }
  }, [selectedDistrict, meta.page]);

  const fetchStates = async () => {
    try {
      const res = await fetch(`${API_URL}/states`);
      if (!res.ok) throw new Error('Failed to fetch states');
      const data = await res.json();
      setStates(data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to API. Is the backend running?');
    }
  };

  const fetchDistricts = async (stateCode) => {
    try {
      const res = await fetch(`${API_URL}/states/${stateCode}/districts`);
      if (!res.ok) throw new Error('Failed to fetch districts');
      const data = await res.json();
      setDistricts(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load districts.');
    }
  };

  const fetchVillages = async (districtCode, page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/villages?districtCode=${districtCode}&page=${page}&limit=12`);
      if (!res.ok) throw new Error('Failed to fetch villages');
      const json = await res.json();
      setVillages(json.data || []);
      setMeta(json.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      console.error(err);
      setError('Failed to load villages.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      if (selectedDistrict) fetchVillages(selectedDistrict, 1);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) throw new Error('Failed to search villages');
      const data = await res.json();
      setVillages(data);
      setMeta({ page: 1, totalPages: 1, total: data.length });
    } catch (err) {
      console.error(err);
      setError('Search failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>All India Villages Explorer</h1>
        <p>A fast, modern portal to explore village demographics.</p>
      </header>

      <div className="controls-card">
        <div className="input-group">
          <label>Select State</label>
          <select 
            className="input-control" 
            value={selectedState} 
            onChange={e => {
              setSelectedState(e.target.value);
              setMeta({ ...meta, page: 1 });
            }}
          >
            <option value="">-- Choose State --</option>
            {states.map(s => (
              <option key={s.code} value={s.code}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="input-group">
          <label>Select District</label>
          <select 
            className="input-control" 
            value={selectedDistrict} 
            onChange={e => {
              setSelectedDistrict(e.target.value);
              setSearchQuery('');
              setMeta({ ...meta, page: 1 });
            }}
            disabled={!selectedState}
          >
            <option value="">-- Choose District --</option>
            {districts.map(d => (
              <option key={d.code} value={d.code}>{d.name}</option>
            ))}
          </select>
        </div>

        <form className="input-group" onSubmit={handleSearch} style={{ flexDirection: 'row', alignItems: 'flex-end', gridColumn: '1 / -1' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label>Search Village by Name</label>
            <input 
              type="text" 
              className="input-control" 
              placeholder="e.g. Kalyan..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn" disabled={!searchQuery.trim()}>Search</button>
        </form>
      </div>

      <main className="results-section">
        <div className="results-header">
          <h2>Villages</h2>
          {meta.total > 0 && <span className="badge">{meta.total} results found</span>}
        </div>

        {error && <div className="error">{error}</div>}
        
        {loading && <div className="loading">Loading villages...</div>}

        {!loading && !error && villages.length === 0 && (
          <div className="empty">
            {selectedDistrict ? 'No villages found.' : 'Select a state and district to view villages.'}
          </div>
        )}

        {!loading && !error && villages.length > 0 && (
          <>
            <div className="village-grid">
              {villages.map(v => (
                <div key={v.code || v.id} className="village-card">
                  <div className="village-name">{v.name}</div>
                  <div className="village-meta">
                    <span>Code: {v.code}</span>
                    {v.district && <span>District: {v.district.name}</span>}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {!searchQuery && meta.totalPages > 1 && (
              <div className="pagination">
                <button 
                  className="btn" 
                  disabled={meta.page <= 1} 
                  onClick={() => setMeta(m => ({ ...m, page: m.page - 1 }))}
                >
                  Previous
                </button>
                <span>Page {meta.page} of {meta.totalPages}</span>
                <button 
                  className="btn" 
                  disabled={meta.page >= meta.totalPages} 
                  onClick={() => setMeta(m => ({ ...m, page: m.page + 1 }))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
