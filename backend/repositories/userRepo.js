/**
 * User data access. Talks to real MongoDB when connected, otherwise falls
 * back to the JSON-file store -- callers never need to know which one is
 * active. Every function returns/accepts plain objects with a string `id`
 * field (Mongo's `_id` is converted to `id` automatically).
 */
const { isMongoConnected } = require("../config/mongoose");
const User = require("../models/User");
const { readCollection, writeCollection } = require("../config/db");

function toPlain(mongoDoc) {
  if (!mongoDoc) return null;
  const obj = mongoDoc.toObject ? mongoDoc.toObject() : mongoDoc;
  return { ...obj, id: obj._id.toString(), _id: undefined, __v: undefined };
}

async function findByIdentifier(identifier) {
  if (isMongoConnected()) {
    const regex = new RegExp(`^${identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    const doc = await User.findOne({ $or: [{ email: regex }, { username: regex }] });
    return toPlain(doc);
  }
  const users = readCollection("users");
  return (
    users.find(
      (u) =>
        u.email.toLowerCase() === identifier.toLowerCase() ||
        u.username.toLowerCase() === identifier.toLowerCase()
    ) || null
  );
}

async function findById(id) {
  if (isMongoConnected()) {
    const doc = await User.findById(id).catch(() => null);
    return toPlain(doc);
  }
  const users = readCollection("users");
  return users.find((u) => u.id === id) || null;
}

async function findByResetToken(token) {
  if (isMongoConnected()) {
    const doc = await User.findOne({ resetToken: token, resetTokenExpiry: { $gt: new Date() } });
    return toPlain(doc);
  }
  const users = readCollection("users");
  return (
    users.find((u) => u.resetToken === token && u.resetTokenExpiry && new Date(u.resetTokenExpiry) > new Date()) ||
    null
  );
}

async function create({ fullName, username, email, passwordHash }) {
  if (isMongoConnected()) {
    const doc = await User.create({ fullName, username, email, passwordHash });
    return toPlain(doc);
  }
  const users = readCollection("users");
  const newUser = {
    id: `user_${Date.now()}`,
    fullName,
    username,
    email,
    passwordHash,
    resetToken: null,
    resetTokenExpiry: null,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  writeCollection("users", users);
  return newUser;
}

async function existsByEmailOrUsername(email, username) {
  if (isMongoConnected()) {
    const doc = await User.findOne({ $or: [{ email }, { username }] });
    return { emailTaken: !!doc && doc.email === email, usernameTaken: !!doc && doc.username === username };
  }
  const users = readCollection("users");
  return {
    emailTaken: users.some((u) => u.email.toLowerCase() === email.toLowerCase()),
    usernameTaken: users.some((u) => u.username.toLowerCase() === username.toLowerCase())
  };
}

async function setResetToken(userId, token, expiry) {
  if (isMongoConnected()) {
    await User.findByIdAndUpdate(userId, { resetToken: token, resetTokenExpiry: expiry });
    return;
  }
  const users = readCollection("users");
  const idx = users.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    users[idx].resetToken = token;
    users[idx].resetTokenExpiry = expiry;
    writeCollection("users", users);
  }
}

async function updatePassword(userId, passwordHash) {
  if (isMongoConnected()) {
    await User.findByIdAndUpdate(userId, { passwordHash, resetToken: null, resetTokenExpiry: null });
    return;
  }
  const users = readCollection("users");
  const idx = users.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    users[idx].passwordHash = passwordHash;
    users[idx].resetToken = null;
    users[idx].resetTokenExpiry = null;
    writeCollection("users", users);
  }
}

module.exports = {
  findByIdentifier,
  findById,
  findByResetToken,
  create,
  existsByEmailOrUsername,
  setResetToken,
  updatePassword
};
