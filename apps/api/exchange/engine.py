# apps/api/exchange/engine.py
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Callable, Dict, List, Optional, Tuple
import heapq
import itertools
import time

OnTrade = Callable[[Dict], None]


@dataclass(order=True)
class Order:
    ts: float = field(default_factory=time.time, compare=True)
    price: float = field(compare=False, default=0.0)
    qty: int = field(compare=False, default=0)
    side: str = field(compare=False, default="buy")   # "buy" or "sell"
    tif: str = field(compare=False, default="GTC")    # "GTC" | "IOC" | "FOK"
    id: str = field(compare=False, default="")


class OrderBook:
    """
    Simple in‑memory price‑time‑priority order book.

    Supports:
      * limit & market orders
      * basic time‑in‑force semantics (GTC / IOC / FOK)
      * optional trade callback via `on_trade`.
    """

    def __init__(self, symbol: str, on_trade: Optional[OnTrade] = None) -> None:
        self.symbol = symbol
        self.on_trade = on_trade
        # Heaps store [price_key, ts, oid, Order]
        self.bids: List[List] = []   # max‑heap via negative price
        self.asks: List[List] = []   # min‑heap
        self._seq = itertools.count(1)
        self.idmap: Dict[str, Tuple[str, List]] = {}
        self.trades: List[Dict] = []

    # --- helpers -----------------------------------------------------

    def _next_id(self, side: str) -> str:
        return f"{side[0].upper()}{next(self._seq)}"

    def _emit_trade(self, qty: int, price: float) -> None:
        trade = {"symbol": self.symbol, "qty": qty, "price": price, "ts": time.time()}
        self.trades.append(trade)
        if self.on_trade:
            try:
                self.on_trade(trade)
            except Exception:
                # Never let downstream errors kill the matching engine.
                pass

    def _clean_top(self, heap: List[List]) -> None:
        while heap and heap[0][3].qty <= 0:
            heapq.heappop(heap)

    def _best_cross(self) -> bool:
        self._clean_top(self.bids)
        self._clean_top(self.asks)
        if not self.bids or not self.asks:
            return False

        bid_px_key, _, bid_oid, bid_order = self.bids[0]
        ask_px_key, _, ask_oid, ask_order = self.asks[0]
        best_bid = -bid_px_key
        best_ask = ask_px_key

        if best_bid < best_ask:
            return False

        # We have a trade.
        heapq.heappop(self.bids)
        heapq.heappop(self.asks)

        fill = min(bid_order.qty, ask_order.qty)
        price = ask_order.price
        bid_order.qty -= fill
        ask_order.qty -= fill
        self._emit_trade(fill, price)

        if bid_order.qty > 0:
            heapq.heappush(self.bids, [-bid_order.price, bid_order.ts, bid_oid, bid_order])
        else:
            self.idmap.pop(bid_oid, None)

        if ask_order.qty > 0:
            heapq.heappush(self.asks, [ask_order.price, ask_order.ts, ask_oid, ask_order])
        else:
            self.idmap.pop(ask_oid, None)

        return True

    # --- public API --------------------------------------------------

    def add_limit(self, side: str, price: float, qty: int, tif: str = "GTC") -> str:
        side = side.lower()
        tif = tif.upper()
        if side not in ("buy", "sell"):
            raise ValueError(f"Invalid side {side}")
        if qty <= 0:
            raise ValueError("qty must be positive")

        oid = self._next_id(side)
        order = Order(price=price, qty=qty, side=side, tif=tif, id=oid)
        ts = order.ts

        if side == "buy":
            entry = [-price, ts, oid, order]
            heapq.heappush(self.bids, entry)
        else:
            entry = [price, ts, oid, order]
            heapq.heappush(self.asks, entry)

        self.idmap[oid] = (side, entry)
        return oid

    def cancel(self, oid: str) -> bool:
        if oid not in self.idmap:
            return False
        _side, entry = self.idmap.pop(oid)
        # Lazy cancel; the heap entry will be discarded when surfaced.
        entry[3].qty = 0
        return True

    def submit(
        self,
        side: str,
        price: Optional[float],
        qty: int,
        tif: str = "GTC",
        typ: str = "limit",
    ) -> Dict:
        """
        Submit an order to the book.

        Returns a dict compatible with the legacy router:
          * market: {"status": "filled"|"partial"|"rejected", "filled": int, ...}
          * limit:  {"status": "accepted", "id": "..."}
        """
        side = side.lower()
        tif = tif.upper()
        typ = typ.lower()

        if side not in ("buy", "sell"):
            raise ValueError(f"Invalid side {side}")
        if qty <= 0:
            raise ValueError("qty must be positive")
        if typ not in ("limit", "market"):
            raise ValueError(f"Unsupported type {typ}")

        # Market order path: walk opposite book.
        if typ == "market" or price is None:
            book = self.asks if side == "buy" else self.bids
            remaining = qty
            self._clean_top(book)

            while book and remaining > 0:
                px_key, ts, oid, order = heapq.heappop(book)
                if order.qty <= 0:
                    continue
                fill = min(remaining, order.qty)
                remaining -= fill
                order.qty -= fill
                trade_price = order.price
                self._emit_trade(fill, trade_price)

                if order.qty > 0:
                    heapq.heappush(book, [px_key, ts, oid, order])
                else:
                    self.idmap.pop(oid, None)

            if tif == "FOK" and remaining > 0:
                return {"status": "rejected", "reason": "FOK_not_filled"}
            if tif == "IOC" and remaining > 0:
                return {"status": "partial", "filled": qty - remaining}
            return {"status": "filled", "filled": qty}

        # Limit path: insert, then cross if marketable.
        oid = self.add_limit(side, float(price), qty, tif=tif)
        while self._best_cross():
            pass
        return {"status": "accepted", "id": oid}
