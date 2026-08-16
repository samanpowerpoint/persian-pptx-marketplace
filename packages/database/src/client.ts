import { AsyncLocalStorage } from "node:async_hooks";

import { PrismaClient, Prisma } from "@prisma/client";

/**
 * §4.6 — Soft delete enforcement.
 *
 * Models where a hard DELETE would destroy business-relevant history.
 * Kept as an explicit list (not inferred from schema) so adding a new
 * soft-deletable model is a deliberate, reviewed one-line change here,
 * not an accident of naming a column `deletedAt`.
 */
const SOFT_DELETE_MODELS = new Set([
  "User",
  "Product",
  "Category",
  "Review",
  "BlogPost",
  "Comment",
  "DiscountCode",
]);

/**
 * §4.6 — Audit log enforcement.
 *
 * Every create/update/soft-delete on a tracked entity is recorded
 * automatically via this middleware — a developer cannot forget to call
 * an "audit this" helper, because there isn't one to remember; it's
 * intercepted centrally instead.
 */
const AUDIT_TRACKED_MODELS = new Set([
  "Product",
  "ProductFile",
  "Order",
  "Payment",
  "DiscountCode",
  "Category",
]);

export interface AuditContext {
  /** The acting user's id, or null for system-initiated changes. */
  actorId: string | null;
}

/**
 * AsyncLocalStorage-backed context so request-scoped actor info reaches
 * the middleware without threading it through every service call.
 * Set once per request by an interceptor in the API layer (Phase 1).
 */
export const auditContext = new AsyncLocalStorage<AuditContext>();

// ============================================================================
// Audit JSON serialization
//
// A Prisma model record is NOT guaranteed to contain only JSON-safe values —
// this schema alone has BigInt (`ProductFile.fileSizeBytes`) and DateTime
// (every `createdAt`/`updatedAt`) fields, neither of which `JSON.stringify`
// (or a bare type-cast) handles correctly: BigInt throws, Date silently
// serializes in whatever shape the caller didn't ask for. `serializeForAudit`
// below is a small, explicit, recursive converter — not a cast — so every
// value actually written to the audit log is genuinely JSON-safe, not just
// asserted to be.
// ============================================================================

type JsonSafeValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonSafeValue }
  | JsonSafeValue[];

/**
 * The object-shaped subset of `JsonSafeValue` — used specifically as the
 * TOP-LEVEL return type for serializing a Prisma record. A record is
 * always an object, never a bare primitive or `null` (the `null`/`undefined`
 * "no record" case is handled separately, before serialization is ever
 * invoked, via `Prisma.DbNull`) — so giving the top-level serializer this
 * narrower return type, rather than the full `JsonSafeValue` union, means
 * TypeScript itself guarantees the result can never be plain `null`. This
 * is what `toAuditJson` actually needs to satisfy Prisma's
 * `NullableJsonNullValueInput | InputJsonValue` input type, which permits
 * `null` inside a JSON object's fields but never as the field's own
 * top-level value.
 */
type JsonSafeObject = { [key: string]: JsonSafeValue };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  // Excludes class instances (e.g. a `Buffer`, a `Map`) — only plain
  // `{}`-style objects (including Prisma's own record shapes) pass.
  return proto === Object.prototype || proto === null;
}

/**
 * Recursively converts an arbitrary NESTED value coming out of a Prisma
 * record into something safe to hand to `JSON.stringify`/store in a jsonb
 * column. Used for individual field values (which legitimately may be
 * `null`, e.g. `user.email`) — never called directly on the top-level
 * record itself; see `serializeRecordForAudit` below for that.
 *
 * - `null`/`undefined` → `null` (a nested "no value" is valid JSON null;
 *   this is distinct from the top-level DbNull-vs-JsonNull decision made
 *   in `toAuditJson` below, which concerns the column itself, not a field
 *   inside it).
 * - `bigint` → its decimal string form. JSON has no BigInt type and
 *   `JSON.stringify` throws on one directly; converting to `Number` would
 *   silently lose precision above `Number.MAX_SAFE_INTEGER` (a real risk
 *   for `fileSizeBytes` on large files) — stringifying preserves the
 *   exact value instead of silently corrupting it.
 * - `Date` → ISO 8601 string, the standard unambiguous JSON date form.
 * - `number` → passed through, but `NaN`/`Infinity` are rejected loudly
 *   (neither is valid JSON; silently writing `null` for them would hide
 *   a real data problem from whoever reads the audit trail later).
 * - arrays/plain objects → recursed into, element/property by element.
 * - anything else (a class instance, function, symbol — none of which a
 *   Prisma record should ever contain) → thrown, not silently dropped or
 *   coerced, per the "never silently lose audit information" requirement.
 */
