'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import Modal from '@/components/Modal';

type Side = 'buy' | 'sell';
type Level = { price: number; size: number };
type Trade = { time: number; price: number; size: number; side: Side };

function fmt(n: number, d = 2) { return Number.isFinite(n) ? n.toFixed(d) : '-'; }
function ts(t: number) { return new Date(t).toLocaleTimeString(); }

/** Aggregated top-of-book map */
class Book {
  bids = new Map<number, number>(); // desc
  asks = new Map<number, number>(); // asc

  add(side: Side, price: number, size: number) {
    const m = side === 'buy' ? this.bids : this.asks;
    m.set(price, (m.get(price) || 0) + size);
  }
  remove(side: Side, price: number, size: number) {
    const m = side === 'buy' ? this.bids : this.asks;
    const next = Math.max(0, (m.get(price) || 0) - size);
    if (next <= 1e-9) m.delete(price); else m.set(price, next);
  }
  levels(side: Side, k = 8): Level[] {
    const arr = Array.from((side === 'buy' ? this.bids : this.asks).entries())
      .map(([price, size]) => ({ price, size }));
    arr.sort((a, b) => side === 'buy' ? b.price - a.price : a.price - b.price);
    return arr.slice(0, k);
  }
  bestBid() { return this.levels('buy', 1)[0] || null; }
  bestAsk() { return this.levels('sell', 1)[0] || null; }
}

function match(book: Book, side: Side, price: number, size: number): Trade[] {
  const trades: Trade[] = [];
  let remain = size;
  const now = Date.now();
  if (side === 'buy') {
    let ba = book.bestAsk();
    while (remain > 0 && ba && price >= ba.price) {
      const fill = Math.min(remain, ba.size);
      trades.push({ time: now, price: ba.price, size: fill, side: 'buy' });
      book.remove('sell', ba.price, fill);
      remain -= fill; ba = book.bestAsk();
    }
    if (remain > 0) book.add('buy', price, remain);
  } else {
    let bb = book.bestBid();
    while (remain > 0 && bb && price <= bb.price) {
      const fill = Math.min(remain, bb.size);
      trades.push({ time: now, price: bb.price, size: fill, side: 'sell' });
      book.remove('buy', bb.price, fill);
      remain -= fill; bb = book.bestBid();
    }
    if (remain > 0) book.add('sell', price, remain);
  }
  return trades;
}

