import { z } from 'zod';
import { insertDeckSchema, insertTransactionSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  decks: {
    list: {
      method: 'GET' as const,
      path: '/api/decks',
      responses: {
        200: z.array(z.any()), // Using any to avoid complex zod inference issues across files for now, but in real app should be typed
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/decks',
      input: insertDeckSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  user: {
    me: {
      method: 'GET' as const,
      path: '/api/user/me',
      responses: {
        200: z.object({
          user: z.any(),
          selection: z.any().optional().nullable(),
          deck: z.any().optional().nullable(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    selectDeck: {
      method: 'POST' as const,
      path: '/api/user/deck',
      input: z.object({ deckId: z.number(), leagueId: z.number().optional() }),
      responses: {
        200: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  leagues: {
    create: {
      method: 'POST' as const,
      path: '/api/leagues',
      input: z.object({ name: z.string() }),
      responses: {
        201: z.any(),
        401: errorSchemas.unauthorized,
        403: z.object({ message: z.string() }),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/leagues/:code',
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/leagues/:code/join',
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/leagues',
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
        403: z.object({ message: z.string() }),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/leagues/:id',
      responses: {
        200: z.object({ message: z.string() }),
        401: errorSchemas.unauthorized,
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
  },
  cards: {
    search: {
      method: 'GET' as const,
      path: '/api/cards/search',
      input: z.object({ q: z.string() }),
      responses: {
        200: z.any(), // Scryfall response structure
      },
    },
    buy: {
      method: 'POST' as const,
      path: '/api/cards/buy',
      input: z.object({
        cardName: z.string(),
        cardSet: z.string(),
        cardCollectorNumber: z.string(),
        price: z.number(),
        imageUrl: z.string().optional(),
      }),
      responses: {
        201: z.any(),
        400: z.object({ message: z.string() }), // Budget exceeded etc
        401: errorSchemas.unauthorized,
      },
    },
  },
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions',
      responses: {
        200: z.array(z.any()),
      },
    },
  },
  admins: {
    list: {
      method: 'GET' as const,
      path: '/api/admins/users',
      responses: {
        200: z.array(z.any()),
      },
    },
    grant: {
      method: 'POST' as const,
      path: '/api/admins/:userId/grant',
      responses: {
        200: z.any(),
        403: z.object({ message: z.string() }),
      },
    },
    revoke: {
      method: 'POST' as const,
      path: '/api/admins/:userId/revoke',
      responses: {
        200: z.any(),
        403: z.object({ message: z.string() }),
      },
    },
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings/:key',
      responses: {
        200: z.object({ value: z.string().nullable() }),
      },
    },
    set: {
      method: 'POST' as const,
      path: '/api/settings/:key',
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        403: z.object({ message: z.string() }),
      },
    },
  },
  funds: {
    grant: {
      method: 'POST' as const,
      path: '/api/funds/grant',
      input: z.object({
        userId: z.string(),
        amount: z.number().positive(),
        reason: z.string().min(1),
      }),
      responses: {
        200: z.any(),
        403: z.object({ message: z.string() }),
      },
    },
    remove: {
      method: 'POST' as const,
      path: '/api/funds/remove',
      input: z.object({
        userId: z.string(),
        amount: z.number().positive(),
        reason: z.string().min(1),
      }),
      responses: {
        200: z.any(),
        400: z.object({ message: z.string() }),
        403: z.object({ message: z.string() }),
      },
    },
    userGrants: {
      method: 'GET' as const,
      path: '/api/funds/grants',
      responses: {
        200: z.array(z.any()),
      },
    },
  },
  budget: {
    me: {
      method: 'GET' as const,
      path: '/api/budget/me',
      responses: {
        200: z.object({
          balance: z.string(),
          grants: z.array(z.any()),
        }),
      },
    },
  },
  precons: {
    list: {
      method: 'GET' as const,
      path: '/api/precons',
      responses: {
        200: z.array(z.any()),
      },
    },
    select: {
      method: 'POST' as const,
      path: '/api/precons/select',
      input: z.object({
        slug: z.string(),
      }),
      responses: {
        200: z.any(),
        400: z.object({ message: z.string() }),
      },
    },
    reset: {
      method: 'POST' as const,
      path: '/api/precons/reset',
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