function serializeForAudit(value: unknown): JsonSafeValue {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "string" || typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error(`serializeForAudit: refusing to store non-finite number (${value})`);
    }
    return value;
  }
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map((item) => serializeForAudit(item));
  }
  if (isPlainObject(value)) {
    return serializeRecordForAudit(value);
  }

  throw new Error(
    `serializeForAudit: cannot serialize a value of type ${Object.prototype.toString.call(value)} — ` +
      `this schema doesn't currently produce one here, so this is either a new field type ` +
      `(e.g. Decimal) that needs an explicit case added above, or a real bug.`,
  );
}

/**
 * Serializes a known plain object (a Prisma record, or a nested JSON
 * object field within one) into a `JsonSafeObject` — property by
 * property, via `serializeForAudit` — so its return type is always an
 * object, never a bare `null`, regardless of what any individual
 * property's value turns out to be.
 */
function serializeRecordForAudit(record: Record<string, unknown>): JsonSafeObject {
  const result: JsonSafeObject = {};
  for (const [key, value] of Object.entries(record)) {
    result[key] = serializeForAudit(value);
  }
  return result;
}

/**
 * `Prisma.InputJsonValue` is deliberately never referenced anywhere in this
 * file: it has a documented history of not being reliably exported
 * depending on the generated client's freshness/module-resolution state.
 * `JsonSafeObject` is structurally equivalent to Prisma's expected object
 * shape (its property values may recursively contain `null`, matching how
 * `InputJsonValue` itself permits `null` in nested positions) — TypeScript
 * checks structural compatibility, not name identity, so this satisfies
 * Prisma's generated `AuditLogCreateInput` shape without depending on that
 * specific export.
 *
 * The top-level `null`/`undefined` case returns `Prisma.DbNull` — the
 * exported sentinel for "store SQL NULL" — rather than `Prisma.JsonNull`
 * (which would store the JSON literal `null`), because "no prior record"
 * or "no resulting record" is genuinely the absence of a value, not a
 * record whose JSON content happens to be `null`. Because the non-null
 * branch returns `JsonSafeObject` (not the broader `JsonSafeValue`), this
 * function's return type can never include a bare `null` — the type
 * system rules it out, not just the runtime check.
 */
function toAuditJson(value: Record<string, unknown> | null | undefined): JsonSafeObject | typeof Prisma.DbNull {
  if (value === null || value === undefined) {
    return Prisma.DbNull;
  }
  return serializeRecordForAudit(value);
}

