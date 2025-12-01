const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

async function getStatusId(statusName) {
  const [rows] = await db.execute(
    "SELECT status_id FROM statuses WHERE status_value = ?",
    [statusName]
  );
  if (!rows.length) throw new Error(`Status "${statusName}" not found`);
  return rows[0].status_id;
}

exports.signup = async (req, res) => {
  try {
    const { username, password, email, name, phone_number } = req.body;

    // Hash the password
    const hash = await bcrypt.hash(password, 10);

    // Default role_id for new users = Resident (3)
    const defaultRoleId = 3;

    // Default status = 'active'
    const statusId = await getStatusId("active");

    // Insert user
    await db.execute(
      `INSERT INTO users 
        (username, password_hash, email, name, phone_number, date_joined, role_id, status_id)
       VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)`,
      [username, hash, email, name, phone_number, defaultRoleId, statusId]
    );

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    // Include role_id in JWT payload
    const token = jwt.sign(
      { userId: user.user_id, username: user.username, roleId: user.role_id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
