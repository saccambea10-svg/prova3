import { Deck } from "@/hooks/use-mtg";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ExternalLink, PlayCircle } from "lucide-react";
import { motion } from "framer-motion";

interface DeckCardProps {
  deck: Deck;
  onSelect: (deckId: number) => void;
  isSelecting: boolean;
}

export function DeckCard({ deck, onSelect, isSelecting }: DeckCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Card className="overflow-hidden glass-panel border-white/5 bg-black/40 h-full flex flex-col">
        {deck.imageUrl && (
          <div className="h-40 w-full overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent z-10" />
            <img 
              src={deck.imageUrl} 
              alt={deck.name} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
          </div>
        )}
        
        <CardHeader className="relative z-20 pb-2">
          <div className="flex justify-between items-start mb-2">
            <Badge variant="outline" className="border-secondary/50 text-secondary bg-secondary/5">Precon</Badge>
            <span className="font-mono text-lg text-emerald-400 font-bold">€{Number(deck.initialBudget).toFixed(2)}</span>
          </div>
          <CardTitle className="text-xl text-white group-hover:text-primary transition-colors">
            {deck.name}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 relative z-20">
          <p className="text-muted-foreground text-sm">
            {deck.description || "Starting budget assigned to this deck. Click to view full decklist on DeckCheck."}
          </p>
        </CardContent>
        
        <CardFooter className="flex gap-2 relative z-20">
          <Button 
            variant="ghost" 
            size="sm" 
            className="flex-1"
            onClick={() => window.open(deck.deckCheckUrl, "_blank")}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Decklist
          </Button>
          <Button 
            variant="default" 
            size="sm"
            className="flex-1 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
            onClick={() => onSelect(deck.id)}
            disabled={isSelecting}
          >
            <PlayCircle className="w-4 h-4 mr-2" />
            {isSelecting ? "Selecting..." : "Select Deck"}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
