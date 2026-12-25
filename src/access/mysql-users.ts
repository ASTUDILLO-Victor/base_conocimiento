import { type Database, DatabaseError, fromSqlDate, type Sql, toSqlDate } from './db.ts';
import { compactPersonData, type PersonData, type UserBackend, type UserRecord, UserStoreError } from './users.ts';

interface UserRow {
  user: string;
  name: string;
  email: string;
  role: string;
  allProjects: number;
  accountType: 'persona' | 'servicio';
  active: number;
  created: string;
  tokenSha256: string | null;
  expires: string | null;
  tokenRevoked: string | null;
  cargo: string | null;
  area: string | null;
  telefono: string | null;
  responsable: string | null;
  vinculo: string | null;
  /** `DATE_FORMAT(fin_acceso, '%Y-%m-%d')`. */
  finAcceso: string | null;
}

/** What `usuario_datos` holds of a person (SC-2026-049), as the store keeps it; a user without its row has nothing. */
function personData(row: UserRow): PersonData | undefined {
  return compactPersonData({
    ...(row.cargo ? { cargo: row.cargo } : {}),
    ...(row.area ? { area: row.area } : {}),
    ...(row.telefono ? { telefono: row.telefono } : {}),
    ...(row.responsable ? { responsable: row.responsable } : {}),
    // `interno` is the column's default: a row with nothing else says nothing.
    ...(row.vinculo && row.vinculo !== 'interno' ? { vinculo: row.vinculo as PersonData['vinculo'] } : {}),
    ...(row.finAcceso ? { fin_acceso: row.finAcceso } : {}),
  });
}

/**
 * The users in the accounts database (ADR-023): `usuario`, `usuario_proyecto` and the personal token
 * (`kb_`) of each one in `token`, as a hash. A user's token is the last personal one issued; renewing
 * revokes the previous one, and revoking the user revokes them all.
 */
export class MysqlUserBackend implements UserBackend {
  readonly where: string;
  private readonly db: Database;
  private readonly refreshMs: number;
  private readAt = Number.NEGATIVE_INFINITY;

  /**
   * `refreshMs`: how old the users read may be before a request reads them again. The database has no
   * cheap mark of change, and a revocation from the CLI must take effect within seconds, not at restart.
   * It counts from the last attempt, not the last success: while the database does not answer, a request
   * every `refreshMs` waits for it, not every request.
   */
  constructor(db: Database, refreshMs = 5000) {
    this.db = db;
    this.refreshMs = refreshMs;
    this.where = db.where;
  }

  async changed(): Promise<boolean> {
    return Date.now() - this.readAt >= this.refreshMs;
  }

  async read(): Promise<unknown[]> {
    this.readAt = Date.now();
    const users = await this.db.rows<UserRow>(
      `SELECT u.nombre_usuario AS user, u.nombre AS name, u.email, u.rol AS role, u.todos_los_proyectos AS allProjects,
              u.tipo_cuenta AS accountType, u.activo AS active, u.creado_en AS created, LOWER(HEX(t.hash)) AS tokenSha256, t.expira_en AS expires,
              t.revocado_en AS tokenRevoked, d.cargo, d.area, d.telefono, d.responsable, d.vinculo,
              DATE_FORMAT(d.fin_acceso, '%Y-%m-%d') AS finAcceso
         FROM usuario u
         LEFT JOIN (SELECT usuario_id, MAX(id) AS id FROM token WHERE tipo = 'personal' GROUP BY usuario_id) ultimo ON ultimo.usuario_id = u.id
         LEFT JOIN token t ON t.id = ultimo.id
         LEFT JOIN usuario_datos d ON d.usuario_id = u.id
        ORDER BY u.id`,
    );
    const projects = new Map<string, string[]>();
    for (const { user, project } of await this.db.rows<{ user: string; project: string }>(
      `SELECT u.nombre_usuario AS user, p.proyecto_codigo AS project
         FROM usuario_proyecto p JOIN usuario u ON u.id = p.usuario_id
        ORDER BY p.usuario_id, p.proyecto_codigo`,
    )) {
      projects.set(user, [...(projects.get(user) ?? []), project]);
    }
    // A user without a personal token, or with a broken date, does not pass the store's schema: kept aside, never authenticates.
    return users.map((row) => {
      const datos = personData(row);
      return {
        user: row.user,
        name: row.name,
        email: row.email,
        role: row.role,
        projects: row.allProjects ? ['*'] : (projects.get(row.user) ?? []),
        tokenSha256: row.tokenSha256,
        created: fromSqlDate(row.created),
        expires: row.expires === null ? null : fromSqlDate(row.expires),
        // A token revoked by hand in the database cuts the user off like a revocation.
        active: row.active === 1 && row.tokenRevoked === null,
        ...(row.accountType === 'servicio' ? { service: true } : {}),
        ...(datos ? { datos } : {}),
      };
    });
  }

