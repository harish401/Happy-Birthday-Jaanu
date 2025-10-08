// src/components/BatchAssessmentReport.jsx
import React, { useEffect, useState } from 'react';
import { getBatchReport } from '@/lib/assestmentService';

export default function BatchAssessmentReport({ batchId }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getBatchReport(batchId);
        if (!mounted) return;
        setData(res);
        setErr('');
      } catch (e) {
        setErr(e?.response?.data?.message || 'Failed to load batch report');
      }
    })();
    return () => { mounted = false; };
  }, [batchId]);

  if (err) return <div style={{ color: 'red' }}>{err}</div>;
  if (!data) return <div>Loading...</div>;

  return (
    <div>
      <h3>Batch Report</h3>
      <p>Counts — Pre: {data.counts.pre}, Post: {data.counts.post}</p>
      <ul>
        {data.sections.map((s) => (
          <li key={s.sectionKey}>
            <strong>{s.sectionKey}</strong>: Pre Avg {s.preAvg}% → Post Avg {s.postAvg}% (Δ {s.improvement}%)
          </li>
        ))}
      </ul>
    </div>
  );
}