// Public homepage display names, sampled from national or regional name-frequency lists.
export const HOME_NAMES = [
  // Türkiye · TÜİK, 2025 population and birth-name tables
  "Fatma", "Ayşe", "Emine", "Hatice", "Zeynep", "Elif", "Meryem",
  "Merve", "Zehra", "Esra", "Özlem", "Büşra", "Yasemin", "Melek",
  "Hülya", "Kübra", "Sultan", "Dilek", "Leyla", "Rabia", "Songül",
  "Aysel", "Tuğba", "Sevim", "Hacer", "Yağmur", "Fadime", "Aynur",
  "Havva", "Ayşegül", "Alya", "Defne", "Gökçe", "Sare", "Asel",
  "Umay", "Asya", "Elisa", "İnci", "Duru", "Zümra", "Mihra",
  "Miray", "Lina", "Eflin", "Güneş", "Ela", "Eylül", "Ada",
  "Ceylin", "Arya", "İpek", "Doğa", "Nehir", "Mira", "İkra",
  "Masal",
  // United States · SSA, 1990s and 2024
  "Jessica", "Ashley", "Emily", "Sarah", "Samantha", "Amanda", "Brittany",
  "Elizabeth", "Taylor", "Megan", "Hannah", "Kayla", "Lauren", "Stephanie",
  "Rachel", "Jennifer", "Nicole", "Alexis", "Victoria", "Amber", "Alyssa",
  "Courtney", "Rebecca", "Danielle", "Jasmine", "Brianna", "Katherine", "Alexandra",
  "Madison", "Morgan", "Melissa", "Michelle", "Kelsey", "Chelsea", "Anna",
  "Kimberly", "Tiffany", "Olivia", "Mary", "Christina", "Allison", "Abigail",
  "Sara", "Shelby", "Heather", "Haley", "Maria", "Kaitlyn", "Laura",
  "Erin", "Amelia", "Charlotte", "Mia", "Sophia", "Isabella", "Evelyn",
  "Ava", "Sofia",
  // France · Insee, 2024
  "Louise", "Jade", "Ambre", "Alba", "Emma", "Alma", "Romy",
  "Rose", "Alice",
  // Brazil · IBGE census
  "Ana", "Francisca", "Antônia", "Adriana", "Juliana", "Márcia", "Fernanda",
  "Patrícia", "Aline", "Vitória",
  // Spain · INE, resident names
  "María Carmen", "María", "Carmen", "Ana María",
  // Pakistan · Forebears, Punjab name frequencies
  "Fatima", "Sakina", "Shazia", "Rukhsana", "Samina", "Zubaida", "Zainab",
  "Nasreen", "Razia", "Shahnaz", "Parveen", "Aisha", "Noor",
  // Israel · CBS and Population and Immigration Authority, 2023–2024
  "Maryam", "Tamar", "Maya", "Yael", "Libi", "Noa", "Ayala",
  "Lia",
  // South Africa · Stats SA, 2024
  "Onalerona", "Zanokuhle", "Melokuhle", "Lethabo", "Nkanyezi", "Lesedi",
];

const key = value => String(value || '').trim().normalize('NFC').toLocaleLowerCase('tr');
const pool = new Set(HOME_NAMES);

// The admin record and source events retain their own title. The panel also shows the homepage name beside its source title.
export function homeDisplayNames(db, cards, rotate = false) {
  const read = () => new Map(db.prepare('SELECT profile_id, name FROM home_display_names').all()
    .map(row => [row.profile_id, row.name]));
  let stored = read();
  const valid = (card, name) => pool.has(name) && key(name) !== key(card.title) && key(name) !== key(card.name);
  const unique = cards.length <= HOME_NAMES.length;
  const current = cards.map(card => stored.get(card._id));
  if (!rotate && cards.every((card, i) => valid(card, current[i])) &&
      (!unique || new Set(current).size === current.length)) return stored;

  const ownTransaction = !db.isTransaction;
  if (ownTransaction) db.exec('BEGIN IMMEDIATE');
  try {
    stored = read();
    const bag = [...HOME_NAMES];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const usage = new Map(), pending = [];
    const count = name => usage.get(name) || 0;
    for (const card of cards) {
      const previous = stored.get(card._id);
      if (!rotate && valid(card, previous) && (!unique || !count(previous))) {
        usage.set(previous, count(previous) + 1);
      } else {
        pending.push(card);
      }
    }
    const put = db.prepare('INSERT OR REPLACE INTO home_display_names(profile_id,name) VALUES(?,?)');
    for (const card of pending) {
      const previous = stored.get(card._id);
      let best;
      for (const name of bag) {
        if (name === previous || !valid(card,name)) continue;
        if (!best || count(name) < count(best)) best = name;
        if (count(best) === 0) break;
      }
      if (!best) throw new Error('No available homepage name');
      put.run(card._id, best);
      stored.set(card._id, best);
      usage.set(best, count(best) + 1);
    }
    if (ownTransaction) db.exec('COMMIT');
    return stored;
  } catch (error) {
    if (ownTransaction) db.exec('ROLLBACK');
    throw error;
  }
}
