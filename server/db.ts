import { eq } from "drizzle-orm";
import {
  GasAlert,
  InsertGasAlert,
  TrackedWallet,
  InsertTrackedWallet,
  AutomationRule,
  InsertAutomationRule,
  TransactionCache,
  InsertTransactionCache,
  gasAlerts,
  trackedWallets,
  automationRules,
  transactionCache,
} from "../drizzle/schema";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Gas Alert Queries
export async function getGasAlertByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(gasAlerts).where(eq(gasAlerts.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertGasAlert(userId: number, thresholdGwei: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getGasAlertByUserId(userId);
  if (existing) {
    await db.update(gasAlerts)
      .set({ thresholdGwei, updatedAt: new Date() })
      .where(eq(gasAlerts.userId, userId));
  } else {
    await db.insert(gasAlerts).values({ userId, thresholdGwei });
  }
}

// Tracked Wallet Queries
export async function getTrackedWalletsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(trackedWallets).where(eq(trackedWallets.userId, userId));
}

export async function addTrackedWallet(userId: number, walletAddress: string, label?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(trackedWallets).values({ userId, walletAddress, label });
}

export async function removeTrackedWallet(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(trackedWallets).where(eq(trackedWallets.id, id));
}

// Automation Rule Queries
export async function getAutomationRulesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(automationRules).where(eq(automationRules.userId, userId));
}

export async function createAutomationRule(
  userId: number,
  ruleName: string,
  triggerType: string,
  triggerValue: number,
  targetContractAddress: string,
  functionSignature: string,
  parameters: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(automationRules).values({
    userId,
    ruleName,
    triggerType,
    triggerValue,
    targetContractAddress,
    functionSignature,
    parameters,
  });
}

export async function updateAutomationRule(
  id: number,
  updates: Partial<InsertAutomationRule>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(automationRules).set(updates).where(eq(automationRules.id, id));
}

export async function deleteAutomationRule(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(automationRules).where(eq(automationRules.id, id));
}

// Transaction Cache Queries
export async function cacheTransaction(
  txHash: string,
  fromAddress: string | null,
  toAddress: string | null,
  gasPrice: string | null,
  gasUsed: string | null,
  blockNumber: number | null,
  timestamp: Date | null,
  value: string | null,
  status: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(transactionCache).values({
    txHash,
    fromAddress,
    toAddress,
    gasPrice,
    gasUsed,
    blockNumber,
    timestamp,
    value,
    status,
  }).onDuplicateKeyUpdate({
    set: { timestamp, gasUsed, status },
  });
}

export async function getTransactionByHash(txHash: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(transactionCache).where(eq(transactionCache.txHash, txHash)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
