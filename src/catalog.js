import { extra } from "./extension.js";
export const meanings =
  "Buenos días|Muchas gracias|Hasta mañana|¿Cómo está usted?|Me llamo Ana|Mucho gusto|Por favor|Lo siento|Buenas noches (al dormir)|Hasta luego|Quiero agua|¿Cuánto cuesta?|¿Dónde está la estación?|Necesito ayuda|No entiendo|¿Puede repetirlo?|Tengo hambre|Un café, por favor|¿Qué hora es?|Me gustaría reservar una mesa".split(
    "|",
  );
meanings.push(...extra.es.split("|"));
const rows = [
  [
    "en-GB",
    "Inglés",
    "Good morning|Thank you very much|See you tomorrow|How are you?|My name is Ana|Nice to meet you|Please|I'm sorry|Good night|See you later|I want water|How much is it?|Where is the station?|I need help|I don't understand|Could you say that again?|I'm hungry|A coffee, please|What time is it?|I'd like to book a table",
  ],
  [
    "fr-FR",
    "Francés",
    "Bonjour|Merci beaucoup|À demain|Comment allez-vous ?|Je m'appelle Ana|Enchanté|S'il vous plaît|Je suis désolé|Bonne nuit|À plus tard|Je veux de l'eau|Combien ça coûte ?|Où est la gare ?|J'ai besoin d'aide|Je ne comprends pas|Pouvez-vous répéter ?|J'ai faim|Un café, s'il vous plaît|Quelle heure est-il ?|Je voudrais réserver une table",
  ],
  [
    "de-DE",
    "Alemán",
    "Guten Morgen|Vielen Dank|Bis morgen|Wie geht es Ihnen?|Ich heiße Ana|Freut mich|Bitte|Es tut mir leid|Gute Nacht|Bis später|Ich möchte Wasser|Wie viel kostet das?|Wo ist der Bahnhof?|Ich brauche Hilfe|Ich verstehe nicht|Können Sie das wiederholen?|Ich habe Hunger|Einen Kaffee, bitte|Wie spät ist es?|Ich möchte einen Tisch reservieren",
  ],
  [
    "it-IT",
    "Italiano",
    "Buongiorno|Grazie mille|A domani|Come sta?|Mi chiamo Ana|Piacere|Per favore|Mi dispiace|Buonanotte|A dopo|Voglio dell'acqua|Quanto costa?|Dov'è la stazione?|Ho bisogno di aiuto|Non capisco|Può ripetere?|Ho fame|Un caffè, per favore|Che ore sono?|Vorrei prenotare un tavolo",
  ],
  [
    "pt-BR",
    "Portugués",
    "Bom dia|Muito obrigado|Até amanhã|Como o senhor está?|Meu nome é Ana|Prazer|Por favor|Desculpe|Boa noite|Até logo|Quero água|Quanto custa?|Onde fica a estação?|Preciso de ajuda|Não entendo|Pode repetir?|Estou com fome|Um café, por favor|Que horas são?|Gostaria de reservar uma mesa",
  ],
  [
    "ja-JP",
    "Japonés",
    "おはようございます|どうもありがとうございます|また明日|お元気ですか|アナと申します|はじめまして|お願いします|ごめんなさい|おやすみなさい|また後で|水が欲しいです|いくらですか|駅はどこですか|助けが必要です|わかりません|もう一度言ってくださいませんか|お腹が空きました|コーヒーを一杯お願いします|今何時ですか|席を予約したいです",
  ],
  [
    "ko-KR",
    "Coreano",
    "좋은 아침입니다|정말 감사합니다|내일 봐요|잘 지내세요?|제 이름은 아나입니다|만나서 반갑습니다|부탁합니다|죄송합니다|안녕히 주무세요|나중에 봐요|물이 마시고 싶어요|얼마예요?|역이 어디예요?|도움이 필요해요|이해가 안 돼요|다시 말씀해 주시겠어요?|배가 고파요|커피 한 잔 주세요|몇 시예요?|테이블을 예약하고 싶어요",
  ],
  [
    "zh-CN",
    "Chino",
    "早上好|非常感谢|明天见|您好吗？|我叫安娜|很高兴认识您|拜托了|对不起|晚安|回头见|我想喝水|多少钱？|车站在哪里？|我需要帮助|我不明白|您能再说一遍吗？|我饿了|请给我一杯咖啡|现在几点？|我想订一张桌子",
  ],
];
export const courses = rows.map(([lang, name, text]) => ({
  lang,
  name,
  code: lang.slice(3),
  words: [...text.split("|"), ...extra[lang.slice(0, 2)].split("|")],
}));
export const units = [
  "Saludos y presentaciones",
  "De viaje y en el café",
  "Familia y rutina",
  "En el hotel",
];
export const categories = [
  "Dudas gramaticales",
  "Intercambio de idiomas",
  "Pronunciación",
  "Cultura y viajes",
  "Recursos y libros",
];
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function nextQuestion(history, test, unit) {
  const pool = range(test ? 20 : 10)
    .map((i) => i + unit * 10)
    .filter((i) => !history.some((h) => h.id === i));
  const id = test && history.at(-1)?.ok ? pool.at(-1) : pool[0];
  return {
    id,
    choices: shuffle([
      id,
      ...shuffle(
        range(test ? 20 : meanings.length).filter((i) => i !== id),
      ).slice(0, 3),
    ]),
  };
}
