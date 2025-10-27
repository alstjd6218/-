// 근검절약 포트폴리오 대시보드
// Single-file React component (default export) using Tailwind CSS.
// - Uses recharts for charts (available)
// - Uses framer-motion for subtle animations
// - All data in this file is mock/sample data derived from user's portfolio description.
// - This component is ready to paste into a React + Tailwind + recharts project.
// - No external API calls. Replace mockData with real data as needed.

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

// Mock portfolio snapshot (you can replace with dynamic values)
const portfolio = {
  name: '근검절약',
  lastUpdated: new Date().toLocaleString(),
  cash: 5000000, // KRW
  upcoming: [
    { label: 'NH 희망채움적금 만기', date: '2026-03-15', amount: 12000000 },
    { label: '청년내일저축 만기 + 정부지원', date: '2026-07-20', amount: 24900000 },
  ],
  holdings: [
    { ticker: 'SPLG', name: 'SPLG (S&P Core)', weight: 0.2, value: 12000000 },
    { ticker: 'SPMO', name: 'SPMO (Momentum)', weight: 0.1, value: 6000000 },
    { ticker: 'SCHG', name: 'SCHG (Growth)', weight: 0.15, value: 9000000 },
    { ticker: 'QQQM', name: 'QQQM (Nasdaq-100)', weight: 0.1, value: 6000000 },
    { ticker: 'DIVO', name: 'DIVO (Monthly Dividend)', weight: 0.1, value: 6000000 },
    { ticker: 'QDVO', name: 'QDVO', weight: 0.08, value: 4800000 },
    { ticker: 'IDVO', name: 'IDVO', weight: 0.07, value: 4200000 },
    { ticker: 'SGOL', name: 'SGOL (Gold)', weight: 0.1, value: 6000000 },
    { ticker: 'GDE', name: 'GDE (Gold + Energy)', weight: 0.05, value: 3000000 },
  ],
};

const COLORS = ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

// Sample performance data for charts
const monthlyGrowth = Array.from({ length: 24 }).map((_, i) => {
  const base = 8000000 + i * 300000 + (Math.sin(i / 3) * 200000);
  return { month: `M-${24 - i}`, value: Math.round(base / 100000) * 100000 };
});

const monthlyCashflow = Array.from({ length: 12 }).map((_, i) => {
  return { month: `2025-${String(i + 1).padStart(2, '0')}`, dividends: Math.round(250000 + Math.sin(i) * 20000) };
});

