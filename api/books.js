const mysql = require("mysql2/promise");

let pool;
function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 4000),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0
    });
  }
  return pool;
}
async function ensureTable(db) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS kitobxonlar (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(60) NOT NULL,
      favorite_book VARCHAR(140) NOT NULL,
      last_book VARCHAR(140) NOT NULL,
      thoughts VARCHAR(600),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "POST"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const required = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length) return res.status(500).json({ error: "Vercel Environment Variables sozlanmagan: " + missing.join(", ") });
  try {
    const db = getPool();
    await ensureTable(db);
    if (req.method === "GET") {
      const [rows] = await db.execute(
        "SELECT id, name, favorite_book, last_book, thoughts, created_at FROM kitobxonlar ORDER BY created_at DESC LIMIT 60"
      );
      return res.status(200).json({ books: rows });
    }
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const name = String(body.name || "").trim();
    const favoriteBook = String(body.favoriteBook || "").trim();
    const lastBook = String(body.lastBook || "").trim();
    const thoughts = String(body.thoughts || "").trim();
    if (!name || !favoriteBook || !lastBook) {
      return res.status(400).json({ error: "Ism va ikkala kitob maydonini to‘ldiring." });
    }
    if (name.length > 60 || favoriteBook.length > 140 || lastBook.length > 140 || thoughts.length > 600) {
      return res.status(400).json({ error: "Kiritilgan matn belgilangan uzunlikdan oshdi." });
    }
    await db.execute(
      "INSERT INTO kitobxonlar (name, favorite_book, last_book, thoughts) VALUES (?, ?, ?, ?)",
      [name, favoriteBook, lastBook, thoughts || null]
    );
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error("Books API error:", error);
    return res.status(500).json({ error: "Server yoki ma’lumotlar bazasiga ulanishda xatolik." });
  }
};
