import { useState, useEffect } from 'react'
import './App.css'

const ACCESS_KEY = import.meta.env.VITE_APP_ACCESS_KEY;

function App() {
  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(false);
  const [banList, setBanList] = useState([]);
  const [history, setHistory] = useState([]);
  
  const BASE_URL = 'https://api.harvardartmuseums.org/object';

  const fetchRandomArtwork = async () => {
    setLoading(true);
    
    try {
      const randomPage = Math.floor(Math.random() * 100) + 1;
      const response = await fetch(`${BASE_URL}?apikey=${ACCESS_KEY}&size=100&page=${randomPage}&hasimage=1`);
      const data = await response.json();
      
      if (data.records && data.records.length > 0) {
        // Filter for records that have actual images AND are not in ban list
        let filteredRecords = data.records.filter(record => {
          const artist = record.people?.[0]?.name || 'Unknown Artist';
          const culture = record.culture || 'Unknown Culture';
          const century = record.century || 'Unknown Period';
          const hasImage = record.primaryimageurl && record.primaryimageurl.trim() !== '';
          
          return hasImage && 
                 !banList.includes(artist) && 
                 !banList.includes(culture) && 
                 !banList.includes(century);
        });
        
        if (filteredRecords.length === 0) {
          fetchRandomArtwork();
          return;
        }
        
        const randomIndex = Math.floor(Math.random() * filteredRecords.length);
        const selectedArtwork = filteredRecords[randomIndex];
        
        setArtwork(selectedArtwork);
        setHistory(prev => [selectedArtwork, ...prev]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addToBanList = (item) => {
    if (!banList.includes(item)) {
      setBanList(prev => [...prev, item]);
    }
  };

  const removeFromBanList = (item) => {
    setBanList(prev => prev.filter(banned => banned !== item));
  };

  useEffect(() => {
    fetchRandomArtwork();
  }, []);

  const artist = artwork?.people?.[0]?.name || 'Unknown Artist';
  const culture = artwork?.culture || 'Unknown Culture';
  const century = artwork?.century || 'Unknown Period';
  const imageUrl = artwork?.primaryimageurl;

  return (
    <div className='container'>
      <h1>🎨 Art Discovery</h1>
      <p>Discover amazing artworks from Harvard Art Museums</p>
      
      <div className="content">
        {/* Ban List */}
        <div className="sidebar">
          <h3>🚫 Ban List</h3>
          {banList.length === 0 ? (
            <p className="empty">Click attributes to filter</p>
          ) : (
            banList.map((item, index) => (
              <div key={index} className="ban-item">
                <span>{item}</span>
                <button onClick={() => removeFromBanList(item)}>✕</button>
              </div>
            ))
          )}
        </div>

        {/* Artwork */}
        <div className="main">
          <div className="card">
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : (artwork && imageUrl) ? (
              <img src={imageUrl} alt={artwork.title} />
            ) : null}

            {artwork && (
              <div className="info">
                <h2>{artwork.title || 'Untitled'}</h2>
                
                <div>
                  <strong>Artist:</strong>{' '}
                  <button 
                    onClick={() => addToBanList(artist)}
                    disabled={banList.includes(artist)}
                  >
                    {artist}
                  </button>
                </div>
                
                <div>
                  <strong>Culture:</strong>{' '}
                  <button 
                    onClick={() => addToBanList(culture)}
                    disabled={banList.includes(culture)}
                  >
                    {culture}
                  </button>
                </div>
                
                <div>
                  <strong>Period:</strong>{' '}
                  <button 
                    onClick={() => addToBanList(century)}
                    disabled={banList.includes(century)}
                  >
                    {century}
                  </button>
                </div>

                <button onClick={fetchRandomArtwork} disabled={loading} className="discover">
                  {loading ? 'Loading...' : '🎲 Discover New Art'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* History */}
        <div className="sidebar">
          <h3>📜 History</h3>
          {history.length === 0 ? (
            <p className="empty">No history yet</p>
          ) : (
            history.slice(0, 10).map((item, index) => (
              <div key={index} className="history-item">
                {item.primaryimageurl && (
                  <img src={item.primaryimageurl} alt={item.title} />
                )}
                <div>
                  <p><strong>{item.title || 'Untitled'}</strong></p>
                  <p>{item.people?.[0]?.name || 'Unknown'}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App
