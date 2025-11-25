const bcrypt = require('bcrypt');
const db = require('./db');

async function rehashUsers() {
  const [users] = await db.execute('SELECT user_id, password_hash FROM users');

  for (const user of users) {
    const pw = user.password_hash;

    // Skip already $2b$ hashes
    if (pw.startsWith('$2b$')) continue;

    // Rehash with bcrypt in Node
    const newHash = await bcrypt.hash(pw, 10);
    await db.execute('UPDATE users SET password_hash = ? WHERE user_id = ?', [newHash, user.user_id]);
    console.log(`Updated user ${user.user_id}`);
  }

  console.log('Done updating hashes!');
  process.exit(0);
}

rehashUsers();
