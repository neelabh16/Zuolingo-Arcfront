export type GuidebookPhrase = {
  es: string;
  en: string;
};

export type GuidebookTip = {
  title: string;
  bodyParts: { text: string; highlight?: boolean }[];
  headers: [string, string];
  rows: [string, string][];
  examples: {
    parts: { text: string; highlight?: boolean }[];
    es: string;
    en: string;
  }[];
};

export type GuidebookData = {
  phrases: GuidebookPhrase[];
  tip: GuidebookTip;
};

export const GUIDEBOOKS: Record<number, GuidebookData> = {
  1: {
    phrases: [
      { es: "Un vaso de agua, por favor.", en: "A glass of water, please." },
      { es: "Hola, quiero un té con azúcar.", en: "Hello, I want a tea with sugar." },
      { es: "Quiero un helado y un vaso de agua.", en: "I want an ice cream and a glass of water." },
      { es: "¿Un café o un té?", en: "A coffee or a tea?" },
      { es: "Un sándwich y un café, por favor.", en: "A sandwich and a coffee, please." },
    ],
    tip: {
      title: "Conjunctions: y & o",
      bodyParts: [
        { text: "Spanish uses " },
        { text: "y", highlight: true },
        { text: " (and) and " },
        { text: "o", highlight: true },
        { text: " (or) to connect words, just like in English." },
      ],
      headers: ["Spanish", "English"],
      rows: [
        ["y", "and"],
        ["o", "or"],
      ],
      examples: [
        {
          es: "Un café y un helado.",
          en: "A coffee and an ice cream.",
          parts: [
            { text: "Un café " },
            { text: "y", highlight: true },
            { text: " un helado." },
          ],
        },
        {
          es: "¿Un café o un té?",
          en: "A coffee or a tea?",
          parts: [
            { text: "¿Un café " },
            { text: "o", highlight: true },
            { text: " un té?" },
          ],
        },
      ],
    },
  },
  2: {
    phrases: [
      { es: "¡Buenos días! ¿Cómo estás?", en: "Good morning! How are you?" },
      { es: "Mucho gusto, me llamo Ana.", en: "Nice to meet you, my name is Ana." },
      { es: "Estoy bien, gracias. ¿Y tú?", en: "I’m good, thank you. And you?" },
      { es: "Hasta luego, amigo.", en: "See you later, friend." },
      { es: "Buenas noches, adiós.", en: "Good night, goodbye." },
    ],
    tip: {
      title: "Greetings & Polite Phrases",
      bodyParts: [
        { text: "Use " },
        { text: "Buenos días", highlight: true },
        { text: " in the morning and " },
        { text: "Buenas noches", highlight: true },
        { text: " at night." },
      ],
      headers: ["Spanish", "English"],
      rows: [
        ["Buenos días", "Good morning"],
        ["Buenas tardes", "Good afternoon"],
        ["Buenas noches", "Good evening / night"],
      ],
      examples: [
        {
          es: "Buenos días, señora.",
          en: "Good morning, ma’am.",
          parts: [{ text: "Buenos días", highlight: true }, { text: ", señora." }],
        },
        {
          es: "Buenas noches, hasta mañana.",
          en: "Good night, see you tomorrow.",
          parts: [{ text: "Buenas noches", highlight: true }, { text: ", hasta mañana." }],
        },
      ],
    },
  },
  3: {
    phrases: [
      { es: "Mi hermana vive en Madrid.", en: "My sister lives in Madrid." },
      { es: "Tengo un perro y dos gatos.", en: "I have a dog and two cats." },
      { es: "Mi madre es muy amable.", en: "My mother is very kind." },
      { es: "Mi padre trabaja en una oficina.", en: "My father works in an office." },
    ],
    tip: {
      title: "Possessives: mi & mis",
      bodyParts: [
        { text: "In Spanish, " },
        { text: "mi", highlight: true },
        { text: " means “my” for singular nouns, and " },
        { text: "mis", highlight: true },
        { text: " is used for plural nouns." },
      ],
      headers: ["Spanish", "English"],
      rows: [
        ["mi hermano", "my brother"],
        ["mis hermanos", "my brothers / siblings"],
      ],
      examples: [
        {
          es: "Mi madre habla español.",
          en: "My mother speaks Spanish.",
          parts: [{ text: "Mi", highlight: true }, { text: " madre habla español." }],
        },
        {
          es: "Mis gatos duermen mucho.",
          en: "My cats sleep a lot.",
          parts: [{ text: "Mis", highlight: true }, { text: " gatos duermen mucho." }],
        },
      ],
    },
  },
};

export function getGuidebook(unitId: number, unitTitle?: string): GuidebookData {
  if (GUIDEBOOKS[unitId]) return GUIDEBOOKS[unitId];
  return {
    phrases: [
      { es: "Hola, ¿cómo estás hoy?", en: "Hello, how are you today?" },
      { es: "Quiero practicar español todos los días.", en: "I want to practice Spanish every day." },
      { es: "¿Puedes repetir eso, por favor?", en: "Can you repeat that, please?" },
      { es: "Muchas gracias por tu ayuda.", en: "Thank you very much for your help." },
    ],
    tip: {
      title: unitTitle ? `Key concepts: ${unitTitle}` : `Unit ${unitId} Grammar Tip`,
      bodyParts: [
        { text: "Spanish nouns have grammatical gender: " },
        { text: "el", highlight: true },
        { text: " (masculine) and " },
        { text: "la", highlight: true },
        { text: " (feminine)." },
      ],
      headers: ["Spanish", "English"],
      rows: [
        ["el", "the (masculine)"],
        ["la", "the (feminine)"],
      ],
      examples: [
        {
          es: "El libro está en la mesa.",
          en: "The book is on the table.",
          parts: [
            { text: "El", highlight: true },
            { text: " libro está en " },
            { text: "la", highlight: true },
            { text: " mesa." },
          ],
        },
      ],
    },
  };
}
