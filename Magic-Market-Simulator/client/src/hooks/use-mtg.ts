import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertDeck } from "@shared/schema";
import { useAuth } from "./use-auth";

// Types derived from API responses
export interface ScryfallCard {
  id: string;
  name: string;
  set: string;
  set_name: string;
  collector_number: string;
  image_uris?: {
    normal: string;
    small: string;
  };
  card_faces?: Array<{
    image_uris?: {
      normal: string;
    }
  }>;
  prices: {
    eur: string | null;
    usd: string | null;
  };
}

export interface Deck {
  id: number;
  name: string;
  deckCheckUrl: string;
  initialBudget: string;
  imageUrl?: string;
  description?: string;
}

export interface Transaction {
  id: number;
  cardName: string;
  cardSet: string;
  price: string;
  imageUrl?: string;
  purchasedAt: string;
}

export interface Precon {
  slug: string;
  name: string;
  commander: string;
  commanderImageUrl: string;
  description: string;
  powerLevel: string;
  setName: string;
  setCode: string;
  releaseDate: string;
  deckCheckUrl: string;
}

export interface UserState {
  user: any;
  budget: {
    balance: string;
    grants: FundGrant[];
    selectedPreconSlug: string | null;
    selectedPrecon: Precon | null;
  };
}

export interface FundGrant {
  id: number;
  userId: string;
  adminId: string;
  amount: string;
  reason: string;
  grantedAt: string;
}

// === DECK HOOKS ===

export function useDecks() {
  return useQuery<Deck[]>({
    queryKey: [api.decks.list.path],
    queryFn: async () => {
      const res = await fetch(api.decks.list.path);
      if (!res.ok) throw new Error("Failed to fetch decks");
      return res.json();
    },
  });
}

export function useCreateDeck() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertDeck) => {
      const res = await fetch(api.decks.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create deck");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.decks.list.path] });
    },
  });
}

// === USER & SELECTION HOOKS ===

export function useUserMe() {
  const { isAuthenticated } = useAuth();
  return useQuery<UserState>({
    queryKey: [api.user.me.path],
    enabled: isAuthenticated,
    queryFn: async () => {
      const res = await fetch(api.user.me.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user data");
      return res.json();
    },
  });
}

export function useSelectDeck() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (deckId: number) => {
      const res = await fetch(api.user.selectDeck.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deckId }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to select deck");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.user.me.path] });
    },
  });
}

// === CARD & MARKET HOOKS ===

export function useCardSearch(query: string) {
  return useQuery<{ data: ScryfallCard[] }>({
    queryKey: [api.cards.search.path, query],
    enabled: query.length > 2,
    queryFn: async () => {
      const url = `${api.cards.search.path}?q=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to search cards");
      return res.json();
    },
  });
}

export function useBuyCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      cardName: string;
      cardSet: string;
      cardCollectorNumber: string;
      price: number;
      imageUrl?: string;
    }) => {
      const res = await fetch(api.cards.buy.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to purchase card");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.user.me.path] });
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
    },
  });
}

export function useTransactions() {
  return useQuery<Transaction[]>({
    queryKey: [api.transactions.list.path],
    queryFn: async () => {
      const res = await fetch(api.transactions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return res.json();
    },
  });
}

// === LEAGUE HOOKS ===

export interface League {
  id: number;
  name: string;
  adminId: string;
  inviteCode: string;
  createdAt: string;
}

export function useCreateLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await fetch(api.leagues.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create league");
      }
      return res.json() as Promise<League>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leagues.list.path] });
    },
  });
}

export function useLeagueByCode(code: string) {
  return useQuery<League>({
    queryKey: [api.leagues.get.path, code],
    enabled: code.length > 0,
    queryFn: async () => {
      const res = await fetch(`/api/leagues/${code}`);
      if (!res.ok) throw new Error("League not found");
      return res.json();
    },
  });
}

export function useJoinLeague() {
  return useMutation({
    mutationFn: async (code: string) => {
      const res = await fetch(`/api/leagues/${code}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to join league");
      }
      return res.json() as Promise<{ message: string; league: League }>;
    },
  });
}

export function useAllLeagues() {
  return useQuery<League[]>({
    queryKey: [api.leagues.list.path],
    queryFn: async () => {
      const res = await fetch(api.leagues.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leagues");
      return res.json();
    },
  });
}

export function useDeleteLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leagueId: number) => {
      const res = await fetch(`/api/leagues/${leagueId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to delete league");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leagues.list.path] });
    },
  });
}

// === SETTINGS HOOKS ===

export function useSetting(key: string) {
  return useQuery<{ value: string | null }>({
    queryKey: ['/api/settings', key],
    queryFn: async () => {
      const res = await fetch(`/api/settings/${key}`);
      if (!res.ok) throw new Error("Failed to fetch setting");
      return res.json();
    },
  });
}

export function useUpdateSetting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      const res = await fetch(`/api/settings/${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to update setting");
      }
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings', variables.key] });
    },
  });
}

// === FUND GRANT HOOKS ===

export function useGrantFunds() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, amount, reason }: { userId: string; amount: number; reason: string }) => {
      const res = await fetch(api.funds.grant.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, amount, reason }),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to grant funds");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admins.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.budget.me.path] });
    },
  });
}

export function useRemoveFunds() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, amount, reason }: { userId: string; amount: number; reason: string }) => {
      const res = await fetch(api.funds.remove.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, amount, reason }),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to remove funds");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admins.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.budget.me.path] });
    },
  });
}

export function useMyBudget() {
  return useQuery<{ balance: string; grants: FundGrant[] }>({
    queryKey: [api.budget.me.path],
    queryFn: async () => {
      const res = await fetch(api.budget.me.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch budget");
      return res.json();
    },
  });
}

// === PRECON HOOKS ===

export function usePrecons() {
  return useQuery<Precon[]>({
    queryKey: [api.precons.list.path],
    queryFn: async () => {
      const res = await fetch(api.precons.list.path);
      if (!res.ok) throw new Error("Failed to fetch precons");
      return res.json();
    },
  });
}

export function useSelectPrecon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (slug: string) => {
      const res = await fetch(api.precons.select.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to select precon");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.user.me.path] });
      queryClient.invalidateQueries({ queryKey: [api.budget.me.path] });
    },
  });
}

export function useResetPrecon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.precons.reset.path, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to reset precon");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.user.me.path] });
      queryClient.invalidateQueries({ queryKey: [api.budget.me.path] });
    },
  });
}

// === ADMIN MANAGEMENT HOOKS ===

export interface AdminUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  isAdmin: boolean;
}

export function useAllUsers() {
  return useQuery<AdminUser[]>({
    queryKey: [api.admins.list.path],
    queryFn: async () => {
      const res = await fetch(api.admins.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
  });
}

export function useGrantAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(`/api/admins/${userId}/grant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to grant admin privileges");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admins.list.path] });
    },
  });
}

export function useRevokeAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(`/api/admins/${userId}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to revoke admin privileges");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admins.list.path] });
    },
  });
}
