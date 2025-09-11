from fastapi import FastAPI
from analyzer import analyze_password
import sqlite3

app = FastAPI()

# Initialize DB
def init_db():
    conn = sqlite3.connect("passwords.db")
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            password TEXT,
            score INTEGER,
            breached BOOLEAN,
            crack_time TEXT
        )
    """)
    conn.commit()
    conn.close()

init_db()

@app.get("/check/{password}")
def check(password: str):
    result = analyze_password(password)

    # Save to DB
    conn = sqlite3.connect("passwords.db")
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO results (password, score, breached, crack_time) VALUES (?, ?, ?, ?)",
        (password, result["score"], str(result["breached"]), str(result["crack_time_display"]))
    )
    conn.commit()
    conn.close()

    return result

@app.get("/history")
def history():
    conn = sqlite3.connect("passwords.db")
    cur = conn.cursor()
    cur.execute("SELECT * FROM results ORDER BY id DESC LIMIT 20")
    rows = cur.fetchall()
    conn.close()
    return rows
