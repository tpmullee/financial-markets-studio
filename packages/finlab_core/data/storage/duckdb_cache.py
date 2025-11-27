from __future__ import annotations
import duckdb, os, pandas as pd

DB_PATH = os.getenv("FINLAB_DUCKDB", "data/market.duckdb")

def _conn():
    os.makedirs("data", exist_ok=True)
    return duckdb.connect(DB_PATH)

def cache_write(table: str, df: pd.DataFrame):
    with _conn() as con:
        con.register("df", df)
        con.execute(f"CREATE TABLE IF NOT EXISTS {table} AS SELECT * FROM df LIMIT 0")
        # wipe & insert fresh
        con.execute(f"DELETE FROM {table}")
        con.execute(f"INSERT INTO {table} SELECT * FROM df")

def cache_read(table: str) -> pd.DataFrame | None:
    with _conn() as con:
        try:
            return con.execute(f"SELECT * FROM {table}").df()
        except duckdb.CatalogException:
            return None

def cache_drop(table: str):
    with _conn() as con:
        con.execute(f"DROP TABLE IF EXISTS {table}")
