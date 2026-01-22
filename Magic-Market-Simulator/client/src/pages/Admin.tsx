import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateLeague, useAllUsers, useGrantAdmin, useRevokeAdmin, useSetting, useUpdateSetting, useGrantFunds, useRemoveFunds, useAllLeagues, useDeleteLeague, type League, type AdminUser } from "@/hooks/use-mtg";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { Loader2, Copy, Check, Users, Shield, ShieldOff, Crown, Settings, Coins, Minus, Trash2, Trophy } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const leagueFormSchema = z.object({
  name: z.string().min(1, "League name is required"),
});

const fundGrantSchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  reason: z.string().min(1, "Reason is required"),
});

const SUPER_ADMIN_EMAIL = "saccambea10@gmail.com";

export default function Admin() {
  const { mutate: createLeague, isPending: isCreatingLeague } = useCreateLeague();
  const { data: allUsers, isLoading: isLoadingUsers } = useAllUsers();
  const { mutate: grantAdmin, isPending: isGranting } = useGrantAdmin();
  const { mutate: revokeAdmin, isPending: isRevoking } = useRevokeAdmin();
  const { data: initialBudgetSetting } = useSetting("initialBudget");
  const { mutate: updateSetting, isPending: isUpdatingSetting } = useUpdateSetting();
  const { mutate: grantFunds, isPending: isGrantingFunds } = useGrantFunds();
  const { mutate: removeFunds, isPending: isRemovingFunds } = useRemoveFunds();
  const { data: allLeagues, isLoading: isLoadingLeagues } = useAllLeagues();
  const { mutate: deleteLeague, isPending: isDeletingLeague } = useDeleteLeague();
  const { toast } = useToast();
  const [createdLeague, setCreatedLeague] = useState<League | null>(null);
  const [copied, setCopied] = useState(false);
  const [initialBudget, setInitialBudget] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [fundDialogOpen, setFundDialogOpen] = useState(false);
  const [fundAction, setFundAction] = useState<"add" | "remove">("add");

  useEffect(() => {
    if (initialBudgetSetting?.value) {
      setInitialBudget(initialBudgetSetting.value);
    }
  }, [initialBudgetSetting]);

  const leagueForm = useForm<z.infer<typeof leagueFormSchema>>({
    resolver: zodResolver(leagueFormSchema),
    defaultValues: {
      name: "",
    },
  });

  const fundForm = useForm<z.infer<typeof fundGrantSchema>>({
    resolver: zodResolver(fundGrantSchema),
    defaultValues: {
      amount: 10,
      reason: "",
    },
  });

  function onLeagueSubmit(values: z.infer<typeof leagueFormSchema>) {
    createLeague(values, {
      onSuccess: (league) => {
        setCreatedLeague(league);
        toast({ title: "League Created", description: "Share the invite link with your players!" });
        leagueForm.reset();
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  }

  function copyInviteLink() {
    if (createdLeague) {
      const link = `${window.location.origin}/join/${createdLeague.inviteCode}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied!", description: "Invite link copied to clipboard." });
    }
  }

  function saveInitialBudget() {
    updateSetting({ key: "initialBudget", value: initialBudget }, {
      onSuccess: () => {
        toast({ title: "Saved", description: "Initial budget updated." });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  }

  function openFundDialog(user: AdminUser, action: "add" | "remove") {
    setSelectedUser(user);
    setFundAction(action);
    setFundDialogOpen(true);
    fundForm.reset();
  }

  function onFundSubmit(values: z.infer<typeof fundGrantSchema>) {
    if (!selectedUser) return;
    
    if (fundAction === "add") {
      grantFunds({ userId: selectedUser.id, amount: values.amount, reason: values.reason }, {
        onSuccess: () => {
          toast({ title: "Funds Granted", description: `Added €${values.amount.toFixed(2)} to ${selectedUser.firstName || selectedUser.email}` });
          setFundDialogOpen(false);
          fundForm.reset();
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      });
    } else {
      removeFunds({ userId: selectedUser.id, amount: values.amount, reason: values.reason }, {
        onSuccess: () => {
          toast({ title: "Funds Removed", description: `Removed €${values.amount.toFixed(2)} from ${selectedUser.firstName || selectedUser.email}` });
          setFundDialogOpen(false);
          fundForm.reset();
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      });
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl space-y-8">
      <h1 className="text-3xl font-display font-bold text-white text-center mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Initial Budget Setting */}
        <Card className="bg-black/40 border-white/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              <CardTitle className="text-xl text-white">Initial Budget</CardTitle>
            </div>
            <CardDescription>Set the starting budget for all new users.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="number"
                step="0.01"
                value={initialBudget}
                onChange={(e) => setInitialBudget(e.target.value)}
                placeholder="e.g. 50.00"
                className="bg-black/50"
                data-testid="input-initial-budget"
              />
              <Button 
                onClick={saveInitialBudget} 
                disabled={isUpdatingSetting}
                data-testid="button-save-budget"
              >
                {isUpdatingSetting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
              </Button>
            </div>
            <p className="text-xs text-gray-400">
              Current: €{initialBudgetSetting?.value || "0.00"}
            </p>
          </CardContent>
        </Card>

        {/* League Creation */}
        <Card className="bg-black/40 border-white/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <CardTitle className="text-xl text-white">Create League</CardTitle>
            </div>
            <CardDescription>Create a new league and invite players via link.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...leagueForm}>
              <form onSubmit={leagueForm.handleSubmit(onLeagueSubmit)} className="space-y-4">
                <FormField
                  control={leagueForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">League Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g. Friday Night Magic League" 
                          {...field} 
                          className="bg-black/50"
                          data-testid="input-league-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isCreatingLeague}
                  data-testid="button-create-league"
                >
                  {isCreatingLeague ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create League"}
                </Button>
              </form>
            </Form>

            {createdLeague && (
              <div className="mt-6 p-4 rounded-lg bg-emerald-900/30 border border-emerald-500/30">
                <p className="text-sm text-emerald-300 mb-2">League "{createdLeague.name}" created!</p>
                <div className="flex items-center gap-2">
                  <Input 
                    readOnly 
                    value={`${window.location.origin}/join/${createdLeague.inviteCode}`}
                    className="bg-black/50 text-xs"
                    data-testid="input-invite-link"
                  />
                  <Button 
                    size="icon" 
                    variant="outline" 
                    onClick={copyInviteLink}
                    data-testid="button-copy-invite"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Code: <span className="font-mono text-white">{createdLeague.inviteCode}</span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* User Management with Fund Grants */}
      <Card className="bg-black/40 border-white/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-primary" />
            <CardTitle className="text-xl text-white">Manage Users & Funds</CardTitle>
          </div>
          <CardDescription>Grant or revoke admin privileges, and add funds to user accounts.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingUsers ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : allUsers && allUsers.length > 0 ? (
            <div className="space-y-3">
              {allUsers.map((user) => {
                const isSuperAdmin = user.email === SUPER_ADMIN_EMAIL;
                const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
                const initials = displayName.slice(0, 2).toUpperCase();

                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-black/30 border border-white/5"
                    data-testid={`user-row-${user.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.profileImageUrl || undefined} alt={displayName} />
                        <AvatarFallback className="bg-primary/20 text-primary text-sm">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-white">{displayName}</p>
                          {isSuperAdmin && (
                            <Crown className="w-4 h-4 text-yellow-500" />
                          )}
                          {user.isAdmin && !isSuperAdmin && (
                            <Shield className="w-4 h-4 text-primary" />
                          )}
                        </div>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openFundDialog(user, "add")}
                        data-testid={`button-grant-funds-${user.id}`}
                      >
                        <Coins className="w-4 h-4 mr-1" /> Add
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openFundDialog(user, "remove")}
                        data-testid={`button-remove-funds-${user.id}`}
                      >
                        <Minus className="w-4 h-4 mr-1" /> Remove
                      </Button>

                      {!isSuperAdmin && (
                        <Button
                          variant={user.isAdmin ? "destructive" : "outline"}
                          size="sm"
                          disabled={isGranting || isRevoking}
                          onClick={() => {
                            if (user.isAdmin) {
                              revokeAdmin(user.id, {
                                onSuccess: () => toast({ title: "Admin Revoked", description: `${displayName} is no longer an admin.` }),
                                onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
                              });
                            } else {
                              grantAdmin(user.id, {
                                onSuccess: () => toast({ title: "Admin Granted", description: `${displayName} is now an admin.` }),
                                onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
                              });
                            }
                          }}
                          data-testid={`button-toggle-admin-${user.id}`}
                        >
                          {user.isAdmin ? (
                            <>
                              <ShieldOff className="w-4 h-4 mr-1" /> Revoke
                            </>
                          ) : (
                            <>
                              <Shield className="w-4 h-4 mr-1" /> Grant Admin
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">No users found.</p>
          )}
        </CardContent>
      </Card>

      {/* Leagues Management */}
      <Card className="bg-black/40 border-white/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            <CardTitle className="text-xl text-white">Manage Leagues</CardTitle>
          </div>
          <CardDescription>View and delete existing leagues.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingLeagues ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : allLeagues && allLeagues.length > 0 ? (
            <div className="space-y-3">
              {allLeagues.map((league) => (
                <div
                  key={league.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-black/30 border border-white/5"
                  data-testid={`league-row-${league.id}`}
                >
                  <div>
                    <p className="text-sm font-medium text-white">{league.name}</p>
                    <p className="text-xs text-gray-400">
                      Code: <span className="font-mono text-primary">{league.inviteCode}</span>
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={isDeletingLeague}
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete "${league.name}"? This will also remove all members from the league.`)) {
                        deleteLeague(league.id, {
                          onSuccess: () => toast({ title: "League Deleted", description: `"${league.name}" has been deleted.` }),
                          onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
                        });
                      }
                    }}
                    data-testid={`button-delete-league-${league.id}`}
                  >
                    <Trash2 className="w-4 h-4 mr-1" /> Delete
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">No leagues created yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Fund Grant/Remove Dialog */}
      <Dialog open={fundDialogOpen} onOpenChange={setFundDialogOpen}>
        <DialogContent className="bg-black/90 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">
              {fundAction === "add" ? "Add Funds to" : "Remove Funds from"} {selectedUser?.firstName || selectedUser?.email}
            </DialogTitle>
          </DialogHeader>
          <Form {...fundForm}>
            <form onSubmit={fundForm.handleSubmit(onFundSubmit)} className="space-y-4">
              <FormField
                control={fundForm.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300">Amount (€)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01"
                        {...field} 
                        className="bg-black/50"
                        data-testid="input-fund-amount"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={fundForm.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300">Reason</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={fundAction === "add" ? "e.g. Weekly bonus, Tournament prize, etc." : "e.g. Correction, Penalty, Refund, etc."}
                        {...field} 
                        className="bg-black/50"
                        data-testid="input-fund-reason"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full" 
                variant={fundAction === "remove" ? "destructive" : "default"}
                disabled={isGrantingFunds || isRemovingFunds}
                data-testid="button-confirm-fund-action"
              >
                {(isGrantingFunds || isRemovingFunds) ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : fundAction === "add" ? (
                  "Add Funds"
                ) : (
                  "Remove Funds"
                )}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
