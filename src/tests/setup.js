import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Admin from "../models/Admin.js";
import Warehouse from "../models/Warehouse.js";

let mongoServer;

// Start in-memory MongoDB before all tests
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

// Clear all data between tests
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// Stop MongoDB after all tests
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// Helper: create a test user and return token
export const createTestUser = async () => {
  const user = await User.create({
    name: "Test Farmer",
    email: "farmer@test.com",
    password: await bcrypt.hash("testpass123", 10),
  });
  return user;
};

// Helper: create a test admin and return token
export const createTestAdmin = async () => {
  const admin = await Admin.create({
    username: "admin",
    email: "admin@test.com",
    password: await bcrypt.hash("admin123", 10),
  });
  return admin;
};

// Helper: create a test warehouse
export const createTestWarehouse = async () => {
  const warehouse = await Warehouse.create({
    name: "Erode Cold Storage",
    city: "Erode",
    area: "Sampath Nagar",
    storage: "5000 sq ft",
    price: "₹15/kg",
    latitude: 11.341,
    longitude: 77.717,
  });
  return warehouse;
};
