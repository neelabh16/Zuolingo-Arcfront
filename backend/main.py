import hashlib
import hmac
import json
import os
import secrets
import unicodedata
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import FastAPI, HTTPException, Request, Response
from pydantic import BaseModel, Field
from db import database, initialize


@asynccontextmanager
async def lifespan(app):
    initialize()
    yield


app = FastAPI(title="Zuolingo API", lifespan=lifespan)


def today():
    return datetime.now(ZoneInfo(os.environ.get("ZUOLINGO_TZ", "UTC"))).date()


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def device(req, res):
    key = req.cookies.get("zu_device")
    if not key:
        key = secrets.token_urlsafe(32)
        cookie(res, "zu_device", key)
    return digest(key)


def cookie(res, name, value):
    res.set_cookie(
        name,
        value,
        httponly=True,
        samesite="lax",
        secure=os.getenv("COOKIE_SECURE") == "1",
        max_age=31536000,
    )


def learner(req, db):
    row = db.execute(
        "SELECT l.* FROM sessions s JOIN learners l ON l.id=s.learner WHERE token=?",
        (digest(req.cookies.get("zu_session", "")),),
    ).fetchone()
    if not row:
        raise HTTPException(401, "Choose a learner profile to continue.")
    return row


class Profile(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str | None = Field(default=None, max_length=120)
    age: int | None = Field(default=None, ge=1, le=129)
    password: str | None = Field(default=None, max_length=128)
    goal: int = Field(default=20, ge=10, le=100)


class ResetPassword(BaseModel):
    identifier: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=6, max_length=128)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return f"{salt}${dk}"


def verify_password(password: str, stored: str) -> bool:
    if "$" not in stored:
        return False
    salt, dk = stored.split("$", 1)
    cand = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return hmac.compare_digest(cand, dk)


@app.get("/api/profiles")
def profiles(req: Request, response: Response):
    with database() as db:
        key = device(req, response)
        return [
            r[0]
            for r in db.execute(
                "SELECT name FROM learners WHERE device=? AND password_hash IS NOT NULL ORDER BY id DESC", (key,)
            )
        ]


@app.post("/api/profile/{action}")
def profile(action: str, data: Profile, req: Request, response: Response):
    with database() as db:
        key = device(req, response)
        name = "Sample learner" if action == "demo" else data.name.strip()
        email = (data.email or "").strip().lower() or None
        if not name or action not in ("demo", "login", "signup"):
            raise HTTPException(400, "Choose a valid name.")
        if action == "login":
            candidates = db.execute(
                """SELECT id, device, password_hash FROM learners
                   WHERE password_hash IS NOT NULL
                     AND (name = ? COLLATE NOCASE OR email = ? COLLATE NOCASE)""",
                (name, name),
            ).fetchall()
            matches = [r for r in candidates if data.password and verify_password(data.password, r["password_hash"])]
            if len(matches) > 1:
                # Existing device-scoped accounts may share identifiers and passwords.
                matches = [r for r in matches if r["device"] == key]
                if len(matches) != 1:
                    raise HTTPException(409, "Multiple accounts match. Use your unique email or original device.")
            if not matches:
                raise HTTPException(401, "Incorrect email, username, or password.")
            uid = matches[0]["id"]
        elif action == "signup":
            if len(name) > 36 or name.casefold() == "sample learner":
                raise HTTPException(400, "Choose a different username, up to 36 characters.")
            if not data.password or len(data.password) < 6:
                raise HTTPException(400, "Password must be at least 6 characters.")
            dup = db.execute(
                """SELECT id FROM learners WHERE password_hash IS NOT NULL AND
                   (name COLLATE NOCASE IN (?, ?) OR email COLLATE NOCASE IN (?, ?))""",
                (name, email, name, email),
            ).fetchone()
            if dup:
                raise HTTPException(409, "An account with this name or email already exists.")
            pw_hash = hash_password(data.password)
            uid = db.execute(
                "INSERT INTO learners(device,name,email,age,password_hash,goal) VALUES (?,?,?,?,?,?)",
                (key, name, email, data.age, pw_hash, data.goal),
            ).lastrowid
        else:
            uid = db.execute(
                "INSERT INTO learners(name, goal) VALUES (?, ?)", (name, data.goal)
            ).lastrowid
        token = secrets.token_urlsafe(32)
        db.execute(
            "DELETE FROM sessions WHERE token=?",
            (digest(req.cookies.get("zu_session", "")),),
        )
        db.execute("INSERT INTO sessions VALUES (?,?)", (digest(token), uid))
        cookie(response, "zu_session", token)
        return {"ok": True}


