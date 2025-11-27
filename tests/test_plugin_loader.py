from fastapi.testclient import TestClient
from apps.api.main import app
def test_docs_loads():
    c=TestClient(app)
    r=c.get("/docs")
    assert r.status_code==200
