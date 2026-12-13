"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Art, api, playTone, speakText } from "./common";
import { useSiteLang } from "./i18n";

const HEAR_OPTIONS = [
  { id: "tinder", label: "Tinder" },
  { id: "youtube", label: "YouTube" },
  { id: "pokemon", label: "Pokémon" },
  { id: "news", label: "News/article/blog" },
  { id: "social", label: "Facebook/Instagram" },
  { id: "friends", label: "Friends/family" },
  { id: "google", label: "Google Search" },
  { id: "tv", label: "TV" },
] as const;

function HearIcon({ id }: { id: (typeof HEAR_OPTIONS)[number]["id"] }) {
  if (id === "tinder") {
    return (
      <svg width="26" height="28" viewBox="0 0 24 28" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="tinder-grad" x1="4" y1="26" x2="20" y2="2" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FD297B" />
            <stop offset="1" stopColor="#FF655B" />
          </linearGradient>
        </defs>
        <path
          d="M9.6 10.6c2.7-1.1 3.2-3.5 2.8-5.9-.1-.4.3-.7.6-.5 4.4 2.3 8.5 6.8 8.5 12.6C21.5 22.8 17 27 11.7 27 6.3 27 2.5 23.1 2.5 17.5c0-3.7 2-7.2 4.3-9.3.3-.3.8-.1.8.4 0 1.4.8 2.4 2 2Z"
          fill="url(#tinder-grad)"
        />
      </svg>
    );
  }
  if (id === "youtube") {
    return (
      <svg width="28" height="22" viewBox="0 0 28 20" fill="none" aria-hidden="true">
        <rect width="28" height="20" rx="5.5" fill="#FF0000" />
        <path d="M11.5 6v8l7-4-7-4Z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (id === "pokemon") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="12.5" fill="#f06a01" />
        <path
          d="M8.5 14.3l3.7 3.7 7.3-7.5"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "news") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="3" y="4" width="18" height="20" rx="3" fill="#DDE6EB" />
        <path d="M21 9h3a1.5 1.5 0 0 1 1.5 1.5v11A2.5 2.5 0 0 1 23 24h-2V9Z" fill="#9FB0B8" />
        <rect x="6" y="7" width="12" height="5" rx="1" fill="#7D919B" />
        <rect x="6" y="14" width="12" height="2" rx="1" fill="#9FB0B8" />
        <rect x="6" y="18" width="9" height="2" rx="1" fill="#9FB0B8" />
      </svg>
    );
  }
  if (id === "social") {
    return (
      <svg width="30" height="28" viewBox="0 0 32 28" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="ig-grad" x1="12" y1="26" x2="29" y2="9" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F58529" />
            <stop offset="0.5" stopColor="#DD2A7B" />
            <stop offset="1" stopColor="#8134AF" />
          </linearGradient>
        </defs>
        <circle cx="11" cy="11" r="9.5" fill="#1877F2" />
        <path
          d="M12.3 19v-6.2h2l.3-2.3h-2.3V9.1c0-.7.2-1.1 1.1-1.1h1.3V6c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.5H8v2.3h1.9V19h2.4Z"
          fill="#FFFFFF"
        />
        <rect x="13" y="10" width="16" height="16" rx="4.5" fill="url(#ig-grad)" stroke="#131F24" strokeWidth="1.5" />
        <circle cx="21" cy="18" r="3.4" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="25.2" cy="13.8" r="1" fill="#FFFFFF" />
      </svg>
    );
  }
  if (id === "friends") {
    return (
      <svg width="28" height="26" viewBox="0 0 30 28" fill="none" aria-hidden="true">
        <circle cx="10.5" cy="9" r="4.5" fill="#FFC800" />
        <path d="M3 22.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5" fill="#1CB0F6" />
        <circle cx="20" cy="11.5" r="4" fill="#8D5524" />
        <path d="M13 24c0-3.4 3.1-5.5 7-5.5s7 2.1 7 5.5" fill="#FF9600" />
      </svg>
    );
  }
  if (id === "google") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h5.9c-.3 1.4-1.1 2.6-2.2 3.4v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.3Z" fill="#4285F4" />
        <path d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.8 0-5.2-1.9-6.1-4.5H2.2v2.9C4 20.6 7.7 23 12 23Z" fill="#bb3301" />
        <path d="M5.9 14.1c-.2-.7-.3-1.4-.3-2.1s.1-1.4.3-2.1V7H2.2C1.4 8.5 1 10.2 1 12s.4 3.5 1.2 5l3.7-2.9Z" fill="#FBBC05" />
        <path d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.1-3.1C17.4 2.1 14.9 1 12 1 7.7 1 4 3.4 2.2 7l3.7 2.9c.9-2.6 3.3-4.5 6.1-4.5Z" fill="#EA4335" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M10 4l4 4 4-4" stroke="#8A9BA8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="3" y="8" width="22" height="15" rx="3.5" fill="#4B5B63" />
      <rect x="5.5" y="10.5" width="13.5" height="10" rx="1.8" fill="#49C0F8" />
      <circle cx="21.8" cy="13" r="1.3" fill="#8A9BA8" />
      <circle cx="21.8" cy="17" r="1.3" fill="#8A9BA8" />
    </svg>
  );
}