@app.post("/api/reset-password")
def reset_password(data: ResetPassword, req: Request, response: Response):
    with database() as db:
        key = device(req, response)
        ident = data.identifier.strip()
        row = db.execute(
            """SELECT id FROM learners
            WHERE device=? AND password_hash IS NOT NULL AND (LOWER(name)=LOWER(?) OR (email IS NOT NULL AND LOWER(email)=LOWER(?)))""",
            (key, ident, ident),
        ).fetchone()
        if not row:
            raise HTTPException(404, "No account found with that email or username.")
        db.execute(
            "UPDATE learners SET password_hash=? WHERE id=?",
            (hash_password(data.password), row["id"]),
        )
        return {"ok": True}


@app.post("/api/logout")
def logout(req: Request, response: Response):
    with database() as db:
        db.execute(
            "DELETE FROM sessions WHERE token=?",
            (digest(req.cookies.get("zu_session", "")),),
        )
    response.delete_cookie("zu_session")
    return {"ok": True}


@app.get("/api/state")
def state(req: Request):
    with database() as db:
        u = learner(req, db)
        days = {
            r["day"]: r["xp"]
            for r in db.execute(
                "SELECT day,xp FROM activity WHERE learner=?", (u["id"],)
            )
        }
        day = today()
        cursor = day if str(day) in days else day - timedelta(days=1)
        streak = 0
        while str(cursor) in days:
            streak += 1
            cursor -= timedelta(days=1)
        rows = db.execute(
            """SELECT s.id,s.title,s.unit,count(l.id) total,count(c.lesson) done,
            EXISTS(SELECT 1 FROM legendary lg WHERE lg.learner=? AND lg.skill=s.id) legendary
            FROM skills s JOIN lessons l ON l.skill=s.id LEFT JOIN completed c ON c.lesson=l.id AND c.learner=?
            GROUP BY s.id ORDER BY s.id""",
            (u["id"], u["id"]),
        )
        skills_list = [dict(r) for r in rows]
        total_xp = sum(days.values())
        completed_skills = sum(1 for s in skills_list if s["done"] == s["total"])
        legendary_count = sum(1 for s in skills_list if s["legendary"])
        badges = [
            {
                "id": "wildfire",
                "title": "Wildfire",
                "desc": "Reach a 3-day streak",
                "progress": min(streak, 3),
                "target": 3,
                "unlocked": streak >= 3,
            },
            {
                "id": "sage",
                "title": "Sage",
                "desc": "Earn 100 total XP",
                "progress": min(total_xp, 100),
                "target": 100,
                "unlocked": total_xp >= 100,
            },
            {
                "id": "scholar",
                "title": "Scholar",
                "desc": "Complete 3 skills",
                "progress": min(completed_skills, 3),
                "target": 3,
                "unlocked": completed_skills >= 3,
            },
            {
                "id": "legend",
                "title": "Champion",
                "desc": "Master a Legendary challenge",
                "progress": min(legendary_count, 1),
                "target": 1,
                "unlocked": legendary_count >= 1,
            },
        ]
        return {
            "id": u["id"],
            "name": u["name"],
            "goal": u["goal"],
            "joined": u["joined"],
            "hearts": u["hearts"],
            "gems": u["gems"] if u["gems"] is not None else 500,
            "freezes": u["freezes"] if u["freezes"] is not None else 0,
            "xp": total_xp,
            "daily": days.get(str(day), 0),
            "streak": streak,
            "skills": skills_list,
            "badges": badges,
            "chests": [r[0] for r in db.execute("SELECT unit FROM chests WHERE learner=?", (u["id"],))],
            "units": [dict(r) for r in db.execute("SELECT * FROM units ORDER BY id")],
        }


@app.get("/api/leaderboard")
def leaderboard(req: Request):
    with database() as db:
        u = learner(req, db)
        rows = db.execute(
            """SELECT l.id, l.name, COALESCE(SUM(a.xp), 0) AS xp
            FROM learners l
            LEFT JOIN activity a ON a.learner = l.id
            WHERE l.device = '__seeded__' OR l.id = ?
            GROUP BY l.id
            ORDER BY xp DESC, l.id ASC""",
            (u["id"],),
        ).fetchall()
        return {
            "league": "Bronze League",
            "entries": [
                {"name": r["name"], "xp": r["xp"], "me": r["id"] == u["id"]}
                for r in rows
            ],
        }


