import crypto from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import type { IUser, TUserRole } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import { memberships, organizations, refreshTokens, users } from "./auth.table.js";

export interface AuthUserWithOrg {
  user: IUser;
  passwordHash: string;
  organizationId: string;
  organizationSlug: string;
  role: TUserRole;
}

export class AuthRepository {
  constructor(private readonly db: PgDatabase) {}

  async findUserByEmail(email: string): Promise<AuthUserWithOrg | null> {
    const normalized = email.trim().toLowerCase();
    const rows = await this.db
      .select({ user: users, membership: memberships, org: organizations })
      .from(users)
      .innerJoin(memberships, eq(memberships.userId, users.id))
      .innerJoin(organizations, eq(organizations.id, memberships.organizationId))
      .where(eq(users.email, normalized))
      .limit(1);

    if (rows.length === 0) return null;
    const { user, membership, org } = rows[0];
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: membership.role as TUserRole,
        avatarUrl: user.avatarUrl ?? undefined,
        createdAt: user.createdAt.toISOString(),
      },
      passwordHash: user.passwordHash,
      organizationId: org.id,
      organizationSlug: org.slug,
      role: membership.role as TUserRole,
    };
  }

  async findUserById(userId: string, organizationId?: string): Promise<AuthUserWithOrg | null> {
    const whereClause = organizationId
      ? and(eq(users.id, userId), eq(memberships.organizationId, organizationId))
      : eq(users.id, userId);

    const rows = await this.db
      .select({ user: users, membership: memberships, org: organizations })
      .from(users)
      .innerJoin(memberships, eq(memberships.userId, users.id))
      .innerJoin(organizations, eq(organizations.id, memberships.organizationId))
      .where(whereClause)
      .limit(1);

    if (rows.length === 0) return null;
    const { user, membership, org } = rows[0];
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: membership.role as TUserRole,
        avatarUrl: user.avatarUrl ?? undefined,
        createdAt: user.createdAt.toISOString(),
      },
      passwordHash: user.passwordHash,
      organizationId: org.id,
      organizationSlug: org.slug,
      role: membership.role as TUserRole,
    };
  }

  async createUserWithOrg(input: {
    email: string;
    passwordHash: string;
    name: string;
    organizationName?: string;
    role?: TUserRole;
  }): Promise<AuthUserWithOrg> {
    const email = input.email.trim().toLowerCase();
    const userId = `usr-${crypto.randomUUID().slice(0, 8)}`;
    const orgId = `org-${crypto.randomUUID().slice(0, 8)}`;
    const orgName = input.organizationName?.trim() || `${input.name.trim()}'s Workspace`;
    const slugBase = orgName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32);
    const slug = `${slugBase || "workspace"}-${crypto.randomUUID().slice(0, 4)}`;
    const role: TUserRole = input.role || "ADMIN";

    await this.db.transaction(async (tx) => {
      await tx.insert(organizations).values({
        id: orgId,
        name: orgName,
        slug,
        plan: "FREE",
      });
      await tx.insert(users).values({
        id: userId,
        email,
        passwordHash: input.passwordHash,
        name: input.name.trim(),
      });
      await tx.insert(memberships).values({
        id: `mem-${crypto.randomUUID().slice(0, 8)}`,
        userId,
        organizationId: orgId,
        role,
      });
    });

    const created = await this.findUserById(userId, orgId);
    if (!created) throw new Error("Failed to load newly created user");
    return created;
  }

  async storeRefreshToken(input: {
    userId: string;
    organizationId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    await this.db.insert(refreshTokens).values({
      id: `rt-${crypto.randomUUID().slice(0, 8)}`,
      userId: input.userId,
      organizationId: input.organizationId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
    });
  }

  async findValidRefreshToken(tokenHash: string) {
    const [row] = await this.db
      .select()
      .from(refreshTokens)
      .where(and(eq(refreshTokens.tokenHash, tokenHash), isNull(refreshTokens.revokedAt)))
      .limit(1);
    if (!row || row.expiresAt.getTime() <= Date.now()) return null;
    return row;
  }

  async revokeRefreshToken(tokenHash: string) {
    await this.db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.tokenHash, tokenHash));
  }

  async getOrgUsers(organizationId: string): Promise<IUser[]> {
    const rows = await this.db
      .select({ user: users, role: memberships.role })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(memberships.organizationId, organizationId));

    return rows.map(({ user, role }) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: role as TUserRole,
      avatarUrl: user.avatarUrl ?? undefined,
      createdAt: user.createdAt.toISOString(),
    }));
  }
}
