# MagicMarket - MTG Deck Budget Simulator

## Overview

MagicMarket is a Magic: The Gathering deck building and budget management simulator. Users authenticate via Replit Auth and receive a fixed initial budget set by the administrator. They can then search and purchase cards from Scryfall's API while tracking their spending. Admins can grant additional funds to users with custom reasons. The application features a dark fantasy-themed UI with smooth animations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for UI transitions
- **Build Tool**: Vite with path aliases (@/ for client/src, @shared for shared)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript compiled with tsx (development) and esbuild (production)
- **API Structure**: RESTful endpoints under /api prefix with Zod validation
- **Session Management**: express-session with PostgreSQL store (connect-pg-simple)

### Authentication
- **Provider**: Replit OpenID Connect (OIDC) integration
- **Session Storage**: PostgreSQL-backed sessions table
- **User Model**: Users table with id, email, name, profile image, and admin flag
- **Admin Access**: Only saccambea10@gmail.com has admin privileges (enforced at route level by checking email)
- **Super Admin**: saccambea10@gmail.com is the super admin who can grant/revoke admin privileges to other users
- **Admin Management**: Super admin can manage other administrators via the Admin page
- **Protected Routes**: isAuthenticated middleware guards API endpoints

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: shared/schema.ts and shared/models/auth.ts
- **Migrations**: Drizzle Kit with push command (db:push)
- **Validation**: drizzle-zod for automatic Zod schema generation from tables

### Key Database Tables
- **users**: Authentication and profile data (required for Replit Auth)
- **sessions**: Session storage (required for Replit Auth)
- **decks**: Pre-constructed deck definitions with initial budgets (legacy)
- **leagues**: League definitions created by admins with invite codes
- **league_members**: Tracks which users have joined which leagues (unique constraint on leagueId + userId)
- **user_deck_selections**: User's chosen deck and remaining budget (legacy)
- **transactions**: Card purchase history
- **app_settings**: Key-value store for global settings like initialBudget
- **fund_grants**: Records of admin funding user accounts with amount and reason
- **user_budgets**: User's current balance, selectedPreconSlug for chosen deck

### Precon Selection System
- **Data Source**: Static precon data stored in shared/precons.ts with 20 decks from DeckCheck.co
- **Deck Info**: Each precon includes name, commander, commander image, description, power level, set info, and DeckCheck URL
- **User Flow**: Users must select a precon on first login before accessing marketplace
- **Storage**: selectedPreconSlug stored in user_budgets table
- **API Endpoints**: 
  - GET /api/precons/list - Returns all available precons
  - POST /api/precons/select - Accepts {slug} to set user's chosen precon

### Budget System
- **Initial Budget**: Admin sets a global initial budget via /api/settings/initialBudget
- **User Budgets**: Each user has a balance tracked in user_budgets table
- **Fund Grants**: Admins can grant additional funds to users via /api/funds/grant with a custom reason
- **Grant History**: Users can see their fund grant history in the Dashboard
- **Purchase Flow**: Card purchases deduct from user_budgets.balance

### League System
- **Admin Features**: Admins can create leagues from /admin page
- **Invite Links**: Each league has a unique invite code; shareable link format: /join/:code
- **Join Flow**: Users visiting /join/:code are prompted to sign in, then automatically joined to the league
- **Auth Return URL**: Login flow supports ?returnTo= parameter to redirect back to join page after authentication

### API Design Pattern
Routes are defined in shared/routes.ts with type-safe path and input/output schemas. The server implements these in server/routes.ts. This allows shared type safety between client and server.

## External Dependencies

### Database
- **PostgreSQL**: Primary data store via DATABASE_URL environment variable
- **Connection**: node-postgres (pg) Pool with Drizzle ORM wrapper

### Authentication
- **Replit OIDC**: OpenID Connect provider for user authentication
- **Required Env Vars**: ISSUER_URL, REPL_ID, SESSION_SECRET, DATABASE_URL

### External APIs
- **Scryfall API**: Card search and pricing data (EUR prices used for purchases)
- **Usage**: Client-side fetching for card search functionality

### UI Dependencies
- **Radix UI**: Headless component primitives (dialogs, dropdowns, forms, etc.)
- **Lucide React**: Icon library
- **date-fns**: Date formatting for transaction history
- **class-variance-authority**: Component variant styling