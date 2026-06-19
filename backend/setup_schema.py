"""
Run Supabase schema setup via direct PostgreSQL connection.
Usage: python setup_schema.py <database_password>
"""
import sys

try:
    import psycopg2
except ImportError:
    print("Installing psycopg2-binary...")
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "psycopg2-binary", "-q"])
    import psycopg2

def run_schema(password: str):
    import urllib.parse
    encoded_pass = urllib.parse.quote(password)
    # Direct connection URL (for migrations)
    conn_str = f"postgresql://postgres.gcvmdhrpdvxanvrnibqm:{encoded_pass}@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres"
    
    print(f"Connecting to Supabase PostgreSQL...")
    
    try:
        conn = psycopg2.connect(conn_str)
        conn.autocommit = True
        cur = conn.cursor()
        print("✅ Connected successfully!")
        
        # Read and execute schema
        with open("../supabase/schema.sql", "r") as f:
            sql = f.read()
        
        # Execute all SQL at once
        try:
            print("Executing schema...")
            cur.execute(sql)
            print("    ✅ OK")
        except Exception as e:
            print(f"    ⚠️  {e}")
        
        # Verify tables
        cur.execute("""
            SELECT table_name FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        """)
        tables = [row[0] for row in cur.fetchall()]
        print(f"\n📋 Tables in database: {tables}")
        
        cur.close()
        conn.close()
        print("\n✅ Schema setup complete!")
        
    except Exception as e:
        print(f"❌ Connection error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python setup_schema.py <YOUR_DATABASE_PASSWORD>")
        print("The password is the one you set when creating the Supabase project.")
        sys.exit(1)
    
    run_schema(sys.argv[1])
