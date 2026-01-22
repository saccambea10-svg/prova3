import { useAuth } from "@/hooks/use-auth";
import { useUserMe } from "@/hooks/use-mtg";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Coins, LogOut, Shield, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout } = useAuth();
  const { data: userState } = useUserMe();

  return (
    <nav className="border-b border-white/10 bg-black/60 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-800 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white group-hover:text-primary transition-colors">
              Magic<span className="text-secondary">Market</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                {userState?.selection && (
                  <div className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
                    <Coins className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-medium text-gray-300">Balance:</span>
                    <span className="font-mono font-bold text-white">
                      €{Number(userState.selection.remainingBudget).toFixed(2)}
                    </span>
                  </div>
                )}
                
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="hidden md:flex text-gray-300 hover:text-white" data-testid="link-dashboard">
                    Dashboard
                  </Button>
                </Link>

                {user.isAdmin && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="hidden md:flex text-primary hover:text-white" data-testid="link-admin">
                      <Shield className="w-4 h-4 mr-1" />
                      Admin
                    </Button>
                  </Link>
                )}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full ring-2 ring-white/10 hover:ring-primary/50 transition-all" data-testid="button-user-menu">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || "User"} />
                        <AvatarFallback className="bg-primary/20 text-primary">
                          {user.firstName?.[0] || <User className="w-4 h-4" />}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-card border-white/10" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none text-white">{user.firstName} {user.lastName}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <Link href="/dashboard">
                      <DropdownMenuItem className="cursor-pointer md:hidden" data-testid="menu-dashboard">
                        <Coins className="mr-2 h-4 w-4" />
                        Dashboard
                      </DropdownMenuItem>
                    </Link>
                    {user.isAdmin && (
                      <Link href="/admin">
                        <DropdownMenuItem className="cursor-pointer md:hidden" data-testid="menu-admin">
                          <Shield className="mr-2 h-4 w-4" />
                          Admin
                        </DropdownMenuItem>
                      </Link>
                    )}
                    <DropdownMenuSeparator className="bg-white/10 md:hidden" />
                    <DropdownMenuItem className="text-red-400 focus:text-red-300 focus:bg-red-950/20 cursor-pointer" onClick={() => logout()} data-testid="button-logout">
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button asChild variant="default" className="bg-white text-black hover:bg-gray-200">
                <a href="/api/login">Login</a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
