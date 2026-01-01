import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const gasAlerts = mysqlTable("gas_alerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  thresholdGwei: int("thresholdGwei").notNull(), // Gas price threshold in Gwei
  isActive: int("isActive").default(1).notNull(), // 0 = inactive, 1 = active
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const trackedWallets = mysqlTable("tracked_wallets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  walletAddress: varchar("walletAddress", { length: 42 }).notNull(), // 0x + 40 hex chars
  label: varchar("label", { length: 255 }), // Optional label for wallet
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const automationRules = mysqlTable("automation_rules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  ruleName: varchar("ruleName", { length: 255 }).notNull(),
  triggerType: varchar("triggerType", { length: 50 }).notNull(), // "gas_price" or "volume"
  triggerValue: int("triggerValue").notNull(), // Gas price in Gwei or volume threshold
  targetContractAddress: varchar("targetContractAddress", { length: 42 }).notNull(),
  functionSignature: varchar("functionSignature", { length: 255 }).notNull(), // e.g., "swap(address,uint256)"
  parameters: text("parameters").notNull(), // JSON string of function parameters
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const transactionCache = mysqlTable("transaction_cache", {
  id: int("id").autoincrement().primaryKey(),
  txHash: varchar("txHash", { length: 66 }).notNull().unique(), // 0x + 64 hex chars
  fromAddress: varchar("fromAddress", { length: 42 }),
  toAddress: varchar("toAddress", { length: 42 }),
  gasPrice: varchar("gasPrice", { length: 50 }), // Store as string for large numbers
  gasUsed: varchar("gasUsed", { length: 50 }),
  blockNumber: int("blockNumber"),
  timestamp: timestamp("timestamp"),
  value: varchar("value", { length: 50 }), // Transaction value in Wei
  status: varchar("status", { length: 20 }), // "success" or "failed"
  cachedAt: timestamp("cachedAt").defaultNow().notNull(),
});

export type GasAlert = typeof gasAlerts.$inferSelect;
export type InsertGasAlert = typeof gasAlerts.$inferInsert;

export type TrackedWallet = typeof trackedWallets.$inferSelect;
export type InsertTrackedWallet = typeof trackedWallets.$inferInsert;

export type AutomationRule = typeof automationRules.$inferSelect;
export type InsertAutomationRule = typeof automationRules.$inferInsert;

export type TransactionCache = typeof transactionCache.$inferSelect;
export type InsertTransactionCache = typeof transactionCache.$inferInsert;