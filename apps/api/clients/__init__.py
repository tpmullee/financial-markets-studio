# apps/api/clients/__init__.py
"""
Async HTTP clients for external data providers (Polygon, FRED, SEC EDGAR).
"""
from .polygon_client import PolygonClient
from .sec_edgar_client import SecEdgarClient
from .fred_client import FREDClient

__all__ = ["PolygonClient", "SecEdgarClient", "FREDClient"]
