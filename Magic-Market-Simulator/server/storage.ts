import { db } from "./db";
import {
  users, decks, userDeckSelections, transactions, leagues, leagueMembers,
  appSettings, fundGrants, userBudgets,
  type User, type Deck, type UserDeckSelection, type Transaction, type League, type LeagueMember,
  type InsertDeck, type InsertTransaction, type InsertUserDeckSelection, type InsertLeague, type InsertLeagueMember,
  type AppSetting, type FundGrant, type UserBudget, type InsertFundGrant, type InsertUserBudget,
  type CreateDeckRequest, type PurchaseCardRequest
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  setUserAdmin(userId: string, isAdmin: boolean): Promise<User | undefined>;

  // Decks
  getDecks(): Promise<Deck[]>;
  getDeck(id: number): Promise<Deck | undefined>;
  createDeck(deck: InsertDeck): Promise<Deck>;

  // Leagues
  createLeague(league: InsertLeague): Promise<League>;
  getLeagueByInviteCode(code: string): Promise<League | undefined>;
  getUserLeagues(userId: string): Promise<League[]>;
  getLeague(id: number): Promise<League | undefined>;
  getAllLeagues(): Promise<League[]>;
  deleteLeague(id: number): Promise<void>;

  // League Members
  joinLeague(leagueId: number, userId: string): Promise<LeagueMember>;
  isLeagueMember(leagueId: number, userId: string): Promise<boolean>;
  getLeagueMember(leagueId: number, userId: string): Promise<LeagueMember | undefined>;

  // User Deck Selections
  getUserSelection(userId: string, leagueId?: number): Promise<UserDeckSelection | undefined>;
  createUserSelection(selection: InsertUserDeckSelection): Promise<UserDeckSelection>;
  updateUserBudget(userId: string, newBudget: string, leagueId?: number): Promise<UserDeckSelection>;

  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getUserTransactions(userId: string): Promise<Transaction[]>;

  // App Settings
  getSetting(key: string): Promise<string | undefined>;
  setSetting(key: string, value: string): Promise<AppSetting>;

  // User Budgets
  getUserBudget(userId: string): Promise<UserBudget | undefined>;
  createUserBudget(userId: string, balance: string, leagueId?: number): Promise<UserBudget>;
  updateUserBalance(userId: string, newBalance: string): Promise<UserBudget>;
  selectPrecon(userId: string, preconSlug: string): Promise<UserBudget>;
  resetPrecon(userId: string): Promise<UserBudget>;

  // Fund Grants
  createFundGrant(grant: InsertFundGrant): Promise<FundGrant>;
  getUserFundGrants(userId: string): Promise<FundGrant[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    return await authStorage.getUser(id);
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async setUserAdmin(userId: string, isAdmin: boolean): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ isAdmin, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getDecks(): Promise<Deck[]> {
    return await db.select().from(decks);
  }

  async getDeck(id: number): Promise<Deck | undefined> {
    const [deck] = await db.select().from(decks).where(eq(decks.id, id));
    return deck;
  }

  async createDeck(deck: InsertDeck): Promise<Deck> {
    const [newDeck] = await db.insert(decks).values(deck).returning();
    return newDeck;
  }

  async createLeague(league: InsertLeague): Promise<League> {
    const [newLeague] = await db.insert(leagues).values(league).returning();
    return newLeague;
  }

  async getLeagueByInviteCode(code: string): Promise<League | undefined> {
    const [league] = await db.select().from(leagues).where(eq(leagues.inviteCode, code));
    return league;
  }

  async getUserLeagues(userId: string): Promise<League[]> {
    // Get leagues where the user is a member
    const memberships = await db.select().from(leagueMembers).where(eq(leagueMembers.userId, userId));
    const memberLeagueIds = memberships.map(m => m.leagueId);
    
    // Also include leagues where they are admin
    const adminLeagues = await db.select().from(leagues).where(eq(leagues.adminId, userId));
    const allLeagueIds = Array.from(new Set([...memberLeagueIds, ...adminLeagues.map(l => l.id)]));
    
    if (allLeagueIds.length === 0) return [];

    return await db.select().from(leagues).where(sql`${leagues.id} IN (${sql.raw(allLeagueIds.join(','))})`);
  }

  async getLeague(id: number): Promise<League | undefined> {
    const [league] = await db.select().from(leagues).where(eq(leagues.id, id));
    return league;
  }

  async getAllLeagues(): Promise<League[]> {
    return await db.select().from(leagues).orderBy(desc(leagues.id));
  }

  async deleteLeague(id: number): Promise<void> {
    // First delete all league members
    await db.delete(leagueMembers).where(eq(leagueMembers.leagueId, id));
    // Then delete the league
    await db.delete(leagues).where(eq(leagues.id, id));
  }

  async joinLeague(leagueId: number, userId: string): Promise<LeagueMember> {
    const [member] = await db.insert(leagueMembers).values({ leagueId, userId }).returning();
    return member;
  }

  async isLeagueMember(leagueId: number, userId: string): Promise<boolean> {
    const [member] = await db.select().from(leagueMembers).where(
      and(eq(leagueMembers.leagueId, leagueId), eq(leagueMembers.userId, userId))
    );
    return !!member;
  }

  async getLeagueMember(leagueId: number, userId: string): Promise<LeagueMember | undefined> {
    const [member] = await db.select().from(leagueMembers).where(
      and(eq(leagueMembers.leagueId, leagueId), eq(leagueMembers.userId, userId))
    );
    return member;
  }

  async getUserSelection(userId: string, leagueId?: number): Promise<UserDeckSelection | undefined> {
    const conditions = [eq(userDeckSelections.userId, userId)];
    if (leagueId) conditions.push(eq(userDeckSelections.leagueId, leagueId));
    const [selection] = await db.select().from(userDeckSelections).where(and(...conditions));
    return selection;
  }

  async createUserSelection(selection: InsertUserDeckSelection): Promise<UserDeckSelection> {
    const [newSelection] = await db.insert(userDeckSelections).values(selection).returning();
    return newSelection;
  }

  async updateUserBudget(userId: string, newBudget: string, leagueId?: number): Promise<UserDeckSelection> {
    const conditions = [eq(userDeckSelections.userId, userId)];
    if (leagueId) conditions.push(eq(userDeckSelections.leagueId, leagueId));
    
    const [updated] = await db
      .update(userDeckSelections)
      .set({ remainingBudget: newBudget })
      .where(and(...conditions))
      .returning();
    return updated;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTx] = await db.insert(transactions).values(transaction).returning();
    return newTx;
  }

  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.purchasedAt));
  }

  // App Settings
  async getSetting(key: string): Promise<string | undefined> {
    const [setting] = await db.select().from(appSettings).where(eq(appSettings.key, key));
    return setting?.value;
  }

  async setSetting(key: string, value: string): Promise<AppSetting> {
    const [existing] = await db.select().from(appSettings).where(eq(appSettings.key, key));
    if (existing) {
      const [updated] = await db
        .update(appSettings)
        .set({ value, updatedAt: new Date() })
        .where(eq(appSettings.key, key))
        .returning();
      return updated;
    }
    const [created] = await db.insert(appSettings).values({ key, value }).returning();
    return created;
  }

  // User Budgets
  async getUserBudget(userId: string): Promise<UserBudget | undefined> {
    const [budget] = await db.select().from(userBudgets).where(eq(userBudgets.userId, userId));
    return budget;
  }

  async createUserBudget(userId: string, balance: string, leagueId?: number): Promise<UserBudget> {
    const [budget] = await db
      .insert(userBudgets)
      .values({ userId, balance, leagueId })
      .returning();
    return budget;
  }

  async updateUserBalance(userId: string, newBalance: string): Promise<UserBudget> {
    const [updated] = await db
      .update(userBudgets)
      .set({ balance: newBalance })
      .where(eq(userBudgets.userId, userId))
      .returning();
    return updated;
  }

  async selectPrecon(userId: string, preconSlug: string): Promise<UserBudget> {
    const [updated] = await db
      .update(userBudgets)
      .set({ selectedPreconSlug: preconSlug })
      .where(eq(userBudgets.userId, userId))
      .returning();
    return updated;
  }

  async resetPrecon(userId: string): Promise<UserBudget> {
    const [updated] = await db
      .update(userBudgets)
      .set({ selectedPreconSlug: null })
      .where(eq(userBudgets.userId, userId))
      .returning();
    return updated;
  }

  // Fund Grants
  async createFundGrant(grant: InsertFundGrant): Promise<FundGrant> {
    const [created] = await db.insert(fundGrants).values(grant).returning();
    return created;
  }

  async getUserFundGrants(userId: string): Promise<FundGrant[]> {
    return await db
      .select()
      .from(fundGrants)
      .where(eq(fundGrants.userId, userId))
      .orderBy(desc(fundGrants.grantedAt));
  }
}

export const storage = new DatabaseStorage();
