import json
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DB = Path(
    os.environ.get(
        "ZUOLINGO_DB",
        "/tmp/zuolingo.sqlite3"
        if os.environ.get("VERCEL")
        else str(Path(__file__).with_name("zuolingo.sqlite3")),
    )
)
SCHEMA = """
CREATE TABLE IF NOT EXISTS units(id INTEGER PRIMARY KEY, title TEXT NOT NULL, section INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS skills(id INTEGER PRIMARY KEY, unit INTEGER REFERENCES units, title TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS lessons(id INTEGER PRIMARY KEY, skill INTEGER REFERENCES skills);
CREATE TABLE IF NOT EXISTS exercises(id INTEGER PRIMARY KEY, lesson INTEGER REFERENCES lessons, kind TEXT, prompt TEXT, options TEXT, answer TEXT);
CREATE TABLE IF NOT EXISTS learners(id INTEGER PRIMARY KEY, device TEXT, name TEXT, email TEXT, age INTEGER, password_hash TEXT, goal INTEGER, hearts INTEGER DEFAULT 5, gems INTEGER DEFAULT 500, freezes INTEGER DEFAULT 0, joined TEXT DEFAULT CURRENT_DATE, UNIQUE(device,name));
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, learner INTEGER REFERENCES learners);
CREATE TABLE IF NOT EXISTS completed(learner INTEGER REFERENCES learners, lesson INTEGER REFERENCES lessons, PRIMARY KEY(learner,lesson));
CREATE TABLE IF NOT EXISTS activity(learner INTEGER REFERENCES learners, day TEXT, xp INTEGER, PRIMARY KEY(learner,day));
CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, learner INTEGER REFERENCES learners, lesson INTEGER REFERENCES lessons, step INTEGER DEFAULT 0, status TEXT DEFAULT 'active', last_reply TEXT, mode TEXT DEFAULT 'standard');
CREATE TABLE IF NOT EXISTS legendary(learner INTEGER REFERENCES learners, skill INTEGER REFERENCES skills, PRIMARY KEY(learner,skill));
CREATE TABLE IF NOT EXISTS chests(learner INTEGER REFERENCES learners, unit INTEGER, PRIMARY KEY(learner,unit));
"""


@contextmanager
def database():
    db = sqlite3.connect(DB, timeout=15)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    try:
        db.execute("BEGIN IMMEDIATE")
        yield db
        db.commit()
    except BaseException:
        db.rollback()
        raise
    finally:
        db.close()