@app.post("/api/freeze")
def buy_freeze(req: Request):
    with database() as db:
        u = learner(req, db)
        uid = u["id"]
        freezes = u["freezes"] if u["freezes"] is not None else 0
        gems = u["gems"] if u["gems"] is not None else 500
        if freezes >= 2:
            raise HTTPException(409, "You already have 2/2 Streak Freezes equipped!")
        if gems < 600:
            raise HTTPException(409, "You need 600 gems to buy a Streak Freeze.")
        db.execute(
            "UPDATE learners SET gems=?, freezes=? WHERE id=?",
            (gems - 600, freezes + 1, uid),
        )
        return {"gems": gems - 600, "freezes": freezes + 1}


@app.post("/api/refill")
def refill(req: Request):
    with database() as db:
        uid = learner(req, db)["id"]
        db.execute("UPDATE learners SET hearts=5 WHERE id=?", (uid,))
    return {"hearts": 5}


class GoalUpdate(BaseModel):
    goal: int = Field(ge=10, le=100)


@app.post("/api/goal")
def update_goal(data: GoalUpdate, req: Request):
    with database() as db:
        uid = learner(req, db)["id"]
        db.execute("UPDATE learners SET goal=? WHERE id=?", (data.goal, uid))
    return {"goal": data.goal}


@app.post("/api/chest/{unit}")
def open_chest(unit: int, req: Request):
    with database() as db:
        u = learner(req, db)
        uid = u["id"]
        if db.execute("SELECT 1 FROM chests WHERE learner=? AND unit=?", (uid, unit)).fetchone():
            raise HTTPException(409, "You’ve already claimed this chest.")
        first_two = db.execute(
            """SELECT s.id, count(l.id) total, count(c.lesson) done
            FROM skills s JOIN lessons l ON l.skill=s.id
            LEFT JOIN completed c ON c.lesson=l.id AND c.learner=?
            WHERE s.unit=? GROUP BY s.id ORDER BY s.id LIMIT 2""",
            (uid, unit),
        ).fetchall()
        if len(first_two) >= 2 and any(r["done"] < r["total"] for r in first_two):
            raise HTTPException(403, "Complete the previous skill to unlock this chest!")
        reward = 50
        db.execute("INSERT INTO chests(learner,unit) VALUES (?,?)", (uid, unit))
        new_gems = (u["gems"] if u["gems"] is not None else 500) + reward
        db.execute("UPDATE learners SET gems=? WHERE id=?", (new_gems, uid))
        return {"gems": new_gems, "reward": reward, "unit": unit}


@app.post("/api/jump/{unit}")
def jump_to_unit(unit: int, req: Request, section: int = 0):
    with database() as db:
        uid = learner(req, db)["id"]
        if section > 1:
            rows = db.execute(
                """SELECT l.id FROM lessons l
                JOIN skills s ON s.id = l.skill
                JOIN units u ON u.id = s.unit
                WHERE COALESCE(u.section, 1) < ?""",
                (section,),
            ).fetchall()
        elif section == 1:
            rows = []
        else:
            rows = db.execute(
                """SELECT l.id FROM lessons l
                JOIN skills s ON s.id = l.skill
                WHERE s.unit < ?""",
                (unit,),
            ).fetchall()
        for r in rows:
            db.execute("INSERT OR IGNORE INTO completed VALUES (?,?)", (uid, r[0]))
        db.execute(
            "INSERT INTO activity VALUES (?,?,25) ON CONFLICT(learner,day) DO UPDATE SET xp=xp+25",
            (uid, str(today())),
        )
    return {"ok": True, "unit": unit, "section": section}


def current(db, attempt):
    row = db.execute(
        "SELECT * FROM exercises WHERE lesson=? ORDER BY id LIMIT 1 OFFSET ?",
        (attempt["lesson"], attempt["step"]),
    ).fetchone()
    opts = json.loads(row["options"])
    if row["kind"] == "pairs":
        opts = [[p[0] for p in opts], [p[1] for p in opts[1:] + opts[:1]]]
    return {
        "id": attempt["id"],
        "step": attempt["step"],
        "total": 5,
        "kind": row["kind"],
        "prompt": row["prompt"],
        "options": opts,
        "mode": attempt["mode"] or "standard",
    }


