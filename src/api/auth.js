// Browser-only authentication for this storefront demo. It deliberately does
// not call an API, so the demo works without a server, database, or SMTP.
const USERS_KEY = "cilicon.demo.users";

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
};

const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

const hashPassword = async (password) => {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const publicUser = ({ id, name, email }) => ({ id, name, email });
const makeResponse = (user) => ({ user: publicUser(user), accessToken: `demo-${user.id}` });

export const register = async ({ name, email, password }) => {
  const users = readUsers();
  if (users.some((user) => user.email === email)) {
    throw new Error("An account with this email already exists. Please sign in instead.");
  }

  const user = { id: crypto.randomUUID(), name, email, passwordHash: await hashPassword(password) };
  writeUsers([...users, user]);
  return makeResponse(user);
};

export const login = async ({ email, password }) => {
  const user = readUsers().find((entry) => entry.email === email);
  if (!user || user.passwordHash !== await hashPassword(password)) {
    throw new Error("Incorrect email or password.");
  }
  return makeResponse(user);
};

export const resetPassword = async ({ email, password }) => {
  const users = readUsers();
  const index = users.findIndex((user) => user.email === email);
  if (index === -1) throw new Error("No demo account exists for this email.");

  users[index] = { ...users[index], passwordHash: await hashPassword(password) };
  writeUsers(users);
  return makeResponse(users[index]);
};

export const saveAuthResponse = (payload) => {
  sessionStorage.setItem("cilicon.auth.token", payload.accessToken);
  sessionStorage.setItem("cilicon.auth.user", JSON.stringify(payload.user));
};
