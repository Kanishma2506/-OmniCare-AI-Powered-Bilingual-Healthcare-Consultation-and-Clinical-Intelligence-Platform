"""Run Supabase schema setup via REST API"""

import httpx
import os

# Read credentials from environment variables
SUPABASE_URL = os.getenv("SUPABASE_URL")
SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

# Read SQL schema
with open("../supabase/schema.sql", "r") as f:
    sql = f.read()

# Split into individual statements
statements = [
    s.strip()
    for s in sql.split(";")
    if s.strip() and not s.strip().startswith("--")
]

headers = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation",
}

# Use Supabase SQL endpoint via RPC
print("Attempting to run schema via Supabase...")
print(f"URL: {SUPABASE_URL}")
print(f"Statements to execute: {len(statements)}")

for i, stmt in enumerate(statements):
    print(f"\n--- Statement {i + 1} ---")
    print(stmt[:100] + "..." if len(stmt) > 100 else stmt)

print("\n\nTo create tables, please:")
print(f"1. Go to {SUPABASE_URL.replace('.co', '.co')}/dashboard/project")
print("2. Open SQL Editor")
print("3. Paste the contents of supabase/schema.sql")
print("4. Click 'Run'")
print("\nAlternatively, use the direct database URL with psql or a migration tool.")

# Check if REST API is accessible
try:
    r = httpx.get(
        f"{SUPABASE_URL}/rest/v1/",
        headers={
            "apikey": SERVICE_KEY,
            "Authorization": f"Bearer {SERVICE_KEY}",
        },
        timeout=10,
    )

    print(f"\nREST API response: {r.status_code}")

    if r.status_code == 200:
        print("Available tables/views:", r.json())
    else:
        print("Response:", r.text[:200])

except Exception as e:
    print(f"Error: {e}")