from app.database.connection import engine
from sqlalchemy import text

def update_logo():
    new_logo = "https://ahub-image.s3.eu-north-1.amazonaws.com/portfolio-companies/interview_buddy_logo.png"
    with engine.connect() as conn:
        r1 = conn.execute(
            text("UPDATE portfolio_companies SET logo_url = :logo WHERE name LIKE '%Interview Buddy%' OR slot_id LIKE '%interview_buddy%'"),
            {"logo": new_logo}
        )
        r2 = conn.execute(
            text("UPDATE startups SET logo_url = :logo WHERE name LIKE '%Interview Buddy%'"),
            {"logo": new_logo}
        )
        conn.commit()
        print(f"Updated portfolio_companies rows: {r1.rowcount}")
        print(f"Updated startups rows: {r2.rowcount}")
        
        # Verify
        p_rows = conn.execute(text("SELECT id, slot_id, name, logo_url FROM portfolio_companies WHERE name LIKE '%Interview%'")).fetchall()
        s_rows = conn.execute(text("SELECT id, name, logo_url FROM startups WHERE name LIKE '%Interview%'")).fetchall()
        print("Portfolio Companies:", p_rows)
        print("Startups:", s_rows)

if __name__ == "__main__":
    update_logo()