const REASON_OPTIONS = [
  { id: "travel", label: "Prepare for travel", icon: "✈️" },
  { id: "education", label: "Support my education", icon: "📖" },
  { id: "career", label: "Boost my career", icon: "💼" },
  { id: "fun", label: "Just for fun", icon: "🎉" },
  { id: "connect", label: "Connect with people", icon: "👥" },
  { id: "productive", label: "Spend time productively", icon: "🧠" },
  { id: "other", label: "Other", icon: "💬" },
];

const LEVEL_OPTIONS = [
  { id: 1, label: "I’m new to Spanish", bars: 1 },
  { id: 2, label: "I know some common words", bars: 2 },
  { id: 3, label: "I can have basic conversations", bars: 3 },
  { id: 4, label: "I can talk about various topics", bars: 4 },
  { id: 5, label: "I can discuss most topics in detail", bars: 4 },
];

const GOAL_OPTIONS = [
  { xp: 10, time: "5 min / day", label: "Casual", words: 25 },
  { xp: 20, time: "10 min / day", label: "Regular", words: 50 },
  { xp: 30, time: "15 min / day", label: "Serious", words: 75 },
  { xp: 50, time: "20 min / day", label: "Intense", words: 100 },
];

function DuoClip({ speaking = false }: { speaking?: boolean }) {
  return (
    <svg
      className={"duoclip" + (speaking ? " speaking" : "")}
      width="86"
      height="86"
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="50" cy="86" rx="28" ry="8" fill="#0D161A" />
      <path
        d="M22 36C18 22 28 14 40 20C46 23 54 23 60 20C72 14 82 22 78 36C82 48 82 68 70 78C58 88 42 88 30 78C18 68 18 48 22 36Z"
        fill="#f06a01"
      />
      <path
        d="M26 42C26 32 36 28 46 34C48 36 52 36 54 34C64 28 74 32 74 42C74 56 64 62 50 60C36 62 26 56 26 42Z"
        fill="#ffa417"
      />
      <ellipse cx="38" cy="44" rx="9" ry="10.5" fill="#FFFFFF" />
      <ellipse cx="62" cy="44" rx="9" ry="10.5" fill="#FFFFFF" />
      <circle cx="39" cy="44" r="4.5" fill="#2D3748" />
      <circle cx="61" cy="44" r="4.5" fill="#2D3748" />
      <circle cx="37.5" cy="42" r="1.6" fill="#FFFFFF" />
      <circle cx="59.5" cy="42" r="1.6" fill="#FFFFFF" />
      <path
        className="duobeak"
        d="M45 53C48 50 52 50 55 53C56 56 53 60 50 60C47 60 44 56 45 53Z"
        fill="#FFC800"
      />
      {/* Clipboard */}
      <rect x="20" y="58" width="22" height="26" rx="4" transform="rotate(-12 20 58)" fill="#D97706" />
      <rect x="24" y="62" width="14" height="18" rx="2" transform="rotate(-12 24 62)" fill="#FDE68A" />
      {/* Pencil */}
      <g transform="translate(66 56) rotate(-32)">
        <rect x="0" y="0" width="8" height="22" rx="2" fill="#FACC15" />
        <rect x="0" y="0" width="8" height="5" rx="1.5" fill="#F472B6" />
        <polygon points="0,22 8,22 4,28" fill="#FDE68A" />
      </g>
    </svg>
  );
}

