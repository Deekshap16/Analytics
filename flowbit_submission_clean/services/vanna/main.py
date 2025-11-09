
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel
import os
import json
import psycopg2
from typing import Any, Dict

app = FastAPI()

class ParseRequest(BaseModel):
    query: str

# Simple endpoint: generate SQL using a Groq-like API (stubbed)
@app.post("/parse")
async def parse(req: ParseRequest):
    query = req.query
    # NOTE: In production you would call Groq or another LLM provider to convert NL to SQL.
    # Here we use a very simple heuristics for demo, or return a stubbed SQL.
    # Replace the block below with actual LLM call (use GROQ_API_KEY environment variable).
    if "total spend" in query.lower():
        sql = "SELECT sum(total_amount) as total_spend FROM \"Invoice\" WHERE date >= CURRENT_DATE - INTERVAL '90 days';"
    elif "top" in query.lower() and "vendor" in query.lower():
        sql = "SELECT v.name, sum(i.total_amount) as spend FROM \"Vendor\" v JOIN \"Invoice\" i ON i.vendor_id = v.id GROUP BY v.name ORDER BY spend DESC LIMIT 5;"
    else:
        sql = "SELECT invoice_number, total_amount, date FROM \"Invoice\" ORDER BY date DESC LIMIT 10;"

    # Try to execute SQL if DATABASE_URL provided
    db_url = os.environ.get("DATABASE_URL")
    results = []
    if db_url:
        try:
            conn = psycopg2.connect(db_url)
            cur = conn.cursor()
            cur.execute(sql)
            cols = [desc[0] for desc in cur.description] if cur.description else []
            rows = cur.fetchall()
            for r in rows:
                results.append(dict(zip(cols, r)))
            cur.close()
            conn.close()
        except Exception as e:
            return {"sql": sql, "error": str(e), "results": []}

    return {"sql": sql, "results": results}
