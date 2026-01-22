import { useTransactions } from "@/hooks/use-mtg";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ScrollArea } from "./ui/scroll-area";
import { Loader2 } from "lucide-react";

export function TransactionHistory() {
  const { data: transactions, isLoading } = useTransactions();

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="rounded-xl border border-white/10 bg-black/40 backdrop-blur-sm overflow-hidden">
      <div className="p-4 border-b border-white/10 bg-white/5">
        <h3 className="font-display font-semibold text-lg text-white">Purchase History</h3>
      </div>
      <ScrollArea className="h-[400px]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-white/5">
              <TableHead className="text-gray-400">Card</TableHead>
              <TableHead className="text-gray-400">Set</TableHead>
              <TableHead className="text-gray-400">Date</TableHead>
              <TableHead className="text-right text-gray-400">Price</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                  No purchases yet. Start building your deck!
                </TableCell>
              </TableRow>
            ) : (
              transactions?.map((tx) => (
                <TableRow key={tx.id} className="border-white/5 hover:bg-white/5 transition-colors">
                  <TableCell className="font-medium text-white flex items-center gap-3">
                    {tx.imageUrl && (
                      <img 
                        src={tx.imageUrl} 
                        alt="" 
                        className="w-8 h-11 rounded-sm object-cover border border-white/10 hidden sm:block" 
                      />
                    )}
                    {tx.cardName}
                  </TableCell>
                  <TableCell className="text-gray-400 uppercase text-xs tracking-wider">{tx.cardSet}</TableCell>
                  <TableCell className="text-gray-400 text-sm">
                    {format(new Date(tx.purchasedAt), "MMM d, HH:mm")}
                  </TableCell>
                  <TableCell className="text-right font-mono text-emerald-400">
                    -€{Number(tx.price).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
