import { useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useLeagueByCode, useJoinLeague } from "@/hooks/use-mtg";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Users, CheckCircle, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function JoinLeague() {
  const [, params] = useRoute("/join/:code");
  const [, navigate] = useLocation();
  const code = params?.code || "";
  const { data: league, isLoading, error } = useLeagueByCode(code);
  const { mutate: joinLeague, isPending: isJoining, isSuccess, data: joinResult } = useJoinLeague();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user && league && !isSuccess && !isJoining) {
      joinLeague(code, {
        onSuccess: (result) => {
          toast({ 
            title: result.message === "Already a member" ? "Welcome Back!" : "League Joined!", 
            description: result.message === "Already a member" 
              ? `You're already a member of "${league.name}".`
              : `You've joined "${league.name}" successfully!`
          });
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      });
    }
  }, [user, league, isSuccess, isJoining, joinLeague, code, toast]);

  if (isLoading || isAuthLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" data-testid="loader-join" />
      </div>
    );
  }

  if (error || !league) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <Card className="bg-black/40 border-red-500/30">
          <CardHeader className="text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <CardTitle className="text-2xl text-red-400">League Not Found</CardTitle>
            <CardDescription>
              The invite link you followed is invalid or has expired.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button 
              variant="outline" 
              onClick={() => navigate("/")}
              data-testid="button-go-home"
            >
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <Card className="bg-black/40 border-white/10">
          <CardHeader className="text-center">
            <Users className="w-12 h-12 text-primary mx-auto mb-4" />
            <CardTitle className="text-2xl text-white">Join "{league.name}"</CardTitle>
            <CardDescription>
              You've been invited to join this Magic league! Sign in to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <Button 
              className="w-full" 
              onClick={() => window.location.href = `/api/login?returnTo=${encodeURIComponent(`/join/${code}`)}`}
              data-testid="button-login-to-join"
            >
              Sign in with Google
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isJoining) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center flex-col gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Joining league...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-md">
      <Card className="bg-black/40 border-emerald-500/30">
        <CardHeader className="text-center">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
          <CardTitle className="text-2xl text-white">Welcome to "{league.name}"!</CardTitle>
          <CardDescription>
            You're now part of this league. Head to the dashboard to select your deck and start building!
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Button 
            className="w-full" 
            onClick={() => navigate("/dashboard")}
            data-testid="button-go-to-dashboard"
          >
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
