import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, like, and, gte, lte, or, desc } from "drizzle-orm";
import { vendors, searches, chatMessages, type Vendor, type InsertVendor, type Search, type InsertSearch, type ChatMessage, type InsertChatMessage } from "@shared/schema";

const sqlite = new Database("data.db");
export const db = drizzle(sqlite);

// Initialize tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    city TEXT NOT NULL,
    description TEXT NOT NULL,
    price_min INTEGER NOT NULL,
    price_max INTEGER NOT NULL,
    price_category TEXT NOT NULL,
    rating REAL NOT NULL,
    review_count INTEGER NOT NULL,
    visit_count INTEGER NOT NULL,
    phone TEXT,
    email TEXT,
    website TEXT,
    instagram TEXT,
    image_url TEXT NOT NULL,
    tags TEXT NOT NULL,
    featured INTEGER DEFAULT 0
  );
  
  CREATE TABLE IF NOT EXISTS searches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    city TEXT,
    budget TEXT,
    guest_count INTEGER,
    wedding_date TEXT,
    categories TEXT,
    created_at TEXT NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

export interface IStorage {
  // Vendors
  getVendors(filters?: { city?: string; category?: string; priceCategory?: string; minRating?: number }): Vendor[];
  getVendorById(id: number): Vendor | undefined;
  createVendor(vendor: InsertVendor): Vendor;
  getFeaturedVendors(): Vendor[];
  
  // Searches
  createSearch(search: InsertSearch): Search;
  
  // Chat
  getChatMessages(sessionId: string): ChatMessage[];
  createChatMessage(message: InsertChatMessage): ChatMessage;
}

export class SQLiteStorage implements IStorage {
  getVendors(filters?: { city?: string; category?: string; priceCategory?: string; minRating?: number }): Vendor[] {
    let query = db.select().from(vendors);
    const conditions = [];
    
    if (filters?.city && filters.city !== 'all') {
      conditions.push(like(vendors.city, `%${filters.city}%`));
    }
    if (filters?.category && filters.category !== 'all') {
      conditions.push(eq(vendors.category, filters.category));
    }
    if (filters?.priceCategory && filters.priceCategory !== 'all') {
      conditions.push(eq(vendors.priceCategory, filters.priceCategory));
    }
    if (filters?.minRating) {
      conditions.push(gte(vendors.rating, filters.minRating));
    }
    
    if (conditions.length > 0) {
      return db.select().from(vendors).where(and(...conditions)).all();
    }
    return db.select().from(vendors).all();
  }
  
  getVendorById(id: number): Vendor | undefined {
    return db.select().from(vendors).where(eq(vendors.id, id)).get();
  }
  
  createVendor(vendor: InsertVendor): Vendor {
    return db.insert(vendors).values(vendor).returning().get();
  }
  
  getFeaturedVendors(): Vendor[] {
    return db.select().from(vendors).where(eq(vendors.featured, true)).all();
  }
  
  createSearch(search: InsertSearch): Search {
    return db.insert(searches).values(search).returning().get();
  }
  
  getChatMessages(sessionId: string): ChatMessage[] {
    return db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId)).all();
  }
  
  createChatMessage(message: InsertChatMessage): ChatMessage {
    return db.insert(chatMessages).values(message).returning().get();
  }
}

export const storage = new SQLiteStorage();

