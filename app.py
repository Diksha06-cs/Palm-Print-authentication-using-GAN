from fastapi.middleware.cors import CORSMiddleware
import sqlite3
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

conn = sqlite3.connect('users.db', check_same_thread=False)
c = conn.cursor()
c.execute('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, email TEXT, password TEXT)')
conn.commit()

class User(BaseModel):
    username: str
    email: str
    password: str

@app.get("/")
def root():
    return {"status": "✅ Backend 100% Working!"}

@app.get("/health")
def health():
    return {"status": "OK", "time": "now"}

@app.get("/api/users")
def get_users():
    c.execute("SELECT * FROM users")
    users = [{"id": row[0], "username": row[1]} for row in c.fetchall()]
    return users

@app.post("/api/register")
def register(user: User):
    print(f"REGISTER: {user.username}")  # Console में दिखेगा
    try:
        c.execute("INSERT INTO users (username, email, password) VALUES (?, ?, ?)", 
                  (user.username, user.email, user.password))
        conn.commit()
        print("✅ SAVED!")
        return {"success": True, "message": "User created"}
    except:
        return {"success": False, "message": "Username exists"}

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Backend...")
    uvicorn.run(app, host="127.0.0.1", port=8000)  # localhost only    