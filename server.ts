import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  createSessionToken,
  getEnvAdminPasscode,
  hashPassword,
  requireAdmin,
  verifyConstantTime,
  verifyScryptPassword,
} from './server/auth.ts';
import { generateInviteToken, mutateStore, readStore } from './server/store.ts';
import type { GuestRecord } from './server/store.ts';
import { formatGuestGreeting } from './src/shared/greetings.ts';
import type { GreetingStyle } from './src/shared/greetings.ts';

const PORT = Number(process.env.PORT) || 3000;
const TOKEN_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;
const VALID_GREETING_STYLES = new Set<GreetingStyle>([
  'mr_and_family',
  'mrs_and_family',
  'family',
  'dear',
  'respectable',
  'custom',
]);

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function parseGreetingStyle(value: unknown): GreetingStyle {
  if (typeof value === 'string' && VALID_GREETING_STYLES.has(value as GreetingStyle)) {
    return value as GreetingStyle;
  }
  return 'mr_and_family';
}

function computeStats(guests: GuestRecord[]) {
  const totalGuests = guests.length;
  const invitationsGenerated = guests.length;
  const invitationsOpened = guests.filter((g) => g.openCount > 0).length;
  const invitationsUnopened = totalGuests - invitationsOpened;
  const totalOpens = guests.reduce((acc, g) => acc + g.openCount, 0);
  const recentGuests = [...guests]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return {
    totalGuests,
    invitationsGenerated,
    invitationsOpened,
    invitationsUnopened,
    totalOpens,
    recentGuests,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Public guest lookup by unguessable invitation token (no guest list or PII exposed)
  app.get('/api/public/invite/:token', async (req, res) => {
    try {
      const token = String(req.params.token || '');
      if (!TOKEN_REGEX.test(token)) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }

      const store = await readStore();
      const guest = store.guests.find((g) => g.token === token);
      if (!guest) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }

      const greeting = formatGuestGreeting({
        name: guest.name,
        greetingStyle: guest.greetingStyle,
        familyName: guest.familyName,
        customGreeting: guest.customGreeting,
      });

      res.json({
        token: guest.token,
        name: guest.name,
        greetingStyle: guest.greetingStyle,
        familyName: guest.familyName,
        displayGreetingEn: greeting.en,
        displayGreetingUr: greeting.ur,
        isDemo: guest.isDemo,
      });
    } catch (error) {
      console.error('Error loading invitation:', error);
      res.status(500).json({ error: 'Unable to load invitation' });
    }
  });

  // Public endpoint to record an invitation open event
  app.post('/api/public/invite/:token/open', async (req, res) => {
    try {
      const token = String(req.params.token || '');
      if (!TOKEN_REGEX.test(token)) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }

      const updated = await mutateStore((store) => {
        const guest = store.guests.find((g) => g.token === token);
        if (!guest) return null;
        const now = new Date().toISOString();
        guest.openCount += 1;
        if (!guest.firstOpenedAt) {
          guest.firstOpenedAt = now;
        }
        guest.lastOpenedAt = now;
        return {
          openCount: guest.openCount,
          firstOpenedAt: guest.firstOpenedAt,
          lastOpenedAt: guest.lastOpenedAt,
        };
      });

      if (!updated) {
        res.status(404).json({ error: 'Invitation not found' });
        return;
      }

      res.json(updated);
    } catch (error) {
      console.error('Error tracking invitation open:', error);
      res.status(500).json({ error: 'Unable to track invitation open' });
    }
  });

  // Admin auth status (never exposes secrets)
  app.get('/api/admin/auth/status', async (_req, res) => {
    try {
      const envPasscode = getEnvAdminPasscode();
      const store = await readStore();
      const envConfigured = envPasscode.length > 0;
      const needsSetup = !envConfigured && !store.adminAuth.passwordHash;
      res.json({ needsSetup, envConfigured });
    } catch (error) {
      console.error('Error reading auth status:', error);
      res.status(500).json({ error: 'Unable to determine auth status' });
    }
  });

  // One-time first-run admin setup when ADMIN_PASSCODE is unset
  app.post('/api/admin/auth/setup', async (req, res) => {
    try {
      const envPasscode = getEnvAdminPasscode();
      if (envPasscode) {
        res.status(409).json({ error: 'Admin passcode is managed by environment secrets' });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 8 and 128 characters' });
        return;
      }

      const result = await mutateStore((store) => {
        if (store.adminAuth.passwordHash) {
          return { alreadyClaimed: true as const };
        }
        const { hash, salt } = hashPassword(password);
        store.adminAuth = {
          passwordHash: hash,
          salt,
          claimedAt: new Date().toISOString(),
        };
        return { alreadyClaimed: false as const };
      });

      if (result.alreadyClaimed) {
        res.status(409).json({ error: 'Admin password has already been configured' });
        return;
      }

      const token = createSessionToken();
      res.status(201).json({ token });
    } catch (error) {
      console.error('Error during admin setup:', error);
      res.status(500).json({ error: 'Failed to configure admin password' });
    }
  });

  // Admin login
  app.post('/api/admin/auth/login', async (req, res) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
      if (!password) {
        res.status(400).json({ error: 'Passcode is required' });
        return;
      }

      const envPasscode = getEnvAdminPasscode();
      if (envPasscode) {
        if (!verifyConstantTime(password, envPasscode)) {
          res.status(401).json({ error: 'Invalid admin passcode' });
          return;
        }
        res.json({ token: createSessionToken() });
        return;
      }

      const store = await readStore();
      if (!store.adminAuth.passwordHash || !store.adminAuth.salt) {
        res.status(409).json({ error: 'Admin password not yet configured' });
        return;
      }

      const valid = verifyScryptPassword(
        password,
        store.adminAuth.passwordHash,
        store.adminAuth.salt
      );
      if (!valid) {
        res.status(401).json({ error: 'Invalid admin password' });
        return;
      }

      res.json({ token: createSessionToken() });
    } catch (error) {
      console.error('Error during admin login:', error);
      res.status(500).json({ error: 'Unable to sign in' });
    }
  });

  app.get('/api/admin/auth/verify', requireAdmin, (_req, res) => {
    res.json({ ok: true });
  });

  // Protected Admin Guest CRUD
  app.get('/api/admin/guests', requireAdmin, async (req, res) => {
    try {
      const store = await readStore();
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const status = typeof req.query.status === 'string' ? req.query.status : 'all';

      const stats = computeStats(store.guests);

      let filtered = [...store.guests].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      if (status === 'opened') {
        filtered = filtered.filter((g) => g.openCount > 0);
      } else if (status === 'unopened') {
        filtered = filtered.filter((g) => g.openCount === 0);
      } else if (status === 'demo') {
        filtered = filtered.filter((g) => g.isDemo);
      }

      if (search) {
        filtered = filtered.filter(
          (g) =>
            g.name.toLowerCase().includes(search) ||
            g.familyName.toLowerCase().includes(search) ||
            g.phone.toLowerCase().includes(search) ||
            g.token.toLowerCase().includes(search)
        );
      }

      res.json({ guests: filtered, stats });
    } catch (error) {
      console.error('Error fetching guests:', error);
      res.status(500).json({ error: 'Failed to load guest list' });
    }
  });

  app.post('/api/admin/guests', requireAdmin, async (req, res) => {
    try {
      const name = sanitizeText(req.body?.name, 80);
      if (!name) {
        res.status(400).json({ error: 'Guest name is required' });
        return;
      }

      const greetingStyle = parseGreetingStyle(req.body?.greetingStyle);
      const familyName = sanitizeText(req.body?.familyName, 80);
      const customGreeting = sanitizeText(req.body?.customGreeting, 160);
      const phone = sanitizeText(req.body?.phone, 30);

      if (greetingStyle === 'custom' && !customGreeting) {
        res.status(400).json({ error: 'Custom greeting text is required for custom style' });
        return;
      }

      const guest = await mutateStore((store) => {
        let token = generateInviteToken();
        while (store.guests.some((g) => g.token === token)) {
          token = generateInviteToken();
        }
        const now = new Date().toISOString();
        const record: GuestRecord = {
          id: crypto.randomUUID(),
          token,
          name,
          greetingStyle,
          familyName,
          customGreeting,
          phone,
          isDemo: false,
          createdAt: now,
          updatedAt: now,
          firstOpenedAt: null,
          lastOpenedAt: null,
          openCount: 0,
        };
        store.guests.push(record);
        return record;
      });

      res.status(201).json({ guest });
    } catch (error) {
      console.error('Error creating guest:', error);
      res.status(500).json({ error: 'Failed to create guest' });
    }
  });

  app.patch('/api/admin/guests/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      if (!TOKEN_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid guest ID' });
        return;
      }

      const name = sanitizeText(req.body?.name, 80);
      if (!name) {
        res.status(400).json({ error: 'Guest name is required' });
        return;
      }

      const greetingStyle = parseGreetingStyle(req.body?.greetingStyle);
      const familyName = sanitizeText(req.body?.familyName, 80);
      const customGreeting = sanitizeText(req.body?.customGreeting, 160);
      const phone = sanitizeText(req.body?.phone, 30);

      if (greetingStyle === 'custom' && !customGreeting) {
        res.status(400).json({ error: 'Custom greeting text is required for custom style' });
        return;
      }

      const updated = await mutateStore((store) => {
        const guest = store.guests.find((g) => g.id === id);
        if (!guest) return null;
        guest.name = name;
        guest.greetingStyle = greetingStyle;
        guest.familyName = familyName;
        guest.customGreeting = customGreeting;
        guest.phone = phone;
        guest.updatedAt = new Date().toISOString();
        return guest;
      });

      if (!updated) {
        res.status(404).json({ error: 'Guest not found' });
        return;
      }

      res.json({ guest: updated });
    } catch (error) {
      console.error('Error updating guest:', error);
      res.status(500).json({ error: 'Failed to update guest' });
    }
  });

  app.post('/api/admin/guests/:id/regenerate', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      if (!TOKEN_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid guest ID' });
        return;
      }

      const updated = await mutateStore((store) => {
        const guest = store.guests.find((g) => g.id === id);
        if (!guest) return null;
        let nextToken = generateInviteToken();
        while (store.guests.some((g) => g.token === nextToken)) {
          nextToken = generateInviteToken();
        }
        guest.token = nextToken;
        guest.updatedAt = new Date().toISOString();
        return guest;
      });

      if (!updated) {
        res.status(404).json({ error: 'Guest not found' });
        return;
      }

      res.json({ guest: updated });
    } catch (error) {
      console.error('Error regenerating invitation token:', error);
      res.status(500).json({ error: 'Failed to regenerate invitation link' });
    }
  });

  app.delete('/api/admin/guests/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      if (!TOKEN_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid guest ID' });
        return;
      }

      const removed = await mutateStore((store) => {
        const idx = store.guests.findIndex((g) => g.id === id);
        if (idx === -1) return false;
        store.guests.splice(idx, 1);
        return true;
      });

      if (!removed) {
        res.status(404).json({ error: 'Guest not found' });
        return;
      }

      res.json({ ok: true });
    } catch (error) {
      console.error('Error deleting guest:', error);
      res.status(500).json({ error: 'Failed to delete guest' });
    }
  });

  // Explicit admin action to add clearly-labeled sample demo guests
  app.post('/api/admin/demo-seed', requireAdmin, async (_req, res) => {
    try {
      const added = await mutateStore((store) => {
        const existingDemoCount = store.guests.filter((g) => g.isDemo).length;
        if (existingDemoCount > 0) {
          return [];
        }
        const now = new Date().toISOString();
        const samples: Array<{
          name: string;
          greetingStyle: GreetingStyle;
          familyName: string;
          phone: string;
        }> = [
          {
            name: 'Ahmed Raza',
            greetingStyle: 'mr_and_family',
            familyName: 'Family',
            phone: '+923001234567',
          },
          {
            name: 'Ali',
            greetingStyle: 'dear',
            familyName: '',
            phone: '+923211234567',
          },
          {
            name: 'Tariq Mahmood',
            greetingStyle: 'respectable',
            familyName: '',
            phone: '',
          },
        ];

        const created: GuestRecord[] = samples.map((sample) => {
          let token = generateInviteToken();
          while (store.guests.some((g) => g.token === token)) {
            token = generateInviteToken();
          }
          return {
            id: crypto.randomUUID(),
            token,
            name: sample.name,
            greetingStyle: sample.greetingStyle,
            familyName: sample.familyName,
            customGreeting: '',
            phone: sample.phone,
            isDemo: true,
            createdAt: now,
            updatedAt: now,
            firstOpenedAt: null,
            lastOpenedAt: null,
            openCount: 0,
          };
        });
        store.guests.push(...created);
        return created;
      });

      res.json({ addedCount: added.length });
    } catch (error) {
      console.error('Error seeding demo guests:', error);
      res.status(500).json({ error: 'Failed to create sample guests' });
    }
  });

  app.delete('/api/admin/demo-clear', requireAdmin, async (_req, res) => {
    try {
      const removedCount = await mutateStore((store) => {
        const before = store.guests.length;
        store.guests = store.guests.filter((g) => !g.isDemo);
        return before - store.guests.length;
      });
      res.json({ removedCount });
    } catch (error) {
      console.error('Error clearing demo guests:', error);
      res.status(500).json({ error: 'Failed to clear sample guests' });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