// Seed data if vendors table is empty
function seedVendors() {
  const existing = db.select().from(vendors).all();
  if (existing.length > 0) return;
  
  const vendorData: InsertVendor[] = [
    // ВЕДУЩИЕ
    {
      name: "Алексей Романов",
      category: "host",
      city: "Москва",
      description: "Профессиональный ведущий с 12-летним опытом проведения свадебных торжеств. Создаёт тёплую и радостную атмосферу, подбирает программу индивидуально для каждой пары.",
      priceMin: 35000,
      priceMax: 80000,
      priceCategory: "mid",
      rating: 4.9,
      reviewCount: 287,
      visitCount: 12400,
      phone: "+7 (916) 234-56-78",
      email: "romanov@wedding.ru",
      instagram: "@romanov_wedding",
      imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["ведущий", "тамада", "шоу-программа", "конкурсы", "юмор"]),
      featured: true,
    },
    {
      name: "Мария Светлова",
      category: "host",
      city: "Санкт-Петербург",
      description: "Элегантный и утончённый ведущий свадебных церемоний в европейском стиле. Специализируется на камерных торжествах и выездных регистрациях.",
      priceMin: 25000,
      priceMax: 55000,
      priceCategory: "mid",
      rating: 4.8,
      reviewCount: 193,
      visitCount: 8900,
      phone: "+7 (812) 765-43-21",
      email: "svetlova@spb-wedding.ru",
      instagram: "@svetlova_host",
      imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["ведущий", "выездная регистрация", "камерная свадьба", "европейский стиль"]),
      featured: false,
    },
    {
      name: "Дмитрий Праздник",
      category: "host",
      city: "Москва",
      description: "Харизматичный ведущий с собственной шоу-группой. Организует грандиозные свадьбы на 100+ гостей с шоу-программой, фаер-шоу и живой музыкой.",
      priceMin: 80000,
      priceMax: 200000,
      priceCategory: "premium",
      rating: 4.7,
      reviewCount: 156,
      visitCount: 21000,
      phone: "+7 (985) 111-22-33",
      email: "dmitry@prazdnik.pro",
      instagram: "@prazdnik_pro",
      imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["ведущий", "шоу-группа", "фаер-шоу", "живая музыка", "масштабная свадьба"]),
      featured: true,
    },
    
    // ФЛОРИСТЫ
    {
      name: "Цветочная студия «Ла Роза»",
      category: "florist",
      city: "Москва",
      description: "Авторские свадебные букеты и декор из свежих цветов. Работаем с итальянскими и голландскими поставщиками. Создаём флористические истории для каждой пары.",
      priceMin: 15000,
      priceMax: 120000,
      priceCategory: "premium",
      rating: 4.9,
      reviewCount: 412,
      visitCount: 18500,
      phone: "+7 (495) 333-44-55",
      email: "info@larosa-flowers.ru",
      website: "larosa-flowers.ru",
      instagram: "@larosa_wedding",
      imageUrl: "https://images.unsplash.com/photo-1487530811015-780df3001fd2?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["флорист", "букет невесты", "декор зала", "живые цветы", "пионы", "розы"]),
      featured: true,
    },
    {
      name: "Студия «Флора»",
      category: "florist",
      city: "Санкт-Петербург",
      description: "Свадебная флористика в скандинавском и бохо-стиле. Специализируемся на природных, экологичных и нежных композициях из полевых и садовых цветов.",
      priceMin: 8000,
      priceMax: 60000,
      priceCategory: "mid",
      rating: 4.7,
      reviewCount: 231,
      visitCount: 9200,
      phone: "+7 (812) 555-66-77",
      email: "flora@spb.ru",
      instagram: "@flora_spb_wedding",
      imageUrl: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["флорист", "бохо", "скандинавский стиль", "полевые цветы", "эко-декор"]),
      featured: false,
    },
    {
      name: "Цветочный маркет «Ромашка»",
      category: "florist",
      city: "Казань",
      description: "Доступная свадебная флористика без потери качества. Готовые пакеты для экономных пар: букет + бутоньерка + оформление 3-х столов.",
      priceMin: 5000,
      priceMax: 30000,
      priceCategory: "budget",
      rating: 4.5,
      reviewCount: 89,
      visitCount: 4300,
      phone: "+7 (843) 222-33-44",
      email: "romashka@kazan-flowers.ru",
      instagram: "@romashka_kazan",
      imageUrl: "https://images.unsplash.com/photo-1490750967868-88df5691cc3a?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["флорист", "доступные цены", "пакеты", "бюджетный вариант"]),
      featured: false,
    },
    
    // СВАДЕБНЫЕ ПЛАТЬЯ
    {
      name: "Салон «Белая Мечта»",
      category: "dress",
      city: "Москва",
      description: "Эксклюзивные свадебные платья от ведущих европейских и российских дизайнеров. Индивидуальный пошив и возможность аренды. Профессиональные стилисты помогут создать образ мечты.",
      priceMin: 25000,
      priceMax: 350000,
      priceCategory: "luxury",
      rating: 4.9,
      reviewCount: 534,
      visitCount: 28000,
      phone: "+7 (495) 777-88-99",
      email: "dream@belaya-mechta.ru",
      website: "belaya-mechta.ru",
      instagram: "@belaya_mechta_salon",
      imageUrl: "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["свадебное платье", "эксклюзив", "дизайнерское платье", "индивидуальный пошив", "аренда"]),
      featured: true,
    },
    {
      name: "Свадебный магазин «Мода Невесты»",
      category: "dress",
      city: "Санкт-Петербург",
      description: "Большой выбор свадебных платьев на любой вкус и бюджет. Более 500 моделей в наличии. Бесплатный подбор и примерка.",
      priceMin: 12000,
      priceMax: 90000,
      priceCategory: "mid",
      rating: 4.6,
      reviewCount: 318,
      visitCount: 15600,
      phone: "+7 (812) 444-55-66",
      email: "info@moda-nevesty.ru",
      website: "moda-nevesty.ru",
      instagram: "@moda_nevesty_spb",
      imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["свадебное платье", "большой выбор", "примерка", "среднего класса"]),
      featured: false,
    },
    
    // ОРГАНИЗАТОРЫ
    {
      name: "Агентство «Любовь и Счастье»",
      category: "organizer",
      city: "Москва",
      description: "Полная организация свадьбы под ключ. Берём на себя всё: от выбора площадки до координации в день торжества. 15 лет опыта, более 800 реализованных свадеб.",
      priceMin: 150000,
      priceMax: 800000,
      priceCategory: "premium",
      rating: 4.9,
      reviewCount: 678,
      visitCount: 45000,
      phone: "+7 (495) 100-20-30",
      email: "hello@love-happy.ru",
      website: "love-happy.ru",
      instagram: "@love_happy_wedding",
      imageUrl: "https://images.unsplash.com/photo-1519741347686-c1e0aadf4611?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["организатор", "под ключ", "координация", "полная организация", "15 лет опыта"]),
      featured: true,
    },
    {
      name: "Свадебное бюро «Вместе»",
      category: "organizer",
      city: "Санкт-Петербург",
      description: "Помогаем спланировать свадьбу от А до Я с учётом вашего бюджета. Пакеты услуг от консультации до полной координации мероприятия.",
      priceMin: 40000,
      priceMax: 300000,
      priceCategory: "mid",
      rating: 4.7,
      reviewCount: 245,
      visitCount: 13200,
      phone: "+7 (812) 999-88-77",
      email: "vmeste@spb-wedding.ru",
      instagram: "@vmeste_wedding",
      imageUrl: "https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["организатор", "планирование", "координация", "разные бюджеты"]),
      featured: false,
    },
    
    // РЕСТОРАНЫ И ПЛОЩАДКИ
    {
      name: "Банкетный зал «Империал»",
      category: "venue",
      city: "Москва",
      description: "Роскошный банкетный зал в центре Москвы вместимостью до 250 гостей. Авторская кухня, собственный кейтеринг, панорамный вид на город. Звёздный уровень обслуживания.",
      priceMin: 200000,
      priceMax: 1500000,
      priceCategory: "luxury",
      rating: 4.8,
      reviewCount: 189,
      visitCount: 32000,
      phone: "+7 (495) 500-60-70",
      email: "banket@imperial-hall.ru",
      website: "imperial-hall.ru",
      instagram: "@imperial_wedding_hall",
      imageUrl: "https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["площадка", "банкет", "ресторан", "люкс", "панорамный вид", "250 гостей"]),
      featured: true,
    },
    {
      name: "Ресторан «Лесная Сказка»",
      category: "venue",
      city: "Москва",
      description: "Уютный ресторан с живописным видом на лес. Для свадеб до 80 гостей. Собственная беседка для выездной регистрации, зимний сад. Домашняя атмосфера.",
      priceMin: 60000,
      priceMax: 250000,
      priceCategory: "mid",
      rating: 4.7,
      reviewCount: 143,
      visitCount: 9800,
      phone: "+7 (495) 212-34-56",
      email: "skazka@forest-resto.ru",
      instagram: "@lesnaya_skazka_resto",
      imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["ресторан", "площадка", "природа", "лес", "80 гостей", "беседка"]),
      featured: false,
    },
    {
      name: "Event-пространство «Лофт 16»",
      category: "venue",
      city: "Санкт-Петербург",
      description: "Современное лофт-пространство на Васильевском острове. Для стильных свадеб в urban-формате. Вместимость до 150 гостей, гибкая планировка.",
      priceMin: 80000,
      priceMax: 350000,
      priceCategory: "mid",
      rating: 4.6,
      reviewCount: 97,
      visitCount: 11500,
      phone: "+7 (812) 160-16-16",
      email: "loft@loft16.ru",
      website: "loft16.ru",
      instagram: "@loft16_spb",
      imageUrl: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["площадка", "лофт", "современный стиль", "urban", "150 гостей"]),
      featured: false,
    },
    
    // ТОРТЫ
    {
      name: "Кондитерская «Сладкий День»",
      category: "cake",
      city: "Москва",
      description: "Авторские свадебные торты ручной работы. Любые размеры, вкусы и дизайны. Работаем с самыми смелыми идеями невест. Пробные дегустации по записи.",
      priceMin: 8000,
      priceMax: 85000,
      priceCategory: "mid",
      rating: 4.9,
      reviewCount: 567,
      visitCount: 22000,
      phone: "+7 (495) 700-80-90",
      email: "cake@sweet-day.ru",
      website: "sweet-day.ru",
      instagram: "@sweet_day_cake",
      imageUrl: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["торт", "свадебный торт", "авторский", "ручная работа", "дегустация"]),
      featured: true,
    },
    {
      name: "Пекарня «Нежность»",
      category: "cake",
      city: "Санкт-Петербург",
      description: "Натуральные свадебные торты без красителей и консервантов. Специализируемся на нежных муссовых и бисквитных тортах с живыми цветами.",
      priceMin: 5000,
      priceMax: 45000,
      priceCategory: "budget",
      rating: 4.8,
      reviewCount: 289,
      visitCount: 14300,
      phone: "+7 (812) 321-43-21",
      email: "neznost@pekarna.ru",
      instagram: "@neznost_cake_spb",
      imageUrl: "https://images.unsplash.com/photo-1560180474-e8563fd75bab?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["торт", "натуральный", "муссовый торт", "живые цветы", "без красителей"]),
      featured: false,
    },
    {
      name: "Мастерская «Cakery Grand»",
      category: "cake",
      city: "Москва",
      description: "Эксклюзивные многоярусные торты класса люкс. Работаем с ювелирными украшениями, сахарными цветами высшего класса. Для тех, кто хочет торт как произведение искусства.",
      priceMin: 35000,
      priceMax: 200000,
      priceCategory: "luxury",
      rating: 5.0,
      reviewCount: 134,
      visitCount: 17800,
      phone: "+7 (495) 888-99-00",
      email: "grand@cakery.ru",
      website: "cakery-grand.ru",
      instagram: "@cakery_grand",
      imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop&auto=format",
      tags: JSON.stringify(["торт", "люкс", "многоярусный", "сахарные цветы", "ювелирный декор"]),
      featured: false,
    },
  ];
  
  for (const vendor of vendorData) {
    db.insert(vendors).values(vendor).run();
  }
  
  console.log(`✅ Seeded ${vendorData.length} vendors`);
}

seedVendors();
