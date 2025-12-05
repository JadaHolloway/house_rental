
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const {
  createResidentUser,
  findUserByUsername,
  findResidentIdByUserId,
} = require("../config/auth.db");

exports.signup = async (req, res) => {
  try {
    const { username, password, email, name, phone_number } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await createResidentUser({
      username,
      passwordHash,
      email,
      name,
      phone_number,
    });

    res.status(201).json({
      message: "User and resident created successfully",
      userId: result.userId,
      residentId: result.residentId,
      unitId: result.unitId,
    });
  } catch (err) {
    console.error("Signup error:", err);

    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ message: "Username or email already exists" });
    }

    res.status(500).json({ message: err.message || "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    let residentId = null;
    if (user.role_id === 3) {
      residentId = await findResidentIdByUserId(user.user_id);
    }

    const payload = {
      userId: user.user_id,
      username: user.username,
      roleId: user.role_id,
      residentId,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({
      token,
      userId: user.user_id,
      roleId: user.role_id,
      residentId,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
