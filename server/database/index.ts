import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'
import 'dotenv/config';

// export const sql = neon(process.env.DATABASE_URL!);
                
export function useDb(){
    const databaseUrl = process.env.DATABASE_URL

    if(!databaseUrl){
          throw new Error('DATABASE_URL belum diatur di environment variables (.env)')
    }

    const sql = neon(databaseUrl);
    
    return drizzle({client: sql, schema});
}

export type Database = ReturnType<typeof useDb>