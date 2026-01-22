import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar, unique } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// Decks (Precons defined by admin)
export const decks = pgTable("decks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  deckCheckUrl: text("deck_check_url").notNull(),
  initialBudget: decimal("initial_budget", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  description: text("description"), // Optional description from admin
});

// Leagues
export const leagues = pgTable("leagues", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  adminId: varchar("admin_id").notNull().references(() => users.id),
  inviteCode: text("invite_code").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// League Members (tracks who joined a league)
export const leagueMembers = pgTable("league_members", {
  id: serial("id").primaryKey(),
  leagueId: integer("league_id").notNull().references(() => leagues.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
}, (table) => [
  unique("league_user_unique").on(table.leagueId, table.userId)
]);

// User's Deck Selection & Budget
export const userDeckSelections = pgTable("user_deck_selections", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  deckId: integer("deck_id").notNull().references(() => decks.id),
  leagueId: integer("league_id").references(() => leagues.id),
  remainingBudget: decimal("remaining_budget", { precision: 10, scale: 2 }).notNull(),
  selectedAt: timestamp("selected_at").defaultNow(),
});

// Transactions (Card Purchases)
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  cardName: text("card_name").notNull(),
  cardSet: text("card_set").notNull(),
  cardCollectorNumber: text("card_collector_number").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  purchasedAt: timestamp("purchased_at").defaultNow(),
});

// App Settings (global config)
export const appSettings = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Fund Grants (admin adding funds to users)
export const fundGrants = pgTable("fund_grants", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  adminId: varchar("admin_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  reason: text("reason").notNull(),
  grantedAt: timestamp("granted_at").defaultNow(),
});

// User Budget with precon selection
export const userBudgets = pgTable("user_budgets", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  leagueId: integer("league_id").references(() => leagues.id),
  balance: decimal("balance", { precision: 10, scale: 2 }).notNull().default("0"),
  selectedPreconSlug: text("selected_precon_slug"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const decksRelations = relations(decks, ({ many }) => ({
  selections: many(userDeckSelections),
}));

export const userDeckSelectionsRelations = relations(userDeckSelections, ({ one }) => ({
  user: one(users, {
    fields: [userDeckSelections.userId],
    references: [users.id],
  }),
  deck: one(decks, {
    fields: [userDeckSelections.deckId],
    references: [decks.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

// Schemas
export const insertDeckSchema = createInsertSchema(decks).omit({ id: true });
export const insertLeagueSchema = createInsertSchema(leagues).omit({ id: true, createdAt: true });
export const insertLeagueMemberSchema = createInsertSchema(leagueMembers).omit({ id: true, joinedAt: true });
export const insertUserDeckSelectionSchema = createInsertSchema(userDeckSelections).omit({ id: true, selectedAt: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, purchasedAt: true });
export const insertFundGrantSchema = createInsertSchema(fundGrants).omit({ id: true, grantedAt: true });
export const insertUserBudgetSchema = createInsertSchema(userBudgets).omit({ id: true, createdAt: true });

// Types
export type Deck = typeof decks.$inferSelect;
export type InsertDeck = z.infer<typeof insertDeckSchema>;
export type League = typeof leagues.$inferSelect;
export type InsertLeague = z.infer<typeof insertLeagueSchema>;
export type LeagueMember = typeof leagueMembers.$inferSelect;
export type InsertLeagueMember = z.infer<typeof insertLeagueMemberSchema>;
export type UserDeckSelection = typeof userDeckSelections.$inferSelect;
export type InsertUserDeckSelection = z.infer<typeof insertUserDeckSelectionSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type FundGrant = typeof fundGrants.$inferSelect;
export type InsertFundGrant = z.infer<typeof insertFundGrantSchema>;
export type UserBudget = typeof userBudgets.$inferSelect;
export type InsertUserBudget = z.infer<typeof insertUserBudgetSchema>;
export type AppSetting = typeof appSettings.$inferSelect;

// API Payload Types
export type CreateDeckRequest = InsertDeck;
export type SelectDeckRequest = { deckId: number };
export type PurchaseCardRequest = {
  cardName: string;
  cardSet: string;
  cardCollectorNumber: string;
  price: number;
  imageUrl?: string;
};