export default function KeunGeomJeolYakDashboard() {
  const [showQQQM, setShowQQQM] = useState(true);
  const [portfolioState, setPortfolioState] = useState(portfolio);

  const totalValue = useMemo(() => {
    const holdingsSum = portfolioState.holdings.reduce((s, h) => s + h.value, 0);
    return holdingsSum + portfolioState.cash;
  }, [portfolioState]);

  const pieData = portfolioState.holdings.map(h => ({ name: h.ticker, value: h.value }));

  function downloadCSV() {
    const rows = [
      ['Ticker', 'Name', 'Value(KRW)', 'Weight'] ,
      ...portfolioState.holdings.map(h => [h.ticker, h.name, h.value, h.weight])
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '근검절약_portfolio.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function quickRebalance() {
    // simple rebalance example: ensure SPLG at least 15%
    const total = portfolioState.holdings.reduce((s, h) => s + h.value, 0);
    const newHoldings = portfolioState.holdings.map(h => {
      if (h.ticker === 'SPLG') return { ...h, value: Math.round(total * 0.2) };
      return h;
    });
    setPortfolioState(prev => ({ ...prev, holdings: newHoldings }));
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">근검절약</h1>
            <p className="text-sm text-slate-500">나의 포트폴리오 대시보드 — 마지막 업데이트: {portfolioState ? portfolioState.lastUpdated : ''}</p>
          </div>
          <div className="flex gap-3 items-center">
            <button
              className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700"
              onClick={() => setShowQQQM(s => !s)}
            >
              {showQQQM ? 'QQQM 보이기' : 'QQQM 숨기기'}
            </button>
            <button className="px-3 py-2 border rounded-md text-sm" onClick={downloadCSV}>CSV 내보내기</button>
            <button className="px-3 py-2 border rounded-md text-sm" onClick={quickRebalance}>원클릭 리밸런스</button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Summary & Upcoming */}
          <section className="lg:col-span-1 bg-white p-4 rounded-2xl shadow-sm">
            <h2 className="text-lg font-semibold mb-2">요약</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-slate-600">
                <span>총 자산 (대략)</span>
                <span className="font-medium">{totalValue.toLocaleString()} 원</span>
              </div>
              <div className="flex justify-between text-sm text-slate-600">
                <span>현금 보유</span>
                <span className="font-medium">{portfolioState.cash.toLocaleString()} 원</span>
              </div>
              <div className="flex justify-between text-sm text-slate-600">
                <span>예상 월배당 (추정)</span>
                <span className="font-medium">약 {Math.round(monthlyCashflow.reduce((s, m) => s + m.dividends, 0) / 12).toLocaleString()} 원</span>
              </div>
              <div className="pt-3">
                <h3 className="text-sm font-medium text-slate-700">만기 예정</h3>
                <ul className="mt-2 space-y-2 text-sm">
                  {portfolioState.upcoming.map((u, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>{u.label}</span>
                      <span className="font-medium">{u.amount.toLocaleString()} 원</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Middle: Charts */}
          <section className="lg:col-span-2 bg-white p-4 rounded-2xl shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="h-56">
                <h3 className="text-sm font-medium mb-2">포트폴리오 성장(월별)</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyGrowth}>
                    <XAxis dataKey="month" hide />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#4F46E5" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="h-56">
                <h3 className="text-sm font-medium mb-2">월 배당 흐름 (예상)</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyCashflow}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="dividends" fill="#06B6D4" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-medium mb-3">보유 비중 (원화 기준)</h3>
              <div className="flex gap-4 items-center">
                <div style={{ width: 260, height: 260 }}>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={40} outerRadius={80}>
                        {pieData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex-1">
                  <ul className="space-y-2 text-sm">
                    {portfolioState.holdings.map((h, idx) => (
                      <li key={h.ticker} className="flex justify-between items-center">
                        <div>
                          <div className="text-sm font-medium">{h.ticker} <span className="text-xs text-slate-400">{h.name}</span></div>
                          <div className="text-xs text-slate-500">{(h.value / totalValue * 100).toFixed(1)}% · {h.value.toLocaleString()} 원</div>
                        </div>
                        <div className="text-sm font-medium">{(h.value / totalValue * 100).toFixed(1)}%</div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Bottom: Actions & Notes */}
          <section className="lg:col-span-3 bg-white p-4 rounded-2xl shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">빠른 액션</h3>
                <div className="flex gap-3 flex-wrap">
                  <button onClick={() => alert('분할 매수: 다음 3개월 동안 균등 구매로 진입합니다.')}
                    className="px-4 py-2 bg-emerald-500 text-white rounded-md">분할매수(3개월)</button>
                  <button onClick={() => alert('현금 일부를 CMA로 이동합니다.')}
                    className="px-4 py-2 bg-sky-500 text-white rounded-md">현금 → CMA</button>
                  <button onClick={() => alert('리밸런스 알림을 설정했습니다.')}
                    className="px-4 py-2 bg-amber-500 text-white rounded-md">리밸런스 알림</button>
                </div>

                <div className="mt-4 text-sm text-slate-600">
                  <h4 className="font-medium">빠른 메모</h4>
                  <p className="mt-2">• 다음 리밸런스: 2026-03-01 · 권장: SPLG 비중 확인 · QQQM 신중 편입</p>
                  <p className="mt-1">• 비상금 목표: 3개월 생활비 (현금 보유 우선)</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">메모·체크리스트</h3>
                <ul className="space-y-2 text-sm">
                  <li>☑ 청년내일저축 만기 확인 (2026-07)</li>
                  <li>☐ NH 희망채움 만기 자금 분할매수 계획</li>
                  <li>☐ 세후 배당 현금흐름 모니터링</li>
                  <li>☐ 분기별 포트폴리오 리뷰 (환율·금리 체크)</li>
                </ul>

                <div className="mt-4">
                  <h4 className="text-sm font-medium">페이지 설정</h4>
                  <p className="text-xs text-slate-500 mt-2">이 페이지는 ‘근검절약’ 개인 대시보드입니다. 데이터를 실제 계좌로 연결하려면 API 연동이 필요합니다.</p>
                </div>
              </div>
            </div>
          </section>

        </main>

        <footer className="mt-8 text-center text-xs text-slate-400">Generated for '근검절약' — Keep investing, stay frugal.</footer>
      </div>
    </div>
  );
}
