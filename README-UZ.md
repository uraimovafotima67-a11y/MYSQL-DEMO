# Salom, kitobxonlar!

## Fayllar
- `index.html` — saytning bosh sahifasi
- `style.css` — zamonaviy moslashuvchan dizayn
- `app.js` — forma va kitobxonlar ro‘yxati
- `api/books.js` — Vercel API va TiDB bilan ulanish
- `package.json` — Node.js bog‘liqliklari

## GitHub'ga joylash
Ushbu ZIP ichidagi fayllarni repozitoriy ildiziga (root) yuklang. `index.html`, `style.css`, `app.js`, `package.json` va `api/` papkasi bir darajada turishi kerak.

## Vercel sozlamalari
Vercel loyihasida Settings → Environment Variables bo‘limiga TiDB Cloud ma’lumotlarini kiriting:

- `DB_HOST` — TiDB host
- `DB_PORT` — TiDB port (odatda 4000)
- `DB_USER` — TiDB foydalanuvchi nomi
- `DB_PASSWORD` — TiDB paroli
- `DB_NAME` — ma’lumotlar bazasi nomi

So‘ng Production uchun saqlab, Redeploy qiling. Maxfiy parolni HTML yoki JavaScript ichiga yozmang.

API birinchi so‘rovda `kitobxonlar` jadvalini yaratadi. Sayt `/api/books` orqali yozuvlarni saqlaydi va o‘qiydi.

## Muhim
Hozircha bu loyiha kodlari tayyorlangan. TiDB ma’lumotlari Vercel Environment Variables ichiga kiritilmaguncha ommaviy saqlash ishlamaydi.
