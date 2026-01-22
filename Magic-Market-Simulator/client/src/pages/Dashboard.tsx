import { useUserMe, usePrecons, useSelectPrecon, useResetPrecon, type Precon } from "@/hooks/use-mtg";
import { CardSearch } from "@/components/CardSearch";
import { TransactionHistory } from "@/components/TransactionHistory";
import { Loader2, ExternalLink, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function PreconCard({ precon, onSelect, isSelecting }: { 
  precon: Precon; 
  onSelect: (slug: string) => void;
  isSelecting: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden bg-black/40 border-white/10 hover-elevate">
        <div className="relative h-48 overflow-hidden">
          <img
            src={precon.commanderImageUrl}
            alt={precon.commander}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <div className="absolute bottom-2 left-2 right-2">
            <Badge variant="secondary" className="text-xs">
              {precon.setName}
            </Badge>
          </div>
        </div>
        <CardContent className="p-4 space-y-3">
          <div>
            <h3 className="text-lg font-display font-bold text-white">{precon.name}</h3>
            <p className="text-sm text-purple-300">{precon.commander}</p>
          </div>
          <p className="text-sm text-muted-foreground">{precon.description}</p>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="outline" className="text-xs">
              Power: {precon.powerLevel}
            </Badge>
            <a 
              href={precon.deckCheckUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
              data-testid={`link-deckcheck-${precon.slug}`}
            >
              View on DeckCheck
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <Button 
            className="w-full" 
            onClick={() => onSelect(precon.slug)}
            disabled={isSelecting}
            data-testid={`button-select-${precon.slug}`}
          >
            {isSelecting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Select This Deck"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Dashboard() {
  const { data: userState, isLoading: isUserLoading } = useUserMe();
  const { data: precons, isLoading: isPreconLoading } = usePrecons();
  const { mutate: selectPrecon, isPending: isSelecting } = useSelectPrecon();
  const { mutate: resetPrecon, isPending: isResetting } = useResetPrecon();
  const { toast } = useToast();

  const handleResetPrecon = () => {
    resetPrecon(undefined, {
      onSuccess: () => {
        toast({ 
          title: "Deck Reset", 
          description: "You can now choose a new precon deck.",
          className: "border-purple-500 bg-purple-950/90 text-white"
        });
      },
      onError: (err) => {
        toast({ 
          title: "Error", 
          description: err.message, 
          variant: "destructive" 
        });
      }
    });
  };

  if (isUserLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  const balance = userState?.budget?.balance || "0.00";
  const grants = userState?.budget?.grants || [];
  const selectedPrecon = userState?.budget?.selectedPrecon;

  const handleSelectPrecon = (slug: string) => {
    selectPrecon(slug, {
      onSuccess: () => {
        toast({ 
          title: "Deck Selected", 
          description: "You can now start purchasing cards!",
          className: "border-emerald-500 bg-emerald-950/90 text-white"
        });
      },
      onError: (err) => {
        toast({ 
          title: "Error", 
          description: err.message, 
          variant: "destructive" 
        });
      }
    });
  };

  if (!selectedPrecon) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-display font-bold text-white mb-4 text-glow">Choose Your Precon</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Select a preconstructed deck from DeckCheck.co. Your budget will be set by the administrator.
          </p>
        </div>

        {isPreconLoading ? (
          <div className="flex justify-center">
            <Loader2 className="animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {precons?.map((precon) => (
              <PreconCard
                key={precon.slug}
                precon={precon}
                onSelect={handleSelectPrecon}
                isSelecting={isSelecting}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-900/20 border border-primary/20 backdrop-blur-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-purple-200 mb-1">Selected Deck</h3>
              <p className="text-xl font-display font-bold text-white truncate">{selectedPrecon.name}</p>
              <p className="text-sm text-purple-300">{selectedPrecon.commander}</p>
            </div>
            <Button 
              size="icon" 
              variant="ghost" 
              onClick={handleResetPrecon}
              disabled={isResetting}
              className="text-purple-300 hover:text-white"
              data-testid="button-change-deck"
              title="Change deck"
            >
              {isResetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            </Button>
          </div>
        </div>
        
        <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/20 to-green-900/20 border border-emerald-500/20 backdrop-blur-md">
          <h3 className="text-sm font-medium text-emerald-200 mb-1">Available Budget</h3>
          <p className="text-3xl font-mono font-bold text-emerald-400 gold-glow" data-testid="text-balance">
            €{Number(balance).toFixed(2)}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex items-center justify-center">
          <a 
            href={selectedPrecon.deckCheckUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-gray-400 hover:text-white underline underline-offset-4 transition-colors flex items-center gap-2"
            data-testid="link-view-decklist"
          >
            View Decklist on DeckCheck
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </motion.div>

      {grants.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-black/40 border border-white/10"
        >
          <h3 className="text-lg font-medium text-white mb-4">Recent Fund Grants</h3>
          <div className="space-y-3">
            {grants.slice(0, 5).map((grant) => (
              <div key={grant.id} className="flex justify-between items-center p-3 rounded-lg bg-black/30 border border-white/5">
                <div>
                  <p className="text-sm text-white">{grant.reason}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(grant.grantedAt).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-emerald-400 font-mono font-medium">+€{Number(grant.amount).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-white">Marketplace</h2>
          </div>
          <CardSearch />
        </div>

        <div className="lg:col-span-1 space-y-6">
          <h2 className="text-2xl font-display font-bold text-white">Purchase History</h2>
          <TransactionHistory />
        </div>
      </div>
    </div>
  );
}
