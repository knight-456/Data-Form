import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { IInvitation, IUser, TUserRole } from "../../schema.js";
import type { PgDatabase } from "../../pg/connection.js";
import type { ActivityRepository } from "../activity/activity.repository.js";
import { memberships, organizations, users } from "../auth/auth.table.js";
import { invitations } from "./team.table.js";

function mapInvitation(row: typeof invitations.$inferSelect): IInvitation {
  return {
    id: row.id,
    organizationId: row.organizationId,
    email: row.email,
    role: row.role as TUserRole,
    invitedBy: row.invitedBy,
    expiresAt: row.expiresAt.toISOString(),
    acceptedAt: row.acceptedAt ? row.acceptedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export class TeamRepository {
  constructor(
    private readonly db: PgDatabase,
    private readonly activity: ActivityRepository
  ) {}

  async listMembers(organizationId: string): Promise<IUser[]> {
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
      emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
      createdAt: user.createdAt.toISOString(),
    }));
  }

  async listInvitations(organizationId: string): Promise<IInvitation[]> {
    const rows = await this.db
      .select()
      .from(invitations)
      .where(eq(invitations.organizationId, organizationId))
      .orderBy(desc(invitations.createdAt));
    return rows.map(mapInvitation);
  }

  async createInvitation(input: {
    organizationId: string;
    email: string;
    role: TUserRole;
    tokenHash: string;
    invitedBy: string;
    expiresAt: Date;
  }): Promise<IInvitation> {
    const [row] = await this.db
      .insert(invitations)
      .values({
        id: `inv-${crypto.randomUUID().slice(0, 8)}`,
        organizationId: input.organizationId,
        email: input.email.trim().toLowerCase(),
        role: input.role,
        tokenHash: input.tokenHash,
        invitedBy: input.invitedBy,
        expiresAt: input.expiresAt,
      })
      .returning();
    await this.activity.log(input.organizationId, "INVITED_MEMBER", "TEAM", row.email, input.invitedBy);
    return mapInvitation(row);
  }

  async findValidInvitation(tokenHash: string) {
    const [row] = await this.db
      .select({ inv: invitations, org: organizations })
      .from(invitations)
      .innerJoin(organizations, eq(organizations.id, invitations.organizationId))
      .where(and(eq(invitations.tokenHash, tokenHash), isNull(invitations.acceptedAt)))
      .limit(1);
    if (!row || row.inv.expiresAt.getTime() <= Date.now()) return null;
    return {
      invitation: mapInvitation(row.inv),
      organizationSlug: row.org.slug,
    };
  }

  async acceptInvitation(input: {
    invitationId: string;
    organizationId: string;
    email: string;
    role: TUserRole;
    name: string;
    passwordHash: string;
  }): Promise<string> {
    const email = input.email.trim().toLowerCase();
    return this.db.transaction(async (tx) => {
      const [existingUser] = await tx
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      let userId: string;
      if (existingUser) {
        userId = existingUser.id;
      } else {
        userId = `usr-${crypto.randomUUID().slice(0, 8)}`;
        await tx.insert(users).values({
          id: userId,
          email,
          name: input.name.trim(),
          passwordHash: input.passwordHash,
          emailVerifiedAt: new Date(),
        });
      }

      await tx
        .insert(memberships)
        .values({
          id: `mem-${crypto.randomUUID().slice(0, 8)}`,
          userId,
          organizationId: input.organizationId,
          role: input.role,
        })
        .onConflictDoNothing();

      await tx
        .update(invitations)
        .set({ acceptedAt: new Date() })
        .where(eq(invitations.id, input.invitationId));

      return userId;
    });
  }

  async revokeInvitation(organizationId: string, id: string): Promise<boolean> {
    const [row] = await this.db
      .delete(invitations)
      .where(and(eq(invitations.id, id), eq(invitations.organizationId, organizationId)))
      .returning();
    return Boolean(row);
  }

  async updateMemberRole(
    organizationId: string,
    userId: string,
    role: TUserRole,
    actorName: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (role !== "ADMIN") {
      const admins = await this.db
        .select()
        .from(memberships)
        .where(and(eq(memberships.organizationId, organizationId), eq(memberships.role, "ADMIN")));
      const targetIsAdmin = admins.some((a) => a.userId === userId);
      if (targetIsAdmin && admins.length <= 1) {
        return { ok: false, error: "Cannot demote the last admin in the organization" };
      }
    }

    const [row] = await this.db
      .update(memberships)
      .set({ role })
      .where(
        and(eq(memberships.organizationId, organizationId), eq(memberships.userId, userId))
      )
      .returning();
    if (!row) return { ok: false, error: "Member not found" };
    await this.activity.log(organizationId, "UPDATED_MEMBER_ROLE", "TEAM", `${userId} -> ${role}`, actorName);
    return { ok: true };
  }

  async removeMember(
    organizationId: string,
    userId: string,
    actorName: string
  ): Promise<{ ok: boolean; error?: string }> {
    const admins = await this.db
      .select()
      .from(memberships)
      .where(and(eq(memberships.organizationId, organizationId), eq(memberships.role, "ADMIN")));

    const targetIsAdmin = admins.some((a) => a.userId === userId);
    if (targetIsAdmin && admins.length <= 1) {
      return { ok: false, error: "Cannot remove the last admin from the organization" };
    }

    const [row] = await this.db
      .delete(memberships)
      .where(
        and(eq(memberships.organizationId, organizationId), eq(memberships.userId, userId))
      )
      .returning();
    if (!row) return { ok: false, error: "Member not found" };
    await this.activity.log(organizationId, "REMOVED_MEMBER", "TEAM", userId, actorName);
    return { ok: true };
  }
}
