const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const userRepo = require("../repositories/userRepo");
const { sendPasswordResetEmail } = require("../utils/mailer");

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function publicUser(user) {
  const { passwordHash, resetToken, resetTokenExpiry, ...rest } = user;
  return rest;
}

async function signup(req, res) {
  const { fullName, username, email, password, confirmPassword } = req.body;

  if (!fullName || !username || !email || !password || !confirmPassword) {
    return res.status(400).json({ error: "All fields are required." });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Passwords do not match." });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters long." });
  }

  const { emailTaken, usernameTaken } = await userRepo.existsByEmailOrUsername(email, username);
  if (emailTaken) return res.status(409).json({ error: "An account with this email already exists." });
  if (usernameTaken) return res.status(409).json({ error: "This username is already taken." });

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = await userRepo.create({ fullName, username, email, passwordHash });

  const token = signToken(newUser);
  res.status(201).json({ token, user: publicUser(newUser) });
}

async function login(req, res) {
  const { identifier, password } = req.body; // identifier = username or email

  if (!identifier || !password) {
    return res.status(400).json({ error: "Username/email and password are required." });
  }

  const user = await userRepo.findByIdentifier(identifier);
  if (!user) return res.status(401).json({ error: "Invalid credentials." });

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ error: "Invalid credentials." });

  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
}

async function forgotPassword(req, res) {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required." });

  const user = await userRepo.findByIdentifier(email);

  // Always respond the same way whether or not the account exists, so this
  // endpoint can't be used to check which emails are registered.
  res.json({
    message: "If an account with that email exists, a password reset link has been sent."
  });

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await userRepo.setResetToken(user.id, token, expiry);

    const resetLink = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password?token=${token}`;
    try {
      await sendPasswordResetEmail(user.email, resetLink);
    } catch (err) {
      console.warn("[mail] Failed to send password reset email:", err.message);
    }
  }
}

async function resetPassword(req, res) {
  const { token, newPassword, confirmPassword } = req.body;
  if (!token || !newPassword || !confirmPassword) {
    return res.status(400).json({ error: "Reset token and new password are required." });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: "Passwords do not match." });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters long." });
  }

  const user = await userRepo.findByResetToken(token);
  if (!user) {
    return res.status(400).json({ error: "This reset link is invalid or has expired. Please request a new one." });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await userRepo.updatePassword(user.id, passwordHash);

  res.json({ message: "Your password has been reset. You can now log in with your new password." });
}

async function me(req, res) {
  const user = await userRepo.findById(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ user: publicUser(user) });
}

module.exports = { signup, login, forgotPassword, resetPassword, me };