function CardArt({ kind }: { kind: "cat" | "dad" | "water" | "dog" | "milk" }) {
  if (kind === "cat")
    return (
      <svg width="96" height="96" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <path d="M22 36L28 16L44 30H56L72 16L78 36C84 44 86 64 78 74C70 84 30 84 22 74C14 64 16 44 22 36Z" fill="#A855F7" />
        <path d="M26 52H14M26 60H12M74 52H86M74 60H88" stroke="#7E22CE" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="42" cy="48" rx="4" ry="7" fill="#4C1D95" />
        <ellipse cx="58" cy="48" rx="4" ry="7" fill="#4C1D95" />
        <ellipse cx="50" cy="64" rx="13" ry="9" fill="#FFFFFF" />
        <polygon points="46,59 54,59 50,64" fill="#F472B6" />
      </svg>
    );
  if (kind === "dog")
    return (
      <svg width="96" height="96" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <rect x="22" y="22" width="56" height="58" rx="16" fill="#38BDF8" />
        <rect x="16" y="22" width="16" height="26" rx="8" fill="#0284C7" />
        <rect x="68" y="22" width="16" height="26" rx="8" fill="#0284C7" />
        <circle cx="40" cy="42" r="4" fill="#0F172A" />
        <circle cx="60" cy="42" r="4" fill="#0F172A" />
        {/* Bone */}
        <path d="M32 54C28 54 26 57 26 60C26 63 28 66 32 66H68C72 66 74 63 74 60C74 57 72 54 68 54H32Z" fill="#FFFFFF" />
        <circle cx="30" cy="54" r="6" fill="#FFFFFF" />
        <circle cx="30" cy="66" r="6" fill="#FFFFFF" />
        <circle cx="70" cy="54" r="6" fill="#FFFFFF" />
        <circle cx="70" cy="66" r="6" fill="#FFFFFF" />
        <path d="M46 66C46 72 54 72 54 66Z" fill="#FB7185" />
      </svg>
    );
  if (kind === "milk")
    return (
      <svg width="96" height="96" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <polygon points="24,28 50,28 46,16 28,16" fill="#38BDF8" />
        <rect x="22" y="28" width="30" height="54" rx="4" fill="#0284C7" />
        <rect x="26" y="42" width="22" height="22" rx="3" fill="#FFFFFF" />
        <rect x="58" y="40" width="24" height="42" rx="4" fill="#BAE6FD" />
        <rect x="61" y="50" width="18" height="28" rx="2" fill="#FFFFFF" />
      </svg>
    );
  if (kind === "water")
    return (
      <svg width="96" height="96" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <rect x="40" y="14" width="20" height="10" rx="3" fill="#0284C7" />
        <rect x="33" y="24" width="34" height="60" rx="10" fill="#7DD3FC" />
        <rect x="33" y="46" width="34" height="22" fill="#0EA5E9" />
      </svg>
    );
  return (
    <svg width="96" height="96" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <circle cx="44" cy="40" r="18" fill="#FDBA74" />
      <path d="M26 36C26 22 62 22 62 36H26Z" fill="#FACC15" />
      <rect x="26" y="34" width="36" height="6" fill="#EF4444" />
      <circle cx="38" cy="42" r="3" fill="#1E293B" />
      <circle cx="50" cy="42" r="3" fill="#1E293B" />
      <rect x="28" y="56" width="32" height="24" rx="8" fill="#EF4444" />
      <circle cx="68" cy="66" r="14" fill="#38BDF8" />
      <circle cx="68" cy="54" r="10" fill="#FED7AA" />
    </svg>
  );
}

const MINI_QUESTIONS = [
  {
    prompt: "Which one of these is “cat”?",
    answer: "gato",
    cards: [
      { word: "gato", kind: "cat" as const },
      { word: "papá", kind: "dad" as const },
      { word: "agua", kind: "water" as const },
    ],
  },
  {
    prompt: "Which one of these is “dog”?",
    answer: "perro",
    cards: [
      { word: "perro", kind: "dog" as const },
      { word: "papá", kind: "dad" as const },
      { word: "agua", kind: "water" as const },
    ],
  },
  {
    prompt: "Which one of these is “milk”?",
    answer: "leche",
    cards: [
      { word: "perro", kind: "dog" as const },
      { word: "leche", kind: "milk" as const },
      { word: "gato", kind: "cat" as const },
    ],
  },
];

const PAIR_LEFT = ["cat", "dog", "water", "mom", "milk"];
const PAIR_RIGHT = ["gato", "mamá", "agua", "perro", "leche"];
const PAIR_MAP: Record<string, string> = {
  cat: "gato",
  dog: "perro",
  water: "agua",
  mom: "mamá",
  milk: "leche",
};

const MEANING_QUESTIONS = [
  {
    word: "dad",
    answer: "papá",
    options: ["papá", "leche", "mamá"],
    speaker: "lin" as const,
  },
  {
    word: "cat",
    answer: "gato",
    options: ["agua", "perro", "gato"],
    speaker: "bea" as const,
  },
];

const PLACEMENT_QUESTIONS = [
  {
    word: "Good morning",
    answer: "Buenos días",
    options: ["Buenos días", "Buenas noches", "Hasta luego"],
    speaker: "lin" as const,
  },
  {
    word: "I would like a coffee",
    answer: "Me gustaría un café",
    options: ["Me gustaría un café", "No tengo dinero", "La mesa está libre"],
    speaker: "bea" as const,
  },
  {
    word: "The bill, please",
    answer: "La cuenta, por favor",
    options: ["El pan con queso", "La cuenta, por favor", "Un vaso de agua"],
    speaker: "lin" as const,
  },
  {
    word: "Where is the train station?",
    answer: "¿Dónde está la estación?",
    options: ["¿Cuánto cuesta esto?", "¿Dónde está la estación?", "¿Hablas inglés?"],
    speaker: "bea" as const,
  },
  {
    word: "Nice to meet you",
    answer: "Mucho gusto",
    options: ["Mucho gusto", "Lo siento", "De nada"],
    speaker: "lin" as const,
  },
];

