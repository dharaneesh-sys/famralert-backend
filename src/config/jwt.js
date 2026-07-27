import jwt from "jsonwebtoken";

const getSecret = () => {
  return process.env.JWT_SECRET || "fallback_secret_change_me";
};

const getOptions = (type = "user") => {
  const options = {
    user: { expiresIn: "7d" },
    admin: { expiresIn: "1d" },
    reset: { expiresIn: "15m" },
  };
  return options[type] || options.user;
};

export const signToken = (payload, type = "user") => {
  return jwt.sign(payload, getSecret(), getOptions(type));
};

export const verifyToken = (token) => {
  return jwt.verify(token, getSecret());
};

export default { signToken, verifyToken };
