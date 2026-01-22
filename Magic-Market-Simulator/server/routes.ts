import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { PRECONS, getPreconBySlug } from "@shared/precons";

const SUPER_ADMIN_EMAIL = "saccambea10@gmail.com";

function isSuperAdmin(req: any): boolean {
  return req.user?.claims?.email === SUPER_ADMIN_EMAIL;
}

async function isAdminUser(req: any): Promise<boolean> {
  if (isSuperAdmin(req)) return true;
  const userId = req.user?.claims?.sub;
  if (!userId) return false;
  const user = await storage.getUser(userId);
  return user?.isAdmin === true;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- Decks ---
  app.get(api.decks.list.path, async (req, res) => {
    const decks = await storage.getDecks();
    res.json(decks);
  });

  app.post(api.decks.create.path, isAuthenticated, async (req: any, res) => {
    try {
      if (!(await isAdminUser(req))) {
        return res.status(403).json({ message: "Only administrators can perform this action" });
      }

      const input = api.decks.create.input.parse(req.body);
      const deck = await storage.createDeck(input);
      res.status(201).json(deck);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // --- User ---
  app.get(api.user.me.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    // Get or create user budget
    let userBudget = await storage.getUserBudget(userId);
    if (!userBudget) {
      const initialBudget = await storage.getSetting("initialBudget") || "0";
      userBudget = await storage.createUserBudget(userId, initialBudget);
    }
    
    // Get fund grants history
    const grants = await storage.getUserFundGrants(userId);
    
    // Get selected precon info
    let selectedPrecon = null;
    if (userBudget.selectedPreconSlug) {
      selectedPrecon = getPreconBySlug(userBudget.selectedPreconSlug);
    }
    
    res.json({
      user: req.user,
      budget: {
        balance: userBudget.balance,
        grants,
        selectedPreconSlug: userBudget.selectedPreconSlug,
        selectedPrecon
      }
    });
  });

  app.post(api.user.selectDeck.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const existing = await storage.getUserSelection(userId);
    if (existing) {
      return res.status(400).json({ message: "User already selected a deck" });
    }

    const { deckId } = req.body;
    const deck = await storage.getDeck(deckId);
    if (!deck) {
      return res.status(404).json({ message: "Deck not found" });
    }

    const selection = await storage.createUserSelection({
      userId,
      deckId,
      remainingBudget: deck.initialBudget,
    });
    res.json(selection);
  });

  // --- Cards & Transactions ---
  app.get(api.cards.search.path, async (req, res) => {
    const query = req.query.q as string;
    if (!query) return res.status(400).json({ message: "Query required" });
    
    try {
      // Fetch from Scryfall with unique:prints to get all editions
      // Scryfall API: https://api.scryfall.com/cards/search?q=...
      const searchQuery = `${query} unique:prints`;
      const response = await fetch(`https://api.scryfall.com/cards/search?q=${encodeURIComponent(searchQuery)}&order=eur`);
      if (!response.ok) {
         return res.status(response.status).json(await response.json());
      }
      const data = await response.json();
      res.json(data);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch from Scryfall" });
    }
  });

  app.post(api.cards.buy.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    // Get user budget (create if doesn't exist)
    let userBudget = await storage.getUserBudget(userId);
    if (!userBudget) {
      const initialBudget = await storage.getSetting("initialBudget") || "0";
      userBudget = await storage.createUserBudget(userId, initialBudget);
    }

    const { cardName, cardSet, cardCollectorNumber, price, imageUrl } = req.body;
    const cost = Number(price);
    const currentBalance = Number(userBudget.balance);

    if (cost > currentBalance) {
      return res.status(400).json({ message: "Insufficient budget" });
    }

    // Deduct budget
    const newBalance = (currentBalance - cost).toFixed(2);
    await storage.updateUserBalance(userId, newBalance);

    // Record transaction
    const tx = await storage.createTransaction({
      userId,
      cardName,
      cardSet,
      cardCollectorNumber,
      price: price.toString(),
      imageUrl
    });

    res.status(201).json(tx);
  });

  app.get(api.transactions.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const txs = await storage.getUserTransactions(userId);
    res.json(txs);
  });

  // --- Leagues ---
  app.post(api.leagues.create.path, isAuthenticated, async (req: any, res) => {
    if (!(await isAdminUser(req))) {
      return res.status(403).json({ message: "Only administrators can create leagues" });
    }

    const userId = req.user.claims.sub;
    const { name } = req.body;
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const league = await storage.createLeague({
      name,
      adminId: userId,
      inviteCode,
    });

    res.status(201).json(league);
  });

  app.get(api.leagues.get.path, async (req, res) => {
    const { code } = req.params;
    if (typeof code !== 'string') {
      return res.status(400).json({ message: "Invalid code" });
    }
    const league = await storage.getLeagueByInviteCode(code);
    if (!league) {
      return res.status(404).json({ message: "League not found" });
    }
    res.json(league);
  });

  app.post('/api/leagues/:code/join', isAuthenticated, async (req: any, res) => {
    const { code } = req.params;
    const userId = req.user.claims.sub;

    const league = await storage.getLeagueByInviteCode(code);
    if (!league) {
      return res.status(404).json({ message: "League not found" });
    }

    // Check if already a member
    const alreadyMember = await storage.isLeagueMember(league.id, userId);
    if (alreadyMember) {
      return res.json({ message: "Already a member", league });
    }

    // Join the league
    await storage.joinLeague(league.id, userId);
    res.json({ message: "Joined successfully", league });
  });

  // List all leagues (admin only)
  app.get(api.leagues.list.path, isAuthenticated, async (req: any, res) => {
    if (!(await isAdminUser(req))) {
      return res.status(403).json({ message: "Only administrators can list all leagues" });
    }
    const allLeagues = await storage.getAllLeagues();
    res.json(allLeagues);
  });

  // Delete a league (admin only)
  app.delete('/api/leagues/:id', isAuthenticated, async (req: any, res) => {
    if (!(await isAdminUser(req))) {
      return res.status(403).json({ message: "Only administrators can delete leagues" });
    }
    const leagueId = parseInt(req.params.id, 10);
    if (isNaN(leagueId)) {
      return res.status(400).json({ message: "Invalid league ID" });
    }
    const league = await storage.getLeague(leagueId);
    if (!league) {
      return res.status(404).json({ message: "League not found" });
    }
    await storage.deleteLeague(leagueId);
    res.json({ message: "League deleted successfully" });
  });

  // --- Admin Management (Super Admin Only) ---
  app.get(api.admins.list.path, isAuthenticated, async (req: any, res) => {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({ message: "Only the super administrator can access this" });
    }
    const allUsers = await storage.getAllUsers();
    res.json(allUsers);
  });

  app.post("/api/admins/:userId/grant", isAuthenticated, async (req: any, res) => {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({ message: "Only the super administrator can grant admin privileges" });
    }
    const { userId } = req.params;
    const user = await storage.setUserAdmin(userId, true);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.post("/api/admins/:userId/revoke", isAuthenticated, async (req: any, res) => {
    if (!isSuperAdmin(req)) {
      return res.status(403).json({ message: "Only the super administrator can revoke admin privileges" });
    }
    const { userId } = req.params;
    // Cannot revoke super admin's own privileges
    if (req.user.claims.email === SUPER_ADMIN_EMAIL && userId === req.user.claims.sub) {
      return res.status(400).json({ message: "Cannot revoke your own super admin privileges" });
    }
    const user = await storage.setUserAdmin(userId, false);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  // --- Settings ---
  app.get("/api/settings/:key", async (req, res) => {
    const { key } = req.params;
    const value = await storage.getSetting(key);
    res.json({ value: value || null });
  });

  app.post("/api/settings/:key", isAuthenticated, async (req: any, res) => {
    if (!(await isAdminUser(req))) {
      return res.status(403).json({ message: "Only administrators can change settings" });
    }
    const { key } = req.params;
    const { value } = req.body;
    if (typeof value !== 'string' || !value.trim()) {
      return res.status(400).json({ message: "Value is required" });
    }
    const setting = await storage.setSetting(key, value.trim());
    res.json(setting);
  });

  // --- Fund Grants ---
  app.post(api.funds.grant.path, isAuthenticated, async (req: any, res) => {
    if (!(await isAdminUser(req))) {
      return res.status(403).json({ message: "Only administrators can grant funds" });
    }

    const { userId, reason } = req.body;
    const amount = Number(req.body.amount);
    
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: "User ID is required" });
    }
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: "Amount must be a positive number" });
    }
    if (!reason || typeof reason !== 'string' || !reason.trim()) {
      return res.status(400).json({ message: "Reason is required" });
    }
    
    const adminId = req.user.claims.sub;

    // Get or create user budget
    let userBudget = await storage.getUserBudget(userId);
    if (!userBudget) {
      // Get initial budget from settings
      const initialBudget = await storage.getSetting("initialBudget") || "0";
      userBudget = await storage.createUserBudget(userId, initialBudget);
    }

    // Add funds
    const newBalance = (parseFloat(userBudget.balance) + amount).toFixed(2);
    await storage.updateUserBalance(userId, newBalance);

    // Record the grant
    const grant = await storage.createFundGrant({
      userId,
      adminId,
      amount: amount.toFixed(2),
      reason: reason.trim(),
    });

    res.json({ grant, newBalance });
  });

  app.post(api.funds.remove.path, isAuthenticated, async (req: any, res) => {
    if (!(await isAdminUser(req))) {
      return res.status(403).json({ message: "Only administrators can remove funds" });
    }

    const { userId, reason } = req.body;
    const amount = Number(req.body.amount);
    
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: "User ID is required" });
    }
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: "Amount must be a positive number" });
    }
    if (!reason || typeof reason !== 'string' || !reason.trim()) {
      return res.status(400).json({ message: "Reason is required" });
    }
    
    const adminId = req.user.claims.sub;

    // Get user budget
    const userBudget = await storage.getUserBudget(userId);
    if (!userBudget) {
      return res.status(400).json({ message: "User has no budget record" });
    }

    const currentBalance = parseFloat(userBudget.balance);
    if (amount > currentBalance) {
      return res.status(400).json({ message: `Cannot remove more than current balance (€${currentBalance.toFixed(2)})` });
    }

    // Remove funds
    const newBalance = (currentBalance - amount).toFixed(2);
    await storage.updateUserBalance(userId, newBalance);

    // Record the removal as a negative grant
    const grant = await storage.createFundGrant({
      userId,
      adminId,
      amount: (-amount).toFixed(2),
      reason: reason.trim(),
    });

    res.json({ grant, newBalance });
  });

  app.get(api.funds.userGrants.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const grants = await storage.getUserFundGrants(userId);
    res.json(grants);
  });

  // --- User Budget ---
  app.get(api.budget.me.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    let userBudget = await storage.getUserBudget(userId);
    if (!userBudget) {
      // Create budget with initial amount from settings
      const initialBudget = await storage.getSetting("initialBudget") || "0";
      userBudget = await storage.createUserBudget(userId, initialBudget);
    }

    const grants = await storage.getUserFundGrants(userId);
    res.json({ balance: userBudget.balance, grants });
  });

  // --- Precons ---
  app.get(api.precons.list.path, (req, res) => {
    res.json(PRECONS);
  });

  app.post(api.precons.select.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { slug } = req.body;

    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ message: "Precon slug is required" });
    }

    const precon = getPreconBySlug(slug);
    if (!precon) {
      return res.status(400).json({ message: "Invalid precon slug" });
    }

    // Ensure user has a budget record
    let userBudget = await storage.getUserBudget(userId);
    if (!userBudget) {
      const initialBudget = await storage.getSetting("initialBudget") || "0";
      userBudget = await storage.createUserBudget(userId, initialBudget);
    }

    // Update precon selection
    const updated = await storage.selectPrecon(userId, slug);
    res.json({ budget: updated, precon });
  });

  app.post(api.precons.reset.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const updated = await storage.resetPrecon(userId);
    res.json({ budget: updated });
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingDecks = await storage.getDecks();
  if (existingDecks.length === 0) {
    await storage.createDeck({
      name: "Eldrazi Incursion",
      deckCheckUrl: "https://deckcheck.co/app/precons/eldrazi-incursion",
      initialBudget: "50.00",
      imageUrl: "https://cards.scryfall.io/art_crop/front/c/c/ccf13a39-55cb-4e13-8cf1-e9999917daea.jpg"
    });
    await storage.createDeck({
      name: "Squirreled Away",
      deckCheckUrl: "https://deckcheck.co/app/precons/squirreled-away",
      initialBudget: "40.00",
      imageUrl: "https://cards.scryfall.io/art_crop/front/2/a/2a4b76a8-3911-471e-9a74-d0299831d3d6.jpg"
    });
    await storage.createDeck({
      name: "Tricky Terrain",
      deckCheckUrl: "https://deckcheck.co/app/precons/tricky-terrain",
      initialBudget: "45.00",
      imageUrl: "https://cards.scryfall.io/art_crop/front/9/5/95f27eeb-6f14-4db3-9861-1271720d27e1.jpg"
    });
  }
}