function SpeakerChar({ who }: { who: "lin" | "bea" }) {
  return (
    <Art
      name={who === "bea" ? "bea-tennis.svg" : "zari-gaming.svg"}
      width={92}
      height={108}
      style={{ flexShrink: 0 }}
    />
  );
}

function DuoIntro({ mode }: { mode: "wave" | "party" }) {
  return (
    <svg
      className={"duointro " + mode}
      width="138"
      height="138"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="60" cy="94" rx="38" ry="18" fill="#2B3940" />
      {mode === "wave" ? (
        <g className="duowavewing">
          <path d="M26 56C14 48 12 36 20 34C27 32 34 42 36 52Z" fill="#f06a01" />
        </g>
      ) : (
        <path d="M28 54C17 50 15 41 22 39C28 37 33 44 35 52Z" fill="#f06a01" />
      )}
      {mode === "wave" ? (
        <path d="M90 58C100 62 104 72 96 76C90 79 83 72 82 62Z" fill="#f06a01" />
      ) : (
        <path d="M92 54C103 50 105 41 98 39C92 37 87 44 85 52Z" fill="#f06a01" />
      )}
      <path
        d="M32 36C28 20 40 14 52 20C57 22 63 22 68 20C80 14 92 20 88 36C93 48 92 72 80 82C68 92 52 92 40 82C28 72 27 48 32 36Z"
        fill="#f06a01"
      />
      <path
        d="M36 44C36 33 46 29 56 35C58 37 62 37 64 35C74 29 84 33 84 44C84 60 74 66 60 64C46 66 36 60 36 44Z"
        fill="#ffa417"
      />
      {mode === "wave" ? (
        <>
          <ellipse cx="47" cy="45" rx="10" ry="11.5" fill="#FFFFFF" />
          <ellipse cx="73" cy="45" rx="10" ry="11.5" fill="#FFFFFF" />
          <circle cx="49" cy="45" r="5" fill="#2D3748" />
          <circle cx="75" cy="45" r="5" fill="#2D3748" />
          <circle cx="47" cy="42.5" r="1.8" fill="#FFFFFF" />
          <circle cx="73" cy="42.5" r="1.8" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <ellipse cx="47" cy="45" rx="10" ry="11.5" fill="#FFFFFF" />
          <ellipse cx="73" cy="45" rx="10" ry="11.5" fill="#FFFFFF" />
          <circle cx="47" cy="45" r="7.5" fill="#2D3748" />
          <circle cx="73" cy="45" r="7.5" fill="#2D3748" />
          <path d="M47 38l1.6 4.4L53 44l-4.4 1.6L47 50l-1.6-4.4L41 44l4.4-1.6Z" fill="#FFFFFF" />
          <path d="M73 38l1.6 4.4L79 44l-4.4 1.6L73 50l-1.6-4.4L67 44l4.4-1.6Z" fill="#FFFFFF" />
        </>
      )}
      <path d="M54 55C57 51 63 51 66 55C67 59 64 64 60 64C56 64 53 59 54 55Z" fill="#FF9600" />
      <ellipse cx="60" cy="60" rx="3.2" ry="2.6" fill="#EA4335" />
      <ellipse cx="48" cy="87" rx="6" ry="3.5" fill="#FF9600" />
      <ellipse cx="72" cy="87" rx="6" ry="3.5" fill="#FF9600" />
    </svg>
  );
}