function createPrismaClient(): PrismaClient {
  const prisma = new PrismaClient({
    log:
      process.env["NODE_ENV"] === "development"
        ? ["query", "warn", "error"]
        : ["warn", "error"],
  });

  type AuditableRecord = Record<string, unknown>;
  type DelegateWithFindUnique = {
    findUnique: (args: { where: unknown }) => Promise<AuditableRecord | null>;
  };

  function getDelegate(client: PrismaClient, modelName: string): DelegateWithFindUnique | undefined {
    const property = modelName.charAt(0).toLowerCase() + modelName.slice(1);
    return (client as unknown as Record<string, DelegateWithFindUnique>)[property];
  }

  // ==========================================================================
  // Middleware registration order matters and is deliberate.
  //
  // Prisma's `$use` middlewares form a stack: the FIRST-registered
  // middleware is OUTERMOST — its code before `next()` runs first, and it
  // is the one that ultimately receives (and can inspect) the ORIGINAL,
  // caller-supplied `params` before any other middleware has touched them.
  // Each middleware forwards the SAME `params` object (by reference, not a
  // copy) to `next()`, so a later middleware mutating `params.action` is
  // visible to anyone still holding that reference afterward.
  //
  // The audit middleware is registered FIRST (outermost) specifically so
  // it captures the caller's true intent (`delete` vs `update`) into a
  // local variable BEFORE calling `next()` — which is what hands control
  // to the soft-delete middleware, registered SECOND, that then rewrites
  // `delete` → `update` on that same `params` object before it reaches the
  // query engine. Reading `params.action` again AFTER `next()` resolves
  // would see the rewritten value (same object reference) — which is
  // exactly the bug being fixed here — so the audit middleware never does
  // that; it relies solely on the `originalAction` it captured up front.
  //
  // No global mutable state is introduced: `originalAction` is a plain
  // local variable, scoped to a single middleware invocation's closure.
  // ==========================================================================

  // --- Audit log: record create/update/soft-delete on tracked models -------
  //
  // `params`/`next` are explicitly annotated with `Prisma.MiddlewareParams`
  // rather than left to contextual inference. `$use` has been deprecated
  // since Prisma 4.16 (removed only in 6.14 — still present and functional
  // at the pinned 5.22.0), and Prisma has progressively loosened `$use`'s
  // own declared parameter type as part of that deprecation, which is what
  // breaks contextual inference for an inline, untyped callback and
  // produces TS7006. Explicit annotations sidestep that entirely and are
  // Prisma's own documented pattern for standalone middleware functions.
  prisma.$use(
    async (
      params: Prisma.MiddlewareParams,
      next: (params: Prisma.MiddlewareParams) => Promise<unknown>,
    ) => {
      if (!AUDIT_TRACKED_MODELS.has(params.model ?? "")) {
        return next(params);
      }

      const trackedActions = ["create", "update", "delete", "deleteMany"];
      if (!trackedActions.includes(params.action)) {
        return next(params);
      }

      // Captured BEFORE `next()` — this is the caller's real intent, not
      // whatever the soft-delete middleware rewrites it to further down
      // the chain. This is what fixes the ordering bug: nothing downstream
      // can change what this middleware believes happened.
      const originalAction = params.action;
      const isSoftDeleteModel = SOFT_DELETE_MODELS.has(params.model ?? "");
      const modelName = params.model ?? "unknown";

      const isBulk = originalAction === "deleteMany";
      const isSingleMutation = originalAction === "update" || originalAction === "delete";

      const before: AuditableRecord | null = isSingleMutation
        ? ((await getDelegate(prisma, modelName)?.findUnique({ where: params.args?.["where"] })) ?? null)
        : null;

      // `deleteMany`/`updateMany`-style bulk operations affect an unknown
      // number of rows matched by a `where` clause, not one identifiable
      // record — there is no single `id` to fetch a "before" snapshot for
      // without a separate (potentially large) `findMany` first, which
      // this middleware deliberately doesn't do. Instead, a single audit
      // row records the bulk operation itself: which model, and the
      // criteria used to select the affected rows.
      const bulkCriteria: AuditableRecord | null = isBulk
        ? { where: (params.args?.["where"] as unknown) ?? {} }
        : null;

      const result = (await next(params)) as AuditableRecord | number | null | undefined;

      // For bulk operations, Prisma's engine returns a `{ count }`-style
      // batch payload (a number of affected rows in this middleware's
      // untyped view), not a record — so `after` for a bulk op records
      // that count rather than attempting (and failing) to treat it as a
      // single-row snapshot.
      const resultRecord =
        typeof result === "object" && result !== null ? (result as AuditableRecord) : null;

      let auditAction: string;
      if (originalAction === "delete") {
        auditAction = isSoftDeleteModel ? "soft_delete" : "delete";
      } else if (originalAction === "deleteMany") {
        auditAction = isSoftDeleteModel ? "soft_delete_many" : "delete_many";
      } else {
        auditAction = originalAction; // "create" | "update"
      }

      const ctx = auditContext.getStore();
      await prisma.auditLog.create({
        data: {
          entityType: modelName,
          entityId: isBulk
            ? "bulk"
            : ((resultRecord?.["id"] as string | undefined) ??
              (before?.["id"] as string | undefined) ??
              "unknown"),
          action: auditAction,
          actorId: ctx?.actorId ?? null,
          before: isBulk ? toAuditJson(bulkCriteria) : toAuditJson(before),
          after: isBulk
            ? toAuditJson(typeof result === "number" ? { count: result } : resultRecord)
            : toAuditJson(resultRecord),
        },
      });

      return result;
    },
  );

  // --- Soft delete: rewrite delete -> update(deletedAt), filter reads ------
  prisma.$use(
    async (
      params: Prisma.MiddlewareParams,
      next: (params: Prisma.MiddlewareParams) => Promise<unknown>,
    ) => {
      if (!SOFT_DELETE_MODELS.has(params.model ?? "")) {
        return next(params);
      }

      if (params.action === "delete") {
        params.action = "update";
        params.args["data"] = { deletedAt: new Date() };
      }
      if (params.action === "deleteMany") {
        params.action = "updateMany";
        params.args["data"] = { deletedAt: new Date() };
      }

      // Reads default to excluding soft-deleted rows unless the caller
      // explicitly opts in via `{ withDeleted: true }` in the query args
      // (stripped before hitting Prisma) — used by admin "trash" views.
      const readActions = ["findUnique", "findFirst", "findMany", "count"];
      if (readActions.includes(params.action)) {
        const withDeleted = params.args?.["withDeleted"] === true;
        if (params.args?.["withDeleted"] !== undefined) {
          delete params.args["withDeleted"];
        }
        if (!withDeleted) {
          params.args ??= {};
          params.args["where"] = { ...params.args["where"], deletedAt: null };
        }
      }

      return next(params);
    },
  );

  return prisma;
}

/**
 * Singleton across hot-reloads in dev (Next.js/ts-node-dev would otherwise
 * open a new connection pool on every file change).
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env["NODE_ENV"] !== "production") {
  globalForPrisma.prisma = prisma;
}
