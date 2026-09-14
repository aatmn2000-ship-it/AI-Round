import type { ActorContext, Role } from "../../shared-types/src/index.ts";
import { permissionsForRoles } from "./rbac.ts";

export class AuthenticationError extends Error {
  readonly code = "AUTHENTICATION_REQUIRED";
  constructor(message = "Valid bearer token required") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export type VerifiedToken = {
  sub: string;
  tenantId: string;
  roles: Role[];
  sessionId?: string;
};

export type TokenVerifier = {
  verify(authorizationHeader: string | undefined): VerifiedToken;
};

export function createDevTokenVerifier(): TokenVerifier {
  return {
    verify(authorizationHeader) {
      if (!authorizationHeader?.startsWith("Bearer ")) throw new AuthenticationError();
      const raw = authorizationHeader.slice("Bearer ".length).trim();
      if (!raw) throw new AuthenticationError();
      const parts = raw.split(".");
      if (parts.length < 3) throw new AuthenticationError("Malformed development token");
      const [tenantId, actorId, roleRaw] = parts;
      if (!tenantId || !actorId || !roleRaw) throw new AuthenticationError("Malformed development token");
      return { sub: actorId, tenantId, roles: [roleRaw as Role] };
    },
  };
}

export function actorFromToken(token: VerifiedToken, correlationId: string, sourceIp?: string): ActorContext {
  return {
    tenantId: token.tenantId,
    actorId: token.sub,
    roles: token.roles,
    permissions: permissionsForRoles(token.roles),
    sessionId: token.sessionId,
    correlationId,
    sourceIp,
  };
}