export default function WelcomeFlow({ onExit, theme }: { onExit: () => void; theme: "light" | "dark" }) {
  const router = useRouter();
  const { t } = useSiteLang();
  const [stage, setStage] = useState(-1);
  const [hear, setHear] = useState("");
  const [reason, setReason] = useState("");
  const [level, setLevel] = useState<number>(1);
  const [goal, setGoal] = useState<number>(20);
  const [startMode, setStartMode] = useState("");
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedCard, setSelectedCard] = useState("");
  const [checked, setChecked] = useState<"good" | "bad" | "">("");
  const [streak, setStreak] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [mistakes, setMistakes] = useState(0);
  const [guestBusy, setGuestBusy] = useState(false);
  const [pickedLeft, setPickedLeft] = useState("");
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<string[]>([]);

  useEffect(() => {
    if (stage !== 9) return;
    const t = setTimeout(() => setStage(10), 1900);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage !== 10 || quizIdx === 3) return;
    function onKey(e: KeyboardEvent) {
      if (checked) {
        if (e.key === "Enter") nextQuiz();
        return;
      }
      if (e.key >= "1" && e.key <= "3") {
        if (startMode === "level") {
          const pq = PLACEMENT_QUESTIONS[quizIdx >= 4 ? quizIdx - 1 : quizIdx];
          if (pq) {
            const picked = pq.options[Number(e.key) - 1];
            setSelectedCard(picked);
            speakText(picked, "es-ES");
          }
        } else if (quizIdx < 3) {
          setSelectedCard(MINI_QUESTIONS[quizIdx].cards[Number(e.key) - 1].word);
        } else {
          const picked = MEANING_QUESTIONS[quizIdx - 4].options[Number(e.key) - 1];
          setSelectedCard(picked);
          speakText(picked, "es-ES");
        }
      } else if (e.key === "Enter" && selectedCard) {
        checkCard();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function checkCard() {
    if (!selectedCard) return;
    const expected =
      startMode === "level"
        ? PLACEMENT_QUESTIONS[quizIdx >= 4 ? quizIdx - 1 : quizIdx]?.answer
        : quizIdx < 3
          ? MINI_QUESTIONS[quizIdx].answer
          : MEANING_QUESTIONS[quizIdx - 4].answer;
    const ok = selectedCard === expected;
    setChecked(ok ? "good" : "bad");
    playTone(ok ? "good" : "bad");
    if (ok) setStreak((s) => s + 1);
    else {
      setStreak(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
    }
  }

  function nextQuiz() {
    setSelectedCard("");
    setChecked("");
    if (quizIdx < 5) {
      setQuizIdx(quizIdx + 1);
    } else {
      playTone("win");
      setStage(11);
    }
  }

  function tapLeft(word: string) {
    if (matchedPairs.includes(word) || checked) return;
    setPickedLeft(word);
    speakText(word, "en-US");
  }

  function tapRight(spanish: string) {
    if (!pickedLeft || checked) return;
    speakText(spanish, "es-ES");
    if (PAIR_MAP[pickedLeft] === spanish) {
      const next = [...matchedPairs, pickedLeft];
      setMatchedPairs(next);
      setPickedLeft("");
      playTone("good");
      if (next.length === PAIR_LEFT.length) {
        setStreak((s) => s + 1);
        setChecked("good");
      }
    } else {
      playTone("bad");
      setWrongPair([pickedLeft, spanish]);
      setPickedLeft("");
      setTimeout(() => setWrongPair([]), 450);
    }
  }

  if (stage === 14) {
    return (
      <div className="darkonboard" data-theme={theme}>
        <main className="profilegate">
          <Art name="duo-cheer.svg" className="gateart" />
          <h1>{t.welcome.timeCreateProfile}</h1>
          <p>{t.welcome.createProfileDesc}</p>
          <button
            type="button"
            className="btn blue gatebtn"
            disabled={guestBusy}
            onClick={() => {
              sessionStorage.setItem("zu_goal", String(goal));
              router.push("/signup");
            }}
          >
            {t.welcome.createProfileBtn}
          </button>
          <button
            type="button"
            className="btn gatebtn later"
            disabled={guestBusy}
            onClick={async () => {
              setGuestBusy(true);
              try {
                await api("profile/demo", { name: "Sample learner", goal });
              } catch {
                // fallback to learn if already signed in
              }
              router.push("/learn");
            }}
          >
            {guestBusy ? t.auth.loading : t.welcome.later}
          </button>
        </main>
      </div>
    );
  }

  if (stage === 13) {
    return (
      <div className="darkonboard" data-theme={theme}>
        <main className="celebrate">
          <h1 className="goldhead">{t.welcome.dailyQuestsComplete}</h1>
          <div className="questdone">
            <span className="qbolt">⚡</span>
            <div>
              <b>{t.welcome.earn10Xp}</b>
              <div className="qbar">
                <i style={{ width: "100%" }}>10 / 10</i>
              </div>
            </div>
            <span className="qchest">🧰</span>
          </div>
        </main>
        <footer className="onfoot">
          <div>
            <button
              type="button"
              className="btn skipbtn"
              onClick={() => {
                setQuizIdx(0);
                setStage(10);
              }}
            >
              {t.welcome.reviewLesson}
            </button>
            <button
              type="button"
              className="btn onnext"
              onClick={() => setStage(14)}
            >
              {t.continueBtn}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  if (stage === 12) {
    const scoreFrom = startMode === "level" ? 5 : 1;
    const scoreTo = startMode === "level" ? 6 : 2;
    return (
      <div className="darkonboard" data-theme={theme}>
        <main className="celebrate">
          <div className="scoretop">
            <Art name="flag-es.svg" />
            <b>{scoreFrom}</b>
          </div>
          <div className="scorebar">
            <span>{scoreFrom}</span>
            <div className="onmeter">
              <i style={{ width: startMode === "level" ? "58%" : "22%" }} />
            </div>
            <span>{scoreTo}</span>
          </div>
          <p className="scorecopy">
            {startMode === "level"
              ? t.welcome.scoreAhead
              : t.welcome.scoreRealLife}
          </p>
        </main>
        <footer className="onfoot">
          <div>
            <span />
            <button
              type="button"
              className="btn blue onnextblue"
              onClick={() => setStage(13)}
            >
              {t.continueBtn}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  if (stage === 11) {
    const acc = Math.max(0, Math.round((6 / (6 + mistakes)) * 100));
    return (
      <div className="darkonboard" data-theme={theme}>
        <main className="celebrate">
          <Art name="duo-cheer.svg" className="celeart" />
          <h1 className="goldhead">{t.welcome.lessonComplete}</h1>
          <div className="statcards">
            <div className="scard gold">
              <small>{t.welcome.totalXp}</small>
              <b>⚡ 15</b>
            </div>
            <div className="scard green">
              <small>{t.welcome.amazingStat}</small>
              <b>🎯 {acc}%</b>
            </div>
          </div>
        </main>
        <footer className="onfoot">
          <div>
            <button
              type="button"
              className="btn skipbtn"
              onClick={() => {
                setQuizIdx(0);
                setStage(10);
              }}
            >
              {t.welcome.reviewLesson}
            </button>
            <button
              type="button"
              className="btn onnext"
              onClick={() => setStage(12)}
            >
              {t.continueBtn}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  if (stage === 10) {
    const isPairs = quizIdx === 3;
    const isPlacement = startMode === "level" && !isPairs;
    const isMeaning = !isPlacement && quizIdx >= 4;
    const progressPct = isPairs
      ? 50 + (matchedPairs.length / 5) * 16
      : ((quizIdx + (checked === "good" ? 1 : 0.25)) / 6) * 100;
    const q = !isPlacement && quizIdx < 3 ? MINI_QUESTIONS[quizIdx] : null;
    const mq = isPlacement
      ? PLACEMENT_QUESTIONS[quizIdx >= 4 ? quizIdx - 1 : quizIdx]
      : isMeaning
        ? MEANING_QUESTIONS[quizIdx - 4]
        : null;
    const correctAns = q?.answer || mq?.answer;
    return (
      <div className="darkonboard" data-theme={theme}>
        <header className="onhead">
          <button className="onback" aria-label="Close" onClick={onExit}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </button>
          <div className="onmeterwrap">
            {streak >= 2 && (
              <span className={"streakpill" + (isMeaning ? " gold" : "")}>
                {t.welcome.inARow.replace("{n}", String(streak))}
              </span>
            )}
            <div className={"onmeter" + (isMeaning ? " gold" : "")}>
              <i style={{ width: `${Math.min(100, progressPct)}%` }} />
            </div>
          </div>
          <div className="onhearts">
            <svg width="20" height="18" viewBox="0 0 24 22" fill="#FF4B4B" aria-hidden="true">
              <path d="M12 21S2 14.5 2 7.5A5.5 5.5 0 0 1 12 4.1 5.5 5.5 0 0 1 22 7.5C22 14.5 12 21 12 21Z" />
            </svg>
            <span>{hearts}</span>
          </div>
        </header>

        <main className="minilesson">
          {(isPlacement || isMeaning) && mq ? (
            <>
              <h1>
                {isPlacement
                  ? t.welcome.placementCheck
                  : t.welcome.selectMeaning}
              </h1>
              <div className="duoprompt">
                <SpeakerChar who={mq.speaker} />
                <div className="duobubble">
                  <button
                    type="button"
                    className="speakbtn"
                    aria-label="Play audio"
                    title="Listen"
                    onClick={() => speakText(mq.word, "en-US")}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M11 5L6 9H3v6h3l5 4V5Z" fill="currentColor" />
                      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </button>
                  <span>{mq.word}</span>
                </div>
              </div>
              <div className="on1col">
                {mq.options.map((opt, idx) => {
                  const isSel = selectedCard === opt;
                  const stateCls =
                    checked && isSel
                      ? checked === "good"
                        ? " good"
                        : " bad"
                      : isSel
                        ? " sel"
                        : "";
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={!!checked}
                      className={"meaningopt" + stateCls}
                      onClick={() => {
                        setSelectedCard(opt);
                        speakText(opt, "es-ES");
                      }}
                    >
                      <kbd>{idx + 1}</kbd>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : !isPairs && q ? (
            <>
              <div className="newword">
                <span>✦</span> {t.welcome.newWord}
              </div>
              <h1 style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span>{q.prompt}</span>
                <button
                  type="button"
                  className="speakbtn"
                  aria-label="Play audio"
                  title="Listen"
                  onClick={() => speakText(q.answer, "es-ES")}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M11 5L6 9H3v6h3l5 4V5Z" fill="currentColor" />
                    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </button>
              </h1>
              <div className="cardgrid3">
                {q.cards.map((c, idx) => {
                  const isSel = selectedCard === c.word;
                  const stateCls =
                    checked && isSel
                      ? checked === "good"
                        ? " good"
                        : " bad"
                      : isSel
                        ? " sel"
                        : "";
                  return (
                    <button
                      key={c.word}
                      type="button"
                      disabled={!!checked}
                      className={"piccard" + stateCls}
                      onClick={() => {
                        setSelectedCard(c.word);
                        speakText(c.word, "es-ES");
                      }}
                    >
                      <CardArt kind={c.kind} />
                      <div className="piclabel">
                        <b>{c.word}</b>
                        <kbd>{idx + 1}</kbd>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <h1>{t.welcome.selectPairs}</h1>
              <div className="paircols">
                <div>
                  {PAIR_LEFT.map((w, i) => {
                    const done = matchedPairs.includes(w);
                    const sel = pickedLeft === w;
                    const err = wrongPair[0] === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        disabled={done}
                        className={
                          "pairbtn" +
                          (sel ? " sel" : "") +
                          (done ? " done" : "") +
                          (err ? " bad" : "")
                        }
                        onClick={() => tapLeft(w)}
                      >
                        <kbd>{i + 1}</kbd>
                        <span>{w}</span>
                      </button>
                    );
                  })}
                </div>
                <div>
                  {PAIR_RIGHT.map((w, i) => {
                    const matchedEng = Object.keys(PAIR_MAP).find(
                      (k) => PAIR_MAP[k] === w,
                    );
                    const done = matchedEng
                      ? matchedPairs.includes(matchedEng)
                      : false;
                    const err = wrongPair[1] === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        disabled={done}
                        className={
                          "pairbtn" +
                          (done ? " done" : "") +
                          (err ? " bad" : "")
                        }
                        onClick={() => tapRight(w)}
                      >
                        <kbd>{i === 4 ? 0 : i + 6}</kbd>
                        <span>{w}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </main>

        <footer className={"onfoot" + (checked ? " " + checked : "")}>
          <div>
            {checked ? (
              <div className="onfb">
                <i>{checked === "good" ? "✓" : "×"}</i>
                <div>
                  <b>
                    {checked === "good"
                      ? isPairs
                        ? t.welcome.nicelyDone
                        : quizIdx === 1
                          ? t.welcome.amazing
                          : t.welcome.goodJob
                      : t.welcome.correctAnswerIs.replace("{ans}", String(correctAns))}
                  </b>
                  <small>{t.welcome.feedbackMeta}</small>
                </div>
              </div>
            ) : !isPairs ? (
              <button type="button" className="btn skipbtn" onClick={nextQuiz}>
                {t.welcome.skip}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              className={"btn onnext" + (checked === "bad" ? " red" : "")}
              disabled={!checked && (isPairs ? true : !selectedCard)}
              onClick={checked ? nextQuiz : checkCard}
            >
              {checked ? t.continueBtn : t.welcome.check}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  if (stage === 9) {
    return (
      <div className="darkonboard loadingview" data-theme={theme}>
        <div className="loadcenter">
          <div className="singduo">
            <span className="note n1">♪</span>
            <span className="note n2">♫</span>
            <DuoClip speaking />
          </div>
          <strong>{t.welcome.loading}</strong>
          <p>{t.welcome.largestCommunity}</p>
        </div>
      </div>
    );
  }

  if (stage === -1 || stage === 0) {
    return (
      <div className="darkonboard" data-theme={theme}>
        <main className="speakcenter">
          <div className="topbubble">
            {stage === -1
              ? t.welcome.hiZuo
              : t.welcome.partyStarted}
          </div>
          <DuoIntro mode={stage === -1 ? "wave" : "party"} />
        </main>
        <footer className="onfoot">
          <div>
            <span />
            <button
              type="button"
              className="btn onnext"
              onClick={() => setStage(stage === -1 ? 0 : 1)}
            >
              {t.continueBtn}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  if (stage === 7 || stage === 8) {
    return (
      <div className="darkonboard" data-theme={theme}>
        <main className="speakcenter">
          <div className="topbubble">
            {stage === 7
              ? t.welcome.hardMotivated
              : t.welcome.funLikeGame}
          </div>
          <DuoClip speaking />
        </main>
        <footer className="onfoot">
          <div>
            <span />
            <button
              type="button"
              className="btn onnext"
              onClick={() => setStage(stage === 7 ? 8 : 9)}
            >
              {t.continueBtn}
            </button>
          </div>
        </footer>
      </div>
    );
  }

  const pct = [14, 28, 44, 60, 74, 88][stage - 1] || 14;
  const canContinue =
    (stage === 1 && !!hear) ||
    (stage === 2 && !!reason) ||
    (stage === 3 && !!level) ||
    stage === 4 ||
    (stage === 5 && !!goal) ||
    (stage === 6 && !!startMode);

  const levelBubble =
    level === 1
      ? t.welcome.levelFresh
      : level === 2 || level === 3
        ? t.welcome.levelBuild
        : t.welcome.levelGreat;
  const goalWords =
    GOAL_OPTIONS.find((g) => g.xp === goal)?.words ?? 50;

  const bubbleNode =
    stage === 5 ? (
      <>
        {t.welcome.wordsInWeek.replace("{words}", String(goalWords))}
      </>
    ) : (
      [
        t.welcome.hearTitle,
        t.welcome.reasonTitle,
        levelBubble,
        t.welcome.achieveTitle,
        "",
        t.welcome.bestStart,
      ][stage - 1]
    );

  return (
    <div className="darkonboard" data-theme={theme}>
      <header className="onhead">
        <button
          className="onback"
          aria-label="Go back"
          onClick={() => (stage > 1 ? setStage(stage - 1) : onExit())}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12H5M5 12l6-6M5 12l6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="onmeter" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <i style={{ width: `${pct}%` }} />
        </div>
      </header>

      <main key={stage} className="onbody">
        <div className="duoprompt">
          <DuoClip />
          <div className="duobubble">{bubbleNode}</div>
        </div>

        {stage === 1 && (
          <div className="on2col">
            {HEAR_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={hear === o.id}
                className={"oncard" + (hear === o.id ? " sel" : "")}
                onClick={() => setHear(o.id)}
              >
                <span className="onicon">
                  <HearIcon id={o.id} />
                </span>
                <b>{t.welcome.hear[o.id] || o.label}</b>
              </button>
            ))}
          </div>
        )}

        {stage === 2 && (
          <div className="on2col">
            {REASON_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={reason === o.id}
                className={"oncard" + (reason === o.id ? " sel" : "")}
                onClick={() => setReason(o.id)}
              >
                <span className="onicon">{o.icon}</span>
                <b>{t.welcome.reasons[o.id] || o.label}</b>
              </button>
            ))}
          </div>
        )}

        {stage === 3 && (
          <div className="on1col">
            {LEVEL_OPTIONS.map((o, idx) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={level === o.id}
                className={"oncard" + (level === o.id ? " sel" : "")}
                onClick={() => setLevel(o.id)}
              >
                <span className="bars">
                  {[1, 2, 3, 4].map((b) => (
                    <i
                      key={b}
                      style={{ height: 6 + b * 4 }}
                      className={b <= o.bars ? "lit" : undefined}
                    />
                  ))}
                </span>
                <b>{t.welcome.levels[idx] || o.label}</b>
              </button>
            ))}
          </div>
        )}

        {stage === 4 && (
          <div className="achieve">
            <div>
              <span className="achicon">💬</span>
              <div>
                <b>{t.welcome.achieve1Title}</b>
                <p>{t.welcome.achieve1Desc}</p>
              </div>
            </div>
            <div>
              <span className="achicon">📘</span>
              <div>
                <b>{t.welcome.achieve2Title}</b>
                <p>{t.welcome.achieve2Desc}</p>
              </div>
            </div>
            <div>
              <span className="achicon">⏱️</span>
              <div>
                <b>{t.welcome.achieve3Title}</b>
                <p>{t.welcome.achieve3Desc}</p>
              </div>
            </div>
          </div>
        )}

        {stage === 5 && (
          <div className="on1col">
            {GOAL_OPTIONS.map((o, idx) => (
              <button
                key={o.xp}
                type="button"
                aria-pressed={goal === o.xp}
                className={"oncard goalrow" + (goal === o.xp ? " sel" : "")}
                onClick={() => setGoal(o.xp)}
              >
                <b>{t.welcome.goals[idx]?.[0] || o.time}</b>
                <span>{t.welcome.goals[idx]?.[1] || o.label}</span>
              </button>
            ))}
          </div>
        )}

        {stage === 6 && (
          <div className="on1col">
            <button
              type="button"
              aria-pressed={startMode === "scratch"}
              className={"oncard big" + (startMode === "scratch" ? " sel" : "")}
              onClick={() => setStartMode("scratch")}
            >
              <span className="bookicon">1</span>
              <div>
                <b>{t.welcome.startScratch}</b>
                <p>{t.welcome.startScratchDesc}</p>
              </div>
            </button>
            <button
              type="button"
              aria-pressed={startMode === "level"}
              className={"oncard big" + (startMode === "level" ? " sel" : "")}
              onClick={() => setStartMode("level")}
            >
              <span className="compassicon">🧭</span>
              <div>
                <b>{t.welcome.findLevel}</b>
                <p>{t.welcome.findLevelDesc}</p>
              </div>
            </button>
          </div>
        )}
      </main>

      <footer className="onfoot">
        <div>
          <span />
          <button
            type="button"
            className="btn onnext"
            disabled={!canContinue}
            onClick={() => setStage(stage + 1)}
          >
            {t.continueBtn}
          </button>
        </div>
      </footer>
    </div>
  );
}