export default function ExchangeSim() {
  const [running, setRunning] = useState(true);
  const [slow, setSlow] = useState(false);            // Slow=1s, Fast=200ms
  const [bookTick, setBookTick] = useState(0);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [chartPts, setChartPts] = useState<{time:string, price:number}[]>([]);
  const bookRef = useRef<Book>(new Book());
  const pxRef = useRef<number>(100.0);
  const timer = useRef<any>(null);

  // Selection for detail modal (only opens when paused)
  const [selectedTrade, setSelectedTrade] = useState<Trade|null>(null);
  const [selectedLevel, setSelectedLevel] = useState<{side:Side; price:number; size:number} | null>(null);

  // Seed book depth
  useEffect(() => {
    const book = bookRef.current; const mid = pxRef.current;
    for (let i = 1; i <= 10; i++) {
      book.add('buy', +(mid - 0.02 * i).toFixed(2), 8 + Math.random() * 10);
      book.add('sell', +(mid + 0.02 * i).toFixed(2), 8 + Math.random() * 10);
    }
    setBookTick(x => x + 1);
  }, []);

  // Stream orders
  useEffect(() => {
    const tickMs = slow ? 1000 : 200;
    if (timer.current) clearInterval(timer.current);
    if (!running) return;

    timer.current = setInterval(() => {
      const book = bookRef.current;
      const last = pxRef.current;

      // add small drift and micro-vol so the chart actually moves
      const side: Side = Math.random() < 0.5 ? 'buy' : 'sell';
      const drift = (Math.random() - 0.5) * 0.04;      // ±4c
      const noise = (Math.random() - 0.5) * 0.10;      // ±10c
      const price = +(last + drift + noise).toFixed(2);
      const size = +(Math.max(0.5, Math.random() * 8)).toFixed(2);

      const fills = match(book, side, price, size);

      if (fills.length) {
        const lt = fills[fills.length - 1];
        pxRef.current = lt.price;
        setTrades(t => [...fills, ...t].slice(0, 80));
        setChartPts(c => [...c.slice(-299), { time: ts(lt.time), price: lt.price }]);
      } else {
        const bb = book.bestBid()?.price ?? last;
        const ba = book.bestAsk()?.price ?? last;
        const mid = +(0.5 * (bb + ba)).toFixed(2);
        pxRef.current = mid;
        setChartPts(c => [...c.slice(-299), { time: ts(Date.now()), price: mid }]);
      }

      setBookTick(x => x + 1);
    }, tickMs);

    return () => clearInterval(timer.current);
  }, [running, slow]);

  const bids = useMemo(() => bookRef.current.levels('buy', 10), [bookTick]);
  const asks = useMemo(() => bookRef.current.levels('sell', 10), [bookTick]);
  const bestBid = bids[0]?.price;
  const bestAsk = asks[0]?.price;

  // click handlers (only when paused)
  function openTradeDetail(tr: Trade) { if (!running) setSelectedTrade(tr); }
  function openLevelDetail(side: Side, lv: Level) { if (!running) setSelectedLevel({ side, ...lv }); }
  function onChartClick(state:any) {
    if (running) return;
    const label = state?.activeLabel as string | undefined;
    const payload = state?.activePayload?.[0]?.payload as { time:string, price:number } | undefined;
    if (!label || !payload) return;
    // pick nearest trade by time/price
    const tr = trades.find(t => ts(t.time) === label || Math.abs(t.price - payload.price) < 1e-6);
    if (tr) setSelectedTrade(tr);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Exchange Simulator</h1>
      <p className="text-muted">
        Interactive matching engine: incoming limit orders populate the book; when an order crosses the spread it fills and
        prints on the trade tape. Use <b>Pause</b> to inspect details—click trades, bids, or asks for a modal breakdown.
      </p>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setRunning(v => !v)} className="accent text-white rounded-xl px-3 py-2">
          {running ? 'Pause' : 'Resume'}
        </button>
        <div className="panel px-3 py-2 text-sm flex items-center gap-2">
          <span className="text-muted">Speed:</span>
          <button onClick={() => setSlow(true)}  className={`px-2 py-1 rounded ${slow ? 'bg-neutral-800 text-white' : 'text-muted'}`}>Slow (1s)</button>
          <button onClick={() => setSlow(false)} className={`px-2 py-1 rounded ${!slow ? 'bg-neutral-800 text-white' : 'text-muted'}`}>Fast</button>
        </div>
        <div className="text-xs text-muted">
          Last price: <b>{fmt(pxRef.current)}</b> · Best Bid/Ask: <b>{bestBid ? fmt(bestBid) : '-'}</b> / <b>{bestAsk ? fmt(bestAsk) : '-'}</b>
        </div>
      </div>

      {/* Price chart */}
      <div className="panel p-4 min-w-0">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm opacity-80">Last Trade Price</div>
          <div className="text-xs text-muted">click points when paused</div>
        </div>
        <div className="h-56 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartPts} onClick={onChartClick}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} />
              <YAxis width={50} tickFormatter={(v)=>fmt(v)} />
              <Tooltip contentStyle={{background:'#0a0a0a', border:'1px solid #333'}} />
              <Line type="monotone" dataKey="price" dot={!running} strokeWidth={2}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Book + Tape */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="panel p-4">
          <h2 className="text-sm opacity-80 mb-2">Order Book (Top 10)</h2>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-xs text-muted mb-1">Asks (sell) — click rows when paused</div>
              <table className="w-full text-sm">
                <thead><tr className="text-muted"><th className="text-right pr-2">Price</th><th className="text-right">Size</th></tr></thead>
                <tbody>
                  {asks.map((lv, i) => (
                    <tr key={i} className={`border-t border-subtle ${i===0 ? 'bg-[rgba(255,0,0,0.05)]' : ''} ${!running ? 'cursor-pointer' : ''}`}
                        onClick={()=>openLevelDetail('sell', lv)}>
                      <td className="text-right pr-2">{fmt(lv.price)}</td>
                      <td className="text-right">{fmt(lv.size, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <div className="text-xs text-muted mb-1">Bids (buy) — click rows when paused</div>
              <table className="w-full text-sm">
                <thead><tr className="text-muted"><th className="text-right pr-2">Price</th><th className="text-right">Size</th></tr></thead>
                <tbody>
                  {bids.map((lv, i) => (
                    <tr key={i} className={`border-t border-subtle ${i===0 ? 'bg-[rgba(0,255,0,0.06)]' : ''} ${!running ? 'cursor-pointer' : ''}`}
                        onClick={()=>openLevelDetail('buy', lv)}>
                      <td className="text-right pr-2">{fmt(lv.price)}</td>
                      <td className="text-right">{fmt(lv.size, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="panel p-4">
          <h2 className="text-sm opacity-80 mb-2">Recent Trades — click rows when paused</h2>
          <div className="max-h-64 overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-muted"><th className="text-left pl-1">Time</th><th className="text-right pr-2">Price</th><th className="text-right pr-2">Size</th><th className="text-left">Side</th></tr></thead>
              <tbody>
                {trades.map((tr, i) => (
                  <tr key={i} className={`border-t border-subtle ${!running ? 'cursor-pointer' : ''}`} onClick={()=>openTradeDetail(tr)}>
                    <td className="pl-1">{ts(tr.time)}</td>
                    <td className="text-right pr-2">{fmt(tr.price)}</td>
                    <td className="text-right pr-2">{fmt(tr.size, 2)}</td>
                    <td className={`${tr.side==='buy' ? 'text-emerald-500' : 'text-red-400'}`}>{tr.side.toUpperCase()}</td>
                  </tr>
                ))}
                {trades.length === 0 && <tr><td className="text-muted py-2" colSpan={4}>Waiting for first match…</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Trade Detail Modal */}
      <Modal open={!!selectedTrade} title="Trade details" onClose={()=>setSelectedTrade(null)}>
        {selectedTrade && (
          <div className="space-y-2 text-sm">
            <div><b>Time:</b> {ts(selectedTrade.time)}</div>
            <div><b>Price:</b> {fmt(selectedTrade.price)}</div>
            <div><b>Size:</b> {fmt(selectedTrade.size, 2)}</div>
            <div><b>Side (taker):</b> {selectedTrade.side.toUpperCase()}</div>
            <div className="text-muted text-xs">Executed against resting liquidity on the opposite side.</div>
          </div>
        )}
      </Modal>

      {/* Level Detail Modal */}
      <Modal open={!!selectedLevel} title="Order book level" onClose={()=>setSelectedLevel(null)}>
        {selectedLevel && (
          <div className="space-y-2 text-sm">
            <div><b>Side:</b> {selectedLevel.side.toUpperCase()}</div>
            <div><b>Price:</b> {fmt(selectedLevel.price)}</div>
            <div><b>Resting size:</b> {fmt(selectedLevel.size, 2)}</div>
            <div className="text-muted text-xs">Aggregated visible liquidity at this price.</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
