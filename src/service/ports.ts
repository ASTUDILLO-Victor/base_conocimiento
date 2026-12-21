import type { AuditLog } from '../access/audit.ts';
import type { MysqlAccounts } from '../access/mysql-accounts.ts';
import type { MysqlOAuth } from '../access/mysql-oauth.ts';
import type { UserStore } from '../access/users.ts';
import type { LocalGit } from '../vault/git.ts';
import type { VaultRepository } from '../vault/repository.ts';
import type { KnowledgeIndex } from '../vault/search-index.ts';

/**
 * Ports of the use cases: the slice of each adapter the service actually calls.
 * They are derived from the current classes with `Pick`, so the adapters keep satisfying them
 * without an `implements` clause, and a test can hand in a plain object instead of a real git.
 */

/** Vault history: commits, log, diffs and the state of the working tree. */
export type GitPort = Pick<
  LocalGit,
  | 'check'
  | 'isRepository'
  | 'head'
  | 'commitPaths'
  | 'changedPaths'
  | 'log'
  | 'show'
  | 'showBytes'
  | 'deletedPaths'
  | 'diff'
  | 'isCommit'
  | 'release'
  | 'lastTimeout'
>;

/** Vault files on disk: loading notes, reading and writing notes and attachments. */
export type VaultPort = Pick<
  VaultRepository,
  'loadAll' | 'attachmentFiles' | 'read' | 'readBytes' | 'stat' | 'writeAtomic' | 'remove' | 'removeStaleTemporaries'
>;

/** What creating a new vault needs: an empty folder to write the skeleton in, and a repository to commit it. */
export type VaultSetupPort = Pick<VaultRepository, 'root' | 'prepareEmptyRoot' | 'writeAtomic'>;
export type GitSetupPort = Pick<LocalGit, 'init' | 'commitPaths'>;

/** In-memory index of entries: lookups, filters, full-text search and the link graph. */
export type IndexPort = Pick<
  KnowledgeIndex,
  | 'rebuild'
  | 'upsert'
  | 'batch'
  | 'removePath'
  | 'get'
  | 'matches'
  | 'all'
  | 'size'
  | 'duplicates'
  | 'resolveLink'
  | 'outgoing'
  | 'incoming'
  | 'brokenLinks'
  | 'projectEntry'
  | 'list'
  | 'query'
  | 'search'
>;

/** Append-only audit trail: the service appends to it and lets the administrator read and verify it. */
export type AuditPort = Pick<AuditLog, 'record' | 'verify' | 'months' | 'read' | 'problems' | 'warnings' | 'flush' | 'anchor'>;

/**
 * Passwords, sign-in attempts and panel sessions (ADR-023): only with the accounts in the database. Its
 * absence is the server of `usuarios.json`, where nobody has a password.
 */
export type AccountPort = Pick<
  MysqlAccounts,
  | 'password'
  | 'previousPasswords'
  | 'setPassword'
  | 'rehashPassword'
  | 'recordAttempt'
  | 'failuresOf'
  | 'failuresFrom'
  | 'unlock'
  | 'purge'
  | 'ping'
  | 'createReset'
  | 'reset'
  | 'useReset'
  | 'createSession'
  | 'session'
  | 'touchSession'
  | 'recentSessions'
  | 'openSessions'
  | 'revokeSession'
  | 'revokeSessions'
  | 'secondFactor'
  | 'startSecondFactor'
  | 'confirmSecondFactor'
  | 'renewBackupCodes'
  | 'useStep'
  | 'useBackupCode'
  | 'backupCodesLeft'
  | 'removeSecondFactor'
>;

/**
 * The clients, requests and tokens of OAuth, with which Claude Code signs in (ADR-023): only with the
 * accounts in the database.
 */
export type OAuthPort = Pick<
  MysqlOAuth,
  | 'createClient'
  | 'client'
  | 'clients'
  | 'dynamicClients'
  | 'removeClient'
  | 'pruneClients'
  | 'createAuthorization'
  | 'pendingAuthorization'
  | 'grantAuthorization'
  | 'denyAuthorization'
  | 'spendCode'
  | 'issueTokens'
  | 'accessGrant'
  | 'rotateRefresh'
  | 'revokeToken'
  | 'revokeAuthorization'
  | 'revokeUserTokens'
>;

/** Users and token hashes kept outside the vault: what the user use cases read and change. */
export type UserPort = Pick<UserStore, 'refresh' | 'list' | 'expiringSoon' | 'create' | 'update' | 'renew' | 'revoke' | 'problems' | 'warnings'>;