# Each tuple contains three matching pairs and a short translation in context.
UNITS = [
    (
        "Order at a café",
        [
            (
                "Say hello",
                [("hola", "hello"), ("adiós", "goodbye"), ("gracias", "thanks")],
                "Hola, Ana",
                "Hello Ana",
            ),
            (
                "Order a drink",
                [("agua", "water"), ("café", "coffee"), ("leche", "milk")],
                "Un café",
                "A coffee",
            ),
            (
                "Choose your food",
                [("pan", "bread"), ("queso", "cheese"), ("arroz", "rice")],
                "Pan y queso",
                "Bread and cheese",
            ),
            (
                "Pay the bill",
                [("cuenta", "bill"), ("mesa", "table"), ("dinero", "money")],
                "La cuenta",
                "The bill",
            ),
        ],
    ),
    (
        "Greet people and say goodbye",
        [
            (
                "Morning greetings",
                [("buenos días", "good morning"), ("buenas noches", "good night"), ("hasta luego", "see you later")],
                "Buenos días",
                "Good morning",
            ),
            (
                "Introduce yourself",
                [("soy", "I am"), ("nombre", "name"), ("amigo", "friend")],
                "Soy Ana",
                "I am Ana",
            ),
            (
                "Be polite",
                [("perdón", "sorry"), ("sí", "yes"), ("por favor", "please")],
                "Sí, gracias",
                "Yes thanks",
            ),
        ],
    ),
    (
        "Say where you are from",
        [
            (
                "Countries",
                [("España", "Spain"), ("México", "Mexico"), ("país", "country")],
                "De México",
                "From Mexico",
            ),
            (
                "Cities",
                [("ciudad", "city"), ("calle", "street"), ("pueblo", "town")],
                "Mi ciudad",
                "My city",
            ),
            (
                "Where you live",
                [("vivo", "I live"), ("aquí", "here"), ("allí", "there")],
                "Vivo aquí",
                "I live here",
            ),
        ],
    ),
    (
        "Introduce family and friends",
        [
            (
                "Meet the family",
                [("madre", "mother"), ("padre", "father"), ("hijo", "son")],
                "Mi madre",
                "My mother",
            ),
            (
                "Talk about pets",
                [("gato", "cat"), ("perro", "dog"), ("pez", "fish")],
                "Mi gato",
                "My cat",
            ),
            (
                "Describe your home",
                [("casa", "house"), ("puerta", "door"), ("jardín", "garden")],
                "Mi casa",
                "My house",
            ),
        ],
    ),
    (
        "Describe people's personalities",
        [
            (
                "Personality traits",
                [("amable", "kind"), ("inteligente", "smart"), ("alegre", "cheerful")],
                "Muy amable",
                "Very kind",
            ),
            (
                "Feelings",
                [("feliz", "happy"), ("triste", "sad"), ("cansado", "tired")],
                "Estoy feliz",
                "I am happy",
            ),
            (
                "Describe friends",
                [("joven", "young"), ("gracioso", "funny"), ("serio", "serious")],
                "Muy gracioso",
                "Very funny",
            ),
        ],
    ),
    (
        "Say where your things are",
        [
            (
                "Everyday items",
                [("libro", "book"), ("llave", "key"), ("bolso", "bag")],
                "Mi libro",
                "My book",
            ),
            (
                "Locations",
                [("encima", "on top"), ("debajo", "under"), ("cerca", "near")],
                "Cerca de aquí",
                "Near here",
            ),
            (
                "Rooms",
                [("cuarto", "room"), ("cocina", "kitchen"), ("baño", "bathroom")],
                "La cocina",
                "The kitchen",
            ),
        ],
    ),
    (
        "Talk about places in the city",
        [
            (
                "Around town",
                [("parque", "park"), ("tienda", "store"), ("banco", "bank")],
                "El parque",
                "The park",
            ),
            (
                "Transportation",
                [("tren", "train"), ("autobús", "bus"), ("estación", "station")],
                "La estación",
                "The station",
            ),
            (
                "Directions",
                [("izquierda", "left"), ("derecha", "right"), ("recto", "straight")],
                "A la derecha",
                "To the right",
            ),
        ],
    ),
    (
        "Discuss languages",
        [
            (
                "Languages",
                [("español", "Spanish"), ("inglés", "English"), ("francés", "French")],
                "Hablo español",
                "I speak Spanish",
            ),
            (
                "Learning",
                [("estudiar", "study"), ("leer", "read"), ("escribir", "write")],
                "Me gusta leer",
                "I like reading",
            ),
            (
                "Practice",
                [("palabra", "word"), ("frase", "sentence"), ("pregunta", "question")],
                "Una palabra",
                "One word",
            ),
        ],
    ),
    (
        "Talk about the weather",
        [
            (
                "Weather",
                [("sol", "sun"), ("lluvia", "rain"), ("viento", "wind")],
                "Hace sol",
                "It is sunny",
            ),
            (
                "Temperature",
                [("calor", "heat"), ("frío", "cold"), ("fresco", "cool")],
                "Hace calor",
                "It is hot",
            ),
            (
                "Seasons",
                [("verano", "summer"), ("invierno", "winter"), ("primavera", "spring")],
                "En verano",
                "In summer",
            ),
        ],
    ),
    (
        "Shop for fruits at the market",
        [
            (
                "Fruits",
                [("manzana", "apple"), ("naranja", "orange"), ("plátano", "banana")],
                "Una manzana",
                "An apple",
            ),
            (
                "At the market",
                [("mercado", "market"), ("precio", "price"), ("bolsa", "bag")],
                "El mercado",
                "The market",
            ),
            (
                "Quantities",
                [("kilo", "kilo"), ("mucho", "a lot"), ("poco", "a little")],
                "Un kilo",
                "One kilo",
            ),
        ],
    ),
]


