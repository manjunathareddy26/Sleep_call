const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
    try {
        console.log('🔄 Initializing database...');
        
        // First, create database connection without selecting a database
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'Manju@12345'
        });

        // Read the schema file
        const schemaPath = path.join(__dirname, '../../database/schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Split the schema by semicolons and execute each query
        const queries = schema.split(';').filter(query => query.trim().length > 0);

        for (const query of queries) {
            try {
                await connection.query(query + ';');
                console.log('✅ Query executed');
            } catch (err) {
                // Ignore table already exists errors
                if (err.code !== 'ER_TABLE_EXISTS_ERROR' && err.code !== 'ER_DB_CREATE_EXISTS') {
                    console.error('❌ Error:', err.message);
                } else {
                    console.log('⚠️  Table/Database already exists');
                }
            }
        }

        console.log('\n✅ Database initialized successfully!');
        await connection.end();
    } catch (error) {
        console.error('❌ Database initialization error:', error);
        process.exit(1);
    }
}

initializeDatabase();
