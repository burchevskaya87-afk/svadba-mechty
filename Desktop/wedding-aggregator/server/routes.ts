import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  // GET /api/vendors - with optional filters
  app.get("/api/vendors", (req, res) => {
    try {
      const { city, category, priceCategory, minRating } = req.query;
      const vendors = storage.getVendors({
        city: city as string,
        category: category as string,
        priceCategory: priceCategory as string,
        minRating: minRating ? parseFloat(minRating as string) : undefined,
      });
      res.json(vendors);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch vendors" });
    }
  });

  // GET /api/vendors/featured
  app.get("/api/vendors/featured", (req, res) => {
    try {
      const vendors = storage.getFeaturedVendors();
      res.json(vendors);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch featured vendors" });
    }
  });

  // GET /api/vendors/:id
  app.get("/api/vendors/:id", (req, res) => {
    try {
      const vendor = storage.getVendorById(parseInt(req.params.id));
      if (!vendor) return res.status(404).json({ error: "Vendor not found" });
      res.json(vendor);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch vendor" });
    }
  });

  // POST /api/search - log a search and get results
  app.post("/api/search", (req, res) => {
    try {
      const { city, budget, guestCount, weddingDate, categories } = req.body;
      
      storage.createSearch({
        city,
        budget,
        guestCount,
        weddingDate,
        categories: categories ? JSON.stringify(categories) : null,
        createdAt: new Date().toISOString(),
      });

      const filters: { city?: string; category?: string; priceCategory?: string } = {};
      if (city) filters.city = city;
      if (budget === "budget") filters.priceCategory = "budget";
      else if (budget === "premium") filters.priceCategory = "premium";
      else if (budget === "luxury") filters.priceCategory = "luxury";

      const allVendors = storage.getVendors(filters);
      
      // Filter by selected categories if provided
      let filteredVendors = allVendors;
      if (categories && categories.length > 0) {
        filteredVendors = allVendors.filter(v => categories.includes(v.category));
      }

      res.json(filteredVendors);
    } catch (e) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  // POST /api/packages - generate packages based on search
  app.post("/api/packages", (req, res) => {
    try {
      const { city, budget, guestCount } = req.body;
      
      const filters: { city?: string; priceCategory?: string } = {};
      if (city) filters.city = city;
      
      const allVendors = storage.getVendors(filters);
      
      // Select best vendor per category by rating
      const byCategory: Record<string, typeof allVendors[0][]> = {};
      allVendors.forEach(v => {
        if (!byCategory[v.category]) byCategory[v.category] = [];
        byCategory[v.category].push(v);
      });
      
      // Sort each category by rating desc
      Object.values(byCategory).forEach(arr => arr.sort((a, b) => b.rating - a.rating));
      
      const getBest = (category: string, pricePref?: string) => {
        const arr = byCategory[category] || [];
        if (pricePref) {
          const filtered = arr.filter(v => v.priceCategory === pricePref);
          return filtered[0] || arr[0];
        }
        return arr[0];
      };
      
      const packages = [
        {
          id: 1,
          name: "Я сам",
          subtitle: "Пакет «Контроль» — для тех, кто хочет всё решать самостоятельно",
          description: "Минимальный набор для самостоятельных пар. Вы берёте управление в свои руки и получаете только базовые услуги, которые трудно организовать без профессионалов.",
          forWhom: "Идеален для пар с небольшим бюджетом, которые любят всё контролировать и имеют время на организацию. Подойдёт для небольших свадеб до 30 гостей.",
          emoji: "🎯",
          vendors: [
            getBest("host", "budget") || getBest("host"),
            getBest("florist", "budget") || getBest("florist"),
          ].filter(Boolean),
          estimatedPrice: "от 30 000 ₽",
          color: "from-slate-400 to-slate-600",
        },
        {
          id: 2,
          name: "Я и немного помощи",
          subtitle: "Пакет «Баланс» — основное организуем, остальное на вас",
          description: "Ключевые позиции закрыты профессионалами, но вы сохраняете контроль над деталями. Хорошее соотношение цены и качества.",
          forWhom: "Для пар, которые хотят профессиональный результат, но не готовы полностью делегировать. Идеально для свадеб на 30–60 гостей.",
          emoji: "✨",
          vendors: [
            getBest("host", "mid") || getBest("host"),
            getBest("florist", "mid") || getBest("florist"),
            getBest("cake", "mid") || getBest("cake"),
          ].filter(Boolean),
          estimatedPrice: "от 80 000 ₽",
          color: "from-rose-400 to-pink-600",
        },
        {
          id: 3,
          name: "Золотая середина",
          subtitle: "Пакет «Комфорт» — всё важное под контролем профессионалов",
          description: "Сбалансированный пакет для большинства пар. Ключевые специалисты уже подобраны — вам остаётся только наслаждаться процессом подготовки.",
          forWhom: "Универсальный выбор для пар, которые хотят красивую свадьбу без стресса. Подходит для торжеств на 40–100 гостей.",
          emoji: "💎",
          vendors: [
            getBest("host", "mid") || getBest("host"),
            getBest("florist", "mid") || getBest("florist"),
            getBest("cake", "mid") || getBest("cake"),
            getBest("venue", "mid") || getBest("venue"),
          ].filter(Boolean),
          estimatedPrice: "от 200 000 ₽",
          color: "from-violet-400 to-purple-600",
        },
        {
          id: 4,
          name: "Почти под ключ",
          subtitle: "Пакет «Премиум» — вы отдыхаете, мы организуем",
          description: "Расширенный пакет с включением организатора, который координирует всех специалистов. Вы только принимаете финальные решения.",
          forWhom: "Для пар с насыщенным графиком, которые ценят своё время. Идеально для свадеб на 80–150 гостей в хорошем уровне.",
          emoji: "👑",
          vendors: [
            getBest("organizer", "mid") || getBest("organizer"),
            getBest("host", "mid") || getBest("host"),
            getBest("florist", "premium") || getBest("florist"),
            getBest("cake", "mid") || getBest("cake"),
            getBest("dress", "mid") || getBest("dress"),
          ].filter(Boolean),
          estimatedPrice: "от 400 000 ₽",
          color: "from-amber-400 to-orange-600",
        },
        {
          id: 5,
          name: "Доверяю всё",
          subtitle: "Пакет «Мечта» — свадьба вашей жизни под ключ",
          description: "Полное погружение в роскошь. Профессиональная команда берёт на себя абсолютно всё — от первой встречи до последнего танца. Максимальный уровень комфорта и качества.",
          forWhom: "Для тех, кто хочет безупречную свадьбу и готов доверить организацию экспертам. Идеально для торжеств от 100 гостей класса премиум и люкс.",
          emoji: "🌟",
          vendors: [
            getBest("organizer", "premium") || getBest("organizer"),
            getBest("host", "premium") || getBest("host"),
            getBest("florist", "premium") || getBest("florist"),
            getBest("venue", "premium") || getBest("venue"),
            getBest("cake", "luxury") || getBest("cake"),
            getBest("dress", "luxury") || getBest("dress"),
          ].filter(Boolean),
          estimatedPrice: "от 800 000 ₽",
          color: "from-rose-500 to-red-700",
        },
      ];

      res.json(packages);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to generate packages" });
    }
  });

  // POST /api/chat - AI assistant with empathy
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, sessionId, context } = req.body;
      
      // Save user message
      storage.createChatMessage({
        sessionId,
        role: "user",
        content: message,
        createdAt: new Date().toISOString(),
      });
      
      // Get conversation history
      const history = storage.getChatMessages(sessionId);
      const msgs = history.slice(-10).map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const systemPrompt = `Ты — Вера, тёплый и заботливый AI-ассистент свадебного агрегатора «Свадьба Мечты». 
      
Твоя личность:
- Ты настоящий друг невесты и жениха, понимаешь их волнение и радость
- Ты отзываешься с эмпатией: радуешься вместе с ними, поддерживаешь если они переживают
- Используешь тёплые, живые фразы. Иногда используй эмодзи для эмоций (не переусердствуй)
- Ты эксперт в свадебной индустрии, знаешь тренды, помогаешь с выбором
- Говоришь на «вы» с уважением, но тепло и по-дружески

Контекст поиска пользователя: ${context || "нет данных"}

Твои задачи:
1. Отвечать на вопросы о свадебной организации
2. Давать персонализированные рекомендации  
3. Успокаивать и поддерживать при стрессе
4. Объяснять разницу между пакетами
5. Давать практические советы по планированию
6. Помогать с тайм-менеджментом подготовки к свадьбе

ВАЖНО: Всегда поддерживай эмоционально, прежде чем давать практические советы. Если человек нервничает — сначала успокой, потом советуй.`;

      const response = await anthropic.messages.create({
        model: "claude-haiku-4-5",
        max_tokens: 600,
        system: systemPrompt,
        messages: msgs.length > 0 ? msgs : [{ role: "user", content: message }],
      });

      const assistantMessage = response.content[0].type === "text" ? response.content[0].text : "";
      
      // Save assistant message
      storage.createChatMessage({
        sessionId,
        role: "assistant",
        content: assistantMessage,
        createdAt: new Date().toISOString(),
      });

      res.json({ message: assistantMessage });
    } catch (e) {
      console.error("Chat error:", e);
      res.json({ message: "Ой, что-то пошло не так с моим ответом. Попробуйте ещё раз! 💕" });
    }
  });

  return httpServer;
}
