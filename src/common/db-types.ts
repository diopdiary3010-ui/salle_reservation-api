/**
 * Types de colonnes adaptes au driver de base de donnees.
 *
 * En production (PostgreSQL) on utilise les types natifs riches :
 *   - 'timestamptz' : horodatage avec fuseau horaire
 *   - 'enum'        : type enumere natif Postgres
 *
 * Pour les tests portables (SQLite / sql.js), qui ne connaissent pas ces
 * types, on bascule sur des equivalents simples ('datetime', 'varchar').
 * La validation des valeurs enum reste assuree au niveau applicatif (DTO).
 *
 * Pilote par la variable d'environnement DB_TYPE.
 */
const isSqlite = process.env.DB_TYPE === 'sqljs' || process.env.DB_TYPE === 'sqlite';

export const TIMESTAMP_TYPE = isSqlite ? 'datetime' : 'timestamptz';
export const ENUM_TYPE = isSqlite ? 'varchar' : 'enum';

/**
 * Construit les options de colonne pour un champ enumere, en s'adaptant
 * au driver : 'enum' natif sous Postgres, 'varchar' sous SQLite.
 */
export function enumColumn(enumObj: object, defaultValue: string) {
  if (isSqlite) {
    return { type: 'varchar' as const, default: defaultValue };
  }
  return { type: 'enum' as const, enum: enumObj, default: defaultValue };
}