EXTRA_SECTIONS = {
    2: [
        ("Talk about daily routines", [
            ("Morning routine", [("desayuno", "breakfast"), ("ducha", "shower"), ("trabajo", "work")], "Tomo desayuno", "I have breakfast"),
            ("Time of day", [("mañana", "morning"), ("tarde", "afternoon"), ("noche", "night")], "Por la tarde", "In the afternoon"),
        ]),
        ("Express preferences", [
            ("Likes and dislikes", [("me gusta", "I like"), ("prefiero", "I prefer"), ("encanta", "I love")], "Me gusta mucho", "I like a lot"),
            ("Food choices", [("fruta", "fruit"), ("ensalada", "salad"), ("sopa", "soup")], "Una ensalada", "A salad"),
        ]),
    ],
    3: [
        ("Talk about hobbies", [
            ("Free time", [("música", "music"), ("deporte", "sport"), ("cine", "cinema")], "Me gusta música", "I like music"),
            ("Weekend plans", [("viajar", "travel"), ("caminar", "walk"), ("descansar", "rest")], "Quiero viajar", "I want travel"),
        ]),
        ("Ask for directions", [
            ("Navigating town", [("mapa", "map"), ("esquina", "corner"), ("hotel", "hotel")], "El hotel", "The hotel"),
            ("Getting around", [("cerca", "near"), ("lejos", "far"), ("llegar", "arrive")], "Está cerca", "It is near"),
        ]),
    ],
    4: [
        ("Talk about past events", [
            ("Yesterday", [("ayer", "yesterday"), ("pasado", "past"), ("historia", "story")], "Fui ayer", "I went yesterday"),
            ("Memories", [("recordar", "remember"), ("visitar", "visit"), ("fiesta", "party")], "Una fiesta", "A party"),
        ]),
        ("Make plans with friends", [
            ("Invitations", [("invitar", "invite"), ("juntos", "together"), ("hora", "hour")], "Vamos juntos", "We go together"),
        ]),
    ],
    5: [
        ("Work and daily life", [
            ("At the office", [("reunión", "meeting"), ("proyecto", "project"), ("equipo", "team")], "Un proyecto", "A project"),
            ("Daily schedule", [("horario", "schedule"), ("tarea", "task"), ("meta", "goal")], "Mi meta", "My goal"),
        ]),
    ],
    6: [
        ("Social contexts & tone", [
            ("Formal expressions", [("disculpe", "excuse me"), ("agradezco", "I appreciate"), ("permiso", "permission")], "Con permiso", "With permission"),
            ("Idioms", [("suerte", "luck"), ("ánimo", "cheer up"), ("claro", "of course")], "Buena suerte", "Good luck"),
        ]),
    ],
    7: [
        ("Dreams and future goals", [
            ("Ambitions", [("sueño", "dream"), ("futuro", "future"), ("éxito", "success")], "Mi futuro", "My future"),
            ("Life projects", [("lograr", "achieve"), ("crecer", "grow"), ("aprender", "learn")], "Quiero aprender", "I want learn"),
        ]),
    ],
    8: [
        ("Fluent conversations", [
            ("Debates & opinions", [("opinión", "opinion"), ("acuerdo", "agreement"), ("razón", "reason")], "Tienes razón", "You are right"),
            ("Unexpected situations", [("solución", "solution"), ("cambio", "change"), ("ayuda", "help")], "Una solución", "A solution"),
        ]),
    ],
}


