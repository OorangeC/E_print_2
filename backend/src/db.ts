import { PrismaClient as MySQLClient } from './generated/mysql';

export const sqlDB = new MySQLClient({
    log: ['query', 'info', 'warn', 'error'],
});
