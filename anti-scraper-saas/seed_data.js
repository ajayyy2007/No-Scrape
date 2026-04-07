const db = require('./database');

async function seed() {
  console.log('Seeding fake data...');

  // 1. Ensure we have at least one user
  let user = db.prepare('SELECT id FROM users LIMIT 1').get();
  
  if (!user) {
    console.log('No user found. Creating demo user: demo@example.com / password');
    const crypto = require('crypto');
    const hashedPassword = crypto.createHash('sha256').update('password').digest('hex');
    const apiKey = crypto.randomUUID();
    
    const info = db.prepare('INSERT INTO users (name, email, password_hash, website_url, api_key) VALUES (?, ?, ?, ?, ?)')
      .run('Demo User', 'demo@example.com', hashedPassword, 'https://demo-site.com', apiKey);
    user = { id: info.lastInsertRowid };
  }

  const userId = user.id;

  // 2. Clear old events if any (optional, but keep it additive for now)
  // db.prepare('DELETE FROM scraper_events WHERE user_id = ?').run(userId);

  // 3. Generate fake events over the last 7 days
  const types = ['headless', 'honeypot', 'rate-abuse', 'bad-useragent'];
  const ips = ['192.168.1.50', '45.77.12.33', '103.44.2.1', '185.22.4.99', '8.8.8.8'];
  const uas = [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/91.0.4472.101 Safari/537.36',
    'python-requests/2.25.1',
    'Scrapy/2.5.0 (+https://scrapy.org)',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36'
  ];

  const stmt = db.prepare('INSERT INTO scraper_events (user_id, type, user_agent, ip, page_url, timestamp) VALUES (?, ?, ?, ?, ?, ?)');

  for (let i = 0; i < 25; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const ip = ips[Math.floor(Math.random() * ips.length)];
    const ua = uas[Math.floor(Math.random() * uas.length)];
    
    // Random date in the last 7 days
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 7));
    date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

    stmt.run(userId, type, ua, ip, 'https://demo-site.com/products', date.toISOString());
  }

  console.log('Successfully seeded 25 fake incidents for User ID:', userId);
}

seed().catch(console.error);