  async save(record: UserRecord): Promise<void> {
    await this.saveAll([record]);
  }

  /** Stores every record in one transaction: all of them, or none (the migration from `usuarios.json`). */
  async saveAll(records: readonly UserRecord[]): Promise<void> {
    const now = toSqlDate(new Date());
    try {
      await this.db.transaction(async (sql) => {
        for (const record of records) await this.write(sql, record, now);
      });
    } catch (error) {
      if (error instanceof DatabaseError && error.code === 'ER_DUP_ENTRY' && error.message.includes('uq_usuario_email')) {
        const email = /Duplicate entry '([^']*)'/.exec(error.message)?.[1] ?? records[0]?.email;
        throw new UserStoreError(`el correo ${email} ya lo usa otro usuario`);
      }
      throw error;
    }
  }

  async close(): Promise<void> {
    await this.db.close();
  }

  private async write(sql: Sql, record: UserRecord, now: string): Promise<void> {
    const all = record.projects.includes('*') ? 1 : 0;
    const active = record.active ? 1 : 0;
    const accountType = record.service ? 'servicio' : 'persona';
    const [existing] = await sql.rows<{ id: number }>('SELECT id FROM usuario WHERE nombre_usuario = ? FOR UPDATE', [record.user]);
    let id: number;
    if (existing) {
      id = existing.id;
      await sql.run(
        `UPDATE usuario SET nombre = ?, email = ?, rol = ?, tipo_cuenta = ?, todos_los_proyectos = ?, activo = ?, creado_en = ?,
                revocado_en = IF(? = 1, NULL, COALESCE(revocado_en, ?))
          WHERE id = ?`,
        [record.name, record.email, record.role, accountType, all, active, toSqlDate(record.created), active, now, id],
      );
    } else {
      ({ insertId: id } = await sql.run(
        `INSERT INTO usuario (nombre_usuario, nombre, email, rol, tipo_cuenta, todos_los_proyectos, activo, creado_en, revocado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [record.user, record.name, record.email, record.role, accountType, all, active, toSqlDate(record.created), active ? null : now],
      ));
    }
    await sql.run('DELETE FROM usuario_proyecto WHERE usuario_id = ?', [id]);
    if (!all) {
      for (const project of new Set(record.projects)) await sql.run('INSERT INTO usuario_proyecto (usuario_id, proyecto_codigo) VALUES (?, ?)', [id, project]);
    }
    // What is known about the person (SC-2026-049): one row, or none when nothing is known; it goes with the account.
    const datos = compactPersonData(record.datos);
    if (datos) {
      await sql.run(
        `INSERT INTO usuario_datos (usuario_id, cargo, area, telefono, responsable, vinculo, fin_acceso) VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE cargo = VALUES(cargo), area = VALUES(area), telefono = VALUES(telefono), responsable = VALUES(responsable),
                                 vinculo = VALUES(vinculo), fin_acceso = VALUES(fin_acceso)`,
        [id, datos.cargo ?? null, datos.area ?? null, datos.telefono ?? null, datos.responsable ?? null, datos.vinculo ?? 'interno', datos.fin_acceso ?? null],
      );
    } else {
      await sql.run('DELETE FROM usuario_datos WHERE usuario_id = ?', [id]);
    }
    const [token] = await sql.rows<{ id: number; hash: string; expires: string }>(
      `SELECT id, LOWER(HEX(hash)) AS hash, expira_en AS expires FROM token
        WHERE usuario_id = ? AND tipo = 'personal' ORDER BY id DESC LIMIT 1`,
      [id],
    );
    if (token?.hash !== record.tokenSha256) {
      await sql.run(`UPDATE token SET revocado_en = ? WHERE usuario_id = ? AND tipo = 'personal' AND revocado_en IS NULL`, [now, id]);
      await sql.run(
        `INSERT INTO token (usuario_id, tipo, hash, emitido_en, expira_en, reemplaza_a, revocado_en)
         VALUES (?, 'personal', ?, ?, ?, ?, ?)`,
        [id, Buffer.from(record.tokenSha256, 'hex'), now, toSqlDate(record.expires), token?.id ?? null, active ? null : now],
      );
    } else if (fromSqlDate(token.expires) !== new Date(record.expires).toISOString()) {
      await sql.run('UPDATE token SET expira_en = ? WHERE id = ?', [toSqlDate(record.expires), token.id]);
    }
    if (!active) await sql.run('UPDATE token SET revocado_en = ? WHERE usuario_id = ? AND revocado_en IS NULL', [now, id]);
  }
}
