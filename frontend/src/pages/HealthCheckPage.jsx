import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { apiGet } from '../api';

export default function HealthCheckPage() {
  const [output, setOutput] = useState('');

  useEffect(() => {
    document.title = 'Backend Health Check — CheckYoSpecs';
  }, []);

  const checkBackend = async () => {
    try {
      const json = await apiGet('/health');
      setOutput(JSON.stringify(json, null, 2));
    } catch (err) {
      setOutput(
        JSON.stringify(
          { status: 'error', message: err.message || 'Could not reach backend' },
          null,
          2
        )
      );
    }
  };

  return (
    <main className="page-shell">
      <Header />
      <section className="filter-card">
        <h2 className="section-title">Backend Health Test (CCS1HTML)</h2>
        <button type="button" className="btn btn-rose" onClick={checkBackend}>
          Test Back-End
        </button>
        {output ? <pre className="health-output">{output}</pre> : null}
      </section>
    </main>
  );
}
