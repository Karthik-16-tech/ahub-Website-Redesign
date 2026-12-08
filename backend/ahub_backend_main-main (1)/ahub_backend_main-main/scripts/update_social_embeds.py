from app.database.connection import engine
from sqlalchemy import text

def update_socials():
    with engine.connect() as conn:
        conn.execute(text("""
            UPDATE find_us_on 
            SET embed = 'https://www.linkedin.com/embed/feed/update/urn:li:share:7478853567030640640', 
                href = 'https://www.linkedin.com/company/a-hub-andhra-university/' 
            WHERE name LIKE '%LinkedIn%'
        """))
        conn.execute(text("""
            UPDATE find_us_on 
            SET tweet_url = 'https://twitter.com/ahub1199375/status/2061400902213456017', 
                href = 'https://x.com/ahub_au' 
            WHERE name LIKE '%Twitter%' OR name LIKE '%X%'
        """))
        conn.execute(text("""
            UPDATE find_us_on 
            SET instagram_embed = 'https://www.instagram.com/p/DawhjJgMvvV/', 
                href = 'https://www.instagram.com/ahub.in' 
            WHERE name LIKE '%Instagram%'
        """))
        conn.commit()
        rows = conn.execute(text("SELECT id, name, href, embed, tweet_url, instagram_embed FROM find_us_on")).fetchall()
        for r in rows:
            print(r)

if __name__ == "__main__":
    update_socials()
