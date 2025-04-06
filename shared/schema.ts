import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  role: text("role", { enum: ["womenPassenger", "generalPassenger", "conductor", "admin"] }).notNull(),
  aadhaar: text("aadhaar"),
  district: text("district"),
  address: text("address"),
  dob: text("dob"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

// Smart Pass model
export const smartPasses = pgTable("smartPasses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  aadhaarNumber: text("aadhaar_number").notNull(),
  fullName: text("full_name").notNull(),
  address: text("address").notNull(),
  district: text("district").notNull(),
  phoneNumber: text("phone_number").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  pincode: text("pincode").notNull(),
  photoUrl: text("photo_url"),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).default("pending").notNull(),
  rejectReason: text("reject_reason"),
  passNumber: text("pass_number").unique(),
  issuedDate: timestamp("issued_date"),
  expiryDate: timestamp("expiry_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSmartPassSchema = createInsertSchema(smartPasses).omit({
  id: true,
  userId: true,
  status: true,
  rejectReason: true,
  passNumber: true,
  issuedDate: true,
  expiryDate: true,
  createdAt: true,
});

// Digital Ticket model
export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: text("ticket_number").notNull().unique(),
  userId: integer("user_id").notNull(),
  source: text("source").notNull(),
  destination: text("destination").notNull(),
  journeyDate: text("journey_date").notNull(),
  passengerType: text("passenger_type", { enum: ["adult", "child", "senior", "womenPass"] }).notNull(),
  numberOfPassengers: integer("number_of_passengers").default(1).notNull(),
  fare: integer("fare").notNull(),
  busNumber: text("bus_number"),
  phoneNumber: text("phone_number"),
  passengerName: text("passenger_name"),
  conductorId: integer("conductor_id"),
  paymentStatus: text("payment_status", { enum: ["paid", "pending"] }).notNull(),
  paymentMethod: text("payment_method", { enum: ["online", "offline", "cash", "pass"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTicketSchema = createInsertSchema(tickets).omit({
  id: true,
  ticketNumber: true,
  createdAt: true,
});

// Fraud Alert model
export const fraudAlerts = pgTable("fraudAlerts", {
  id: serial("id").primaryKey(),
  alertNumber: text("alert_number").notNull().unique(),
  type: text("type", { enum: ["multipleTickets", "passMisuse", "unusualPattern"] }).notNull(),
  userId: integer("user_id").notNull(),
  details: text("details").notNull(),
  status: text("status", { enum: ["new", "investigating", "resolved"] }).default("new").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFraudAlertSchema = createInsertSchema(fraudAlerts).omit({
  id: true,
  alertNumber: true,
  status: true,
  createdAt: true,
});

// Define types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type SmartPass = typeof smartPasses.$inferSelect;
export type InsertSmartPass = z.infer<typeof insertSmartPassSchema>;

export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;

export type FraudAlert = typeof fraudAlerts.$inferSelect;
export type InsertFraudAlert = z.infer<typeof insertFraudAlertSchema>;

// Travel History schema
export const travelHistory = pgTable("travelHistory", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull(),
  ticketId: integer("ticketId"),
  passId: integer("passId"),
  source: text("source").notNull(),
  destination: text("destination").notNull(),
  travelDate: timestamp("travelDate").notNull().defaultNow(),
  busNumber: text("busNumber"),
  conductorId: integer("conductorId"),
  verificationType: text("verificationType", { enum: ["ticket", "pass"] }).notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
});

export const insertTravelHistorySchema = createInsertSchema(travelHistory, {
  id: undefined,
  createdAt: undefined,
});

export type TravelHistory = typeof travelHistory.$inferSelect;
export type InsertTravelHistory = z.infer<typeof insertTravelHistorySchema>;
