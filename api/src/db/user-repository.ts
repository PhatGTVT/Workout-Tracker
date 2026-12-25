import { eq } from "drizzle-orm";
import { db } from "./client";
import { users } from "./schema";

export type DbUser = typeof users.$inferSelect;

interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

const UNIQUE_VIOLATION = "23505";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function hasCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

function isUniqueViolation(error: unknown): boolean {
  if (hasCode(error, UNIQUE_VIOLATION)) return true;
  return (
    typeof error === "object" &&
    error !== null &&
    "cause" in error &&
    hasCode(error.cause, UNIQUE_VIOLATION)
  );
}

export async function findUserByEmail(
  email: string
): Promise<DbUser | undefined> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizeEmail(email)))
    .limit(1);
  return user;
}

export async function findUserById(id: string): Promise<DbUser | undefined> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return user;
}

export async function createUser(
  input: CreateUserInput
): Promise<DbUser | null> {
  try {
    const [user] = await db
      .insert(users)
      .values({
        name: input.name,
        email: normalizeEmail(input.email),
        passwordHash: input.passwordHash,
      })
      .returning();
    return user;
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
}