def initialize():
    DB.parent.mkdir(parents=True, exist_ok=True)
    raw = sqlite3.connect(DB, timeout=15)
    try:
        raw.executescript(SCHEMA)
    finally:
        raw.close()
    with database() as db:
        cols = [r["name"] for r in db.execute("PRAGMA table_info(attempts)")]
        if "mode" not in cols:
            db.execute("ALTER TABLE attempts ADD COLUMN mode TEXT DEFAULT 'standard'")
        ucols = [r["name"] for r in db.execute("PRAGMA table_info(units)")]
        if "section" not in ucols:
            db.execute("ALTER TABLE units ADD COLUMN section INTEGER DEFAULT 1")
        lcols = [r["name"] for r in db.execute("PRAGMA table_info(learners)")]
        if "gems" not in lcols:
            db.execute("ALTER TABLE learners ADD COLUMN gems INTEGER DEFAULT 500")
        if "freezes" not in lcols:
            db.execute("ALTER TABLE learners ADD COLUMN freezes INTEGER DEFAULT 0")
        if "email" not in lcols:
            db.execute("ALTER TABLE learners ADD COLUMN email TEXT")
        if "age" not in lcols:
            db.execute("ALTER TABLE learners ADD COLUMN age INTEGER")
        if "password_hash" not in lcols:
            db.execute("ALTER TABLE learners ADD COLUMN password_hash TEXT")
        for peer_name, peer_xp in [("Lily", 150), ("Bea", 90), ("Oscar", 65), ("Zari", 30), ("Lin", 45), ("Vikram", 20)]:
            existing = db.execute(
                "SELECT id FROM learners WHERE device='__seeded__' AND name=?", (peer_name,)
            ).fetchone()
            if not existing:
                pid = db.execute(
                    "INSERT INTO learners(device,name,goal) VALUES ('__seeded__',?,20)",
                    (peer_name,),
                ).lastrowid
                db.execute("INSERT OR IGNORE INTO activity VALUES (?,'2026-12-01',?)", (pid, peer_xp))
        for u, (unit, skills) in enumerate(UNITS, 1):
            exists = db.execute("SELECT id FROM units WHERE id=?", (u,)).fetchone()
            if exists:
                db.execute("UPDATE units SET title=?, section=1 WHERE id=?", (unit, u))
                continue
            db.execute("INSERT INTO units(id,title,section) VALUES (?,?,1)", (u, unit))
            for title, pairs, spanish, english in skills:
                skill = db.execute(
                    "INSERT INTO skills(unit,title) VALUES (?,?)", (u, title)
                ).lastrowid
                for variant in range(2):
                    lesson = db.execute(
                        "INSERT INTO lessons(skill) VALUES (?)", (skill,)
                    ).lastrowid
                    first, second, third = pairs[variant:] + pairs[:variant]
                    words = english.split()
                    exercises = [
                        (
                            "choice",
                            f"What does “{first[0]}” mean?",
                            [second[1], first[1], third[1]],
                            first[1],
                        ),
                        (
                            "bank",
                            spanish,
                            list(reversed(words)) + ["the", "or"],
                            english,
                        ),
                        (
                            "pairs",
                            "Match the Spanish words to their meanings.",
                            pairs,
                            [p[1] for p in pairs],
                        ),
                        (
                            "blank",
                            f"{second[0]} means “___” in English.",
                            [],
                            second[1],
                        ),
                        ("type", f"Write “{third[1]}” in Spanish.", [], third[0]),
                    ]
                    for kind, prompt, options, answer in exercises:
                        db.execute(
                            "INSERT INTO exercises(lesson,kind,prompt,options,answer) VALUES (?,?,?,?,?)",
                            (
                                lesson,
                                kind,
                                prompt,
                                json.dumps(options),
                                json.dumps(answer),
                            ),
                        )
        next_uid = 11
        for sec_id, sec_units in EXTRA_SECTIONS.items():
            for unit, skills in sec_units:
                u = next_uid
                next_uid += 1
                exists = db.execute("SELECT id FROM units WHERE id=?", (u,)).fetchone()
                if exists:
                    db.execute("UPDATE units SET title=?, section=? WHERE id=?", (unit, sec_id, u))
                    continue
                db.execute("INSERT INTO units(id,title,section) VALUES (?,?,?)", (u, unit, sec_id))
                for title, pairs, spanish, english in skills:
                    skill = db.execute(
                        "INSERT INTO skills(unit,title) VALUES (?,?)", (u, title)
                    ).lastrowid
                    for variant in range(2):
                        lesson = db.execute(
                            "INSERT INTO lessons(skill) VALUES (?)", (skill,)
                        ).lastrowid
                        first, second, third = pairs[variant:] + pairs[:variant]
                        words = english.split()
                        exercises = [
                            ("choice", f"What does “{first[0]}” mean?", [second[1], first[1], third[1]], first[1]),
                            ("bank", spanish, list(reversed(words)) + ["the", "or"], english),
                            ("pairs", "Match the Spanish words to their meanings.", pairs, [p[1] for p in pairs]),
                            ("blank", f"{second[0]} means “___” in English.", [], second[1]),
                            ("type", f"Write “{third[1]}” in Spanish.", [], third[0]),
                        ]
                        for kind, prompt, options, answer in exercises:
                            db.execute(
                                "INSERT INTO exercises(lesson,kind,prompt,options,answer) VALUES (?,?,?,?,?)",
                                (lesson, kind, prompt, json.dumps(options), json.dumps(answer)),
                            )