@app.post("/api/start/{skill}")
def start(skill: int, req: Request, mode: str = "standard"):
    if mode not in ("standard", "timed", "legendary"):
        mode = "standard"
    with database() as db:
        u = learner(req, db)
        if not u["hearts"]:
            raise HTTPException(409, "Out of hearts")
        missing = db.execute(
            """SELECT l.id,l.skill FROM lessons l LEFT JOIN completed c ON l.id=c.lesson AND c.learner=?
            WHERE c.lesson IS NULL ORDER BY l.id LIMIT 1""",
            (u["id"],),
        ).fetchone()
        if missing and missing["skill"] < skill:
            raise HTTPException(403, "Complete the previous skill first.")
        row = db.execute(
            "SELECT id FROM lessons WHERE skill=? ORDER BY id LIMIT 1", (skill,)
        ).fetchone()
        if not row:
            raise HTTPException(404, "Unknown skill.")
        lid = missing["id"] if missing and missing["skill"] == skill else row[0]
        a = db.execute(
            "SELECT * FROM attempts WHERE learner=? AND lesson=? AND status='active' AND COALESCE(mode,'standard')=?",
            (u["id"], lid, mode),
        ).fetchone()
        if not a:
            aid = secrets.token_urlsafe(16)
            db.execute(
                "INSERT INTO attempts(id,learner,lesson,mode) VALUES (?,?,?,?)",
                (aid, u["id"], lid, mode),
            )
            a = db.execute("SELECT * FROM attempts WHERE id=?", (aid,)).fetchone()
        return current(db, a)


class Answer(BaseModel):
    step: int
    answer: str | list[str]


def normalize(s):
    return unicodedata.normalize(
        "NFC", " ".join(s.strip().casefold().strip(".!?¡¿").split())
    )


@app.post("/api/answer/{aid}")
def answer(aid: str, data: Answer, req: Request):
    with database() as db:
        u = learner(req, db)
        uid = u["id"]
        a = db.execute(
            "SELECT * FROM attempts WHERE id=? AND learner=?", (aid, uid)
        ).fetchone()
        if not a:
            raise HTTPException(404, "Lesson not found.")
        if a["last_reply"] and data.step == a["step"] - 1:
            return json.loads(a["last_reply"])
        if a["status"] != "active" or data.step != a["step"] or not u["hearts"]:
            raise HTTPException(409, "Reopen the lesson from the path.")
        ex = db.execute(
            "SELECT answer FROM exercises WHERE lesson=? ORDER BY id LIMIT 1 OFFSET ?",
            (a["lesson"], a["step"]),
        ).fetchone()
        expected = json.loads(ex[0])
        correct = (
            normalize(data.answer) == normalize(expected)
            if isinstance(expected, str) and isinstance(data.answer, str)
            else data.answer == expected
        )
        hearts = u["hearts"] - int(not correct)
        db.execute("UPDATE learners SET hearts=? WHERE id=?", (hearts, uid))
        step = a["step"] + int(correct)
        mode = a["mode"] or "standard"
        xp_reward = 40 if mode == "legendary" else 25 if mode == "timed" else 15
        status = "failed" if hearts == 0 else "complete" if step == 5 else "active"
        if status == "complete":
            db.execute(
                "INSERT OR IGNORE INTO completed VALUES (?,?)", (uid, a["lesson"])
            )
            if mode == "legendary":
                sk = db.execute(
                    "SELECT skill FROM lessons WHERE id=?", (a["lesson"],)
                ).fetchone()
                if sk:
                    db.execute(
                        "INSERT OR IGNORE INTO legendary VALUES (?,?)", (uid, sk[0])
                    )
            db.execute(
                "INSERT INTO activity VALUES (?,?,?) ON CONFLICT(learner,day) DO UPDATE SET xp=xp+?",
                (uid, str(today()), xp_reward, xp_reward),
            )
        db.execute(
            "UPDATE attempts SET step=?,status=? WHERE id=?", (step, status, aid)
        )
        result = {
            "correct": correct,
            "solution": expected,
            "hearts": hearts,
            "status": status,
            "mode": mode,
            "xp_earned": xp_reward if status == "complete" else 0,
        }
        if status == "active":
            result["next"] = current(
                db, db.execute("SELECT * FROM attempts WHERE id=?", (aid,)).fetchone()
            )
        db.execute(
            "UPDATE attempts SET last_reply=? WHERE id=?", (json.dumps(result), aid)
        )
        return result
