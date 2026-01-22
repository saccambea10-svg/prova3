import { useState, useMemo } from "react";
import { useCardSearch, useBuyCard } from "@/hooks/use-mtg";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Search, Loader2, ShoppingCart, ChevronDown, ChevronUp, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

interface GroupedCard {
  name: string;
  editions: any[];
  cheapestEdition: any;
}

export function CardSearch() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const { data, isLoading } = useCardSearch(search);
  const { mutate: buyCard, isPending: isBuying } = useBuyCard();
  const { toast } = useToast();

  const groupedCards = useMemo(() => {
    if (!data?.data) return [];
    
    const groups: Record<string, any[]> = {};
    
    data.data.forEach((card: any) => {
      const name = card.name;
      if (!groups[name]) {
        groups[name] = [];
      }
      groups[name].push(card);
    });
    
    return Object.entries(groups).map(([name, editions]): GroupedCard => {
      const editionsWithPrice = editions.filter(e => e.prices.eur && parseFloat(e.prices.eur) > 0);
      const cheapestEdition = editionsWithPrice.length > 0 
        ? editionsWithPrice.reduce((min, e) => 
            parseFloat(e.prices.eur) < parseFloat(min.prices.eur) ? e : min
          )
        : editions[0];
      
      return { name, editions, cheapestEdition };
    });
  }, [data]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(query);
    setExpandedCard(null);
  };

  const handleBuy = (card: any) => {
    const price = parseFloat(card.prices.eur || "0");
    if (!price) {
      toast({
        title: "Cannot purchase",
        description: "This card has no Euro price listed on Scryfall.",
        variant: "destructive",
      });
      return;
    }

    buyCard({
      cardName: card.name,
      cardSet: card.set.toUpperCase(),
      cardCollectorNumber: card.collector_number,
      price: price,
      imageUrl: card.image_uris?.normal || card.card_faces?.[0]?.image_uris?.normal,
    }, {
      onSuccess: () => {
        toast({
          title: "Purchase Successful",
          description: `Bought ${card.name} (${card.set_name}) for €${price.toFixed(2)}`,
          className: "border-emerald-500 bg-emerald-950/90 text-white",
        });
      },
      onError: (err) => {
        toast({
          title: "Purchase Failed",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  const toggleExpand = (cardName: string) => {
    setExpandedCard(expandedCard === cardName ? null : cardName);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search for cards (e.g. 'Sol Ring')..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 h-12 bg-black/40 border-white/10 focus:border-primary/50 text-lg"
            data-testid="input-card-search"
          />
        </div>
        <Button type="submit" size="lg" className="h-12 px-8 bg-primary hover:bg-primary/90" data-testid="button-search">
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Search"}
        </Button>
      </form>

      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {groupedCards.map((group) => {
            const isExpanded = expandedCard === group.name;
            const cheapest = group.cheapestEdition;
            const image = cheapest?.image_uris?.normal || cheapest?.card_faces?.[0]?.image_uris?.normal;
            const hasMultipleEditions = group.editions.length > 1;
            
            if (!image) return null;

            return (
              <motion.div
                key={group.name}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="bg-black/30 rounded-xl border border-white/10 overflow-hidden"
                data-testid={`card-group-${group.name.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-32 shrink-0">
                      <img 
                        src={image} 
                        alt={group.name} 
                        className="w-full rounded-lg shadow-lg"
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-display font-bold text-white mb-2">{group.name}</h3>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-400" />
                          Cheapest: {cheapest?.set_name}
                        </Badge>
                        {cheapest?.prices.eur && (
                          <span className="text-xl font-bold text-emerald-400">
                            €{cheapest.prices.eur}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Button 
                          className="gap-2 bg-emerald-600 hover:bg-emerald-500"
                          onClick={() => handleBuy(cheapest)}
                          disabled={isBuying || !cheapest?.prices.eur}
                          data-testid={`button-buy-cheapest-${group.name.replace(/\s+/g, '-').toLowerCase()}`}
                        >
                          {isBuying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
                          Buy Cheapest
                        </Button>
                        
                        {hasMultipleEditions && (
                          <Button 
                            variant="outline" 
                            className="gap-2"
                            onClick={() => toggleExpand(group.name)}
                            data-testid={`button-show-editions-${group.name.replace(/\s+/g, '-').toLowerCase()}`}
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            {group.editions.length} Editions
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-white/10 p-4 bg-black/20">
                        <h4 className="text-sm font-medium text-gray-400 mb-3">All Editions (sorted by price)</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {group.editions
                            .sort((a, b) => {
                              const priceA = parseFloat(a.prices.eur || "9999");
                              const priceB = parseFloat(b.prices.eur || "9999");
                              return priceA - priceB;
                            })
                            .map((edition: any) => {
                              const editionImage = edition.image_uris?.small || edition.card_faces?.[0]?.image_uris?.small;
                              const isCheapest = edition.id === cheapest?.id;
                              const price = edition.prices.eur;
                              
                              return (
                                <div 
                                  key={edition.id}
                                  className={`flex items-center gap-3 p-2 rounded-lg border ${
                                    isCheapest 
                                      ? 'bg-emerald-900/30 border-emerald-500/50' 
                                      : 'bg-black/30 border-white/5'
                                  }`}
                                  data-testid={`edition-${edition.set}-${edition.collector_number}`}
                                >
                                  {editionImage && (
                                    <img 
                                      src={editionImage} 
                                      alt={edition.set_name}
                                      className="w-12 h-auto rounded"
                                    />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white truncate">{edition.set_name}</p>
                                    <p className="text-xs text-gray-400">#{edition.collector_number}</p>
                                  </div>
                                  <div className="text-right flex flex-col items-end gap-1">
                                    {price ? (
                                      <>
                                        <span className={`font-bold ${isCheapest ? 'text-emerald-400' : 'text-white'}`}>
                                          €{price}
                                        </span>
                                        {isCheapest && (
                                          <Badge variant="secondary" className="text-xs bg-emerald-800 text-emerald-200">
                                            Best Price
                                          </Badge>
                                        )}
                                      </>
                                    ) : (
                                      <span className="text-gray-500 text-sm">N/A</span>
                                    )}
                                  </div>
                                  <Button
                                    size="sm"
                                    variant={isCheapest ? "default" : "outline"}
                                    className={isCheapest ? "bg-emerald-600 hover:bg-emerald-500" : ""}
                                    onClick={() => handleBuy(edition)}
                                    disabled={isBuying || !price}
                                    data-testid={`button-buy-${edition.set}-${edition.collector_number}`}
                                  >
                                    <ShoppingCart className="w-3 h-3" />
                                  </Button>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      
      {data?.data?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No cards found. Try a different search term.
        </div>
      )}
    </div>
  );
}
