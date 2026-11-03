import React, { useState } from 'react';
import './App.css';

function App() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('search');
  const [error, setError] = useState('');

  const handleResearch = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic.");
      return;
    }
    
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/api/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topic }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch research data');
      }

      const data = await response.json();
      setResult(data);
      setActiveTab('report');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>🤖 Multi AI Research Assistant</h1>
        <p>Search Agent ➜ Reader Agent ➜ Writer Agent ➜ Critic Agent</p>
      </header>

      <div className="search-section">
        <input 
          type="text" 
          placeholder="Example: Latest Iran USA News" 
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <button onClick={handleResearch} disabled={loading}>
          {loading ? "Running AI Agents..." : "Start Research"}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      
      {loading && <div className="loader">Researching... This may take a minute.</div>}

      {result && (
        <div className="results-container">
          <div className="tab-buttons">
            <button className={activeTab === 'search' ? 'active' : ''} onClick={() => setActiveTab('search')}>🔍 Search</button>
            <button className={activeTab === 'reader' ? 'active' : ''} onClick={() => setActiveTab('reader')}>📖 Reader</button>
            <button className={activeTab === 'report' ? 'active' : ''} onClick={() => setActiveTab('report')}>📝 Report</button>
            <button className={activeTab === 'critic' ? 'active' : ''} onClick={() => setActiveTab('critic')}>⭐ Critic</button>
          </div>

          <div className="tab-content">
            {activeTab === 'search' && (
              <div>
                <h2>Search Results</h2>
                <pre>{result.search_results}</pre>
              </div>
            )}
            {activeTab === 'reader' && (
              <div>
                <h2>Scraped Content</h2>
                <pre>{result.scraped_content}</pre>
              </div>
            )}
            {activeTab === 'report' && (
              <div>
                <h2>Final Report</h2>
                <div dangerouslySetInnerHTML={{ __html: result.report.replace(/\n/g, '<br/>') }} />
              </div>
            )}
            {activeTab === 'critic' && (
              <div>
                <h2>Critic Feedback</h2>
                <div dangerouslySetInnerHTML={{ __html: result.feedback.replace(/\n/g, '<br/>') }} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
