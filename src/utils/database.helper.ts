import oracledb from 'oracledb';
import { logger } from './logger.js';

/**
 * DatabaseHelper - Independent Oracle Database Connection
 * 
 * Executes SQL queries without VS Code extensions.
 * Works in any environment: local, CI/CD, Docker, etc.
 * 
 * Environment Variables Required (from .env.test):
 * - DB_HOST: Database host (e.g., stoutt11.rctanalytics.com)
 * - DB_PORT: Database port (default: 1521)
 * - DB_SERVICE_NAME: Database service name (e.g., stoutt11)
 * - DB_USERNAME: Database username (e.g., dbauser)
 * - DB_PASSWORD: Database password
 * - DB_SCHEMA: Schema name (e.g., FCST)
 * - ORACLE_CLIENT_PATH: Path to Oracle Instant Client (optional, for Thick mode)
 * 
 * Database Version Support:
 * - Uses Thick mode for older Oracle databases (11g, 12c)
 * - Requires Oracle Instant Client installed on system
 */
export class DatabaseHelper {
  private connection: oracledb.Connection | null = null;
  private static thickModeInitialized = false;

  /**
   * Initialize Oracle Client in Thick mode (for older database versions)
   * Only needs to be called once per process
   */
  private static initThickMode(): void {
    if (DatabaseHelper.thickModeInitialized) {
      return;
    }

    try {
      const oracleClientPath = process.env.ORACLE_CLIENT_PATH;
      
      if (oracleClientPath) {
        logger.info(`[DatabaseHelper] Initializing Oracle Thick mode with client: ${oracleClientPath}`);
        oracledb.initOracleClient({ libDir: oracleClientPath });
      } else {
        logger.info('[DatabaseHelper] Initializing Oracle Thick mode (default path)');
        oracledb.initOracleClient();
      }
      
      DatabaseHelper.thickModeInitialized = true;
      logger.info('[DatabaseHelper] ✓ Oracle Thick mode initialized successfully');
    } catch (error: any) {
      if (error.message && error.message.includes('thin mode')) {
        throw error;
      }
      logger.warn(`[DatabaseHelper] Thick mode initialization skipped: ${error.message}`);
    }
  }

  /**
   * Establish database connection
   */
  async connect(): Promise<void> {
    // Initialize Thick mode for older Oracle database versions
    DatabaseHelper.initThickMode();

    const config: oracledb.ConnectionAttributes = {
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      connectString: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_SERVICE_NAME}`
    };

    logger.info('[DatabaseHelper] Connecting to Oracle database...');
    logger.debug(`[DatabaseHelper] User: ${config.user}`);
    
    this.connection = await oracledb.getConnection(config);
    logger.info('[DatabaseHelper] ✓ Connected successfully');
  }

  /**
   * Execute SELECT query
   * @param query - SQL SELECT statement
   * @returns Query results as array of objects
   */
  async executeQuery<T = any>(query: string): Promise<T[]> {
    if (!this.connection) {
      throw new Error('Database not connected. Call connect() first.');
    }

    logger.debug(`[DatabaseHelper] Executing query: ${query.substring(0, 80)}...`);
    
    const result = await this.connection.execute(query, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT // Return as objects instead of arrays
    });

    logger.info(`[DatabaseHelper] ✓ Query returned ${result.rows?.length || 0} rows`);
    return (result.rows as T[]) || [];
  }

  /**
   * Execute DELETE/INSERT/UPDATE query
   * @param query - SQL DML statement
   * @returns Number of rows affected
   */
  async executeDML(query: string): Promise<number> {
    if (!this.connection) {
      throw new Error('Database not connected. Call connect() first.');
    }

    logger.debug(`[DatabaseHelper] Executing DML: ${query.substring(0, 80)}...`);
    
    const result = await this.connection.execute(query, [], { autoCommit: true });
    
    logger.info(`[DatabaseHelper] ✓ DML affected ${result.rowsAffected || 0} rows`);
    return result.rowsAffected || 0;
  }

  /**
   * Close database connection
   */
  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.close();
      logger.info('[DatabaseHelper] ✓ Database connection closed');
      this.connection = null;
    }
  }
}
