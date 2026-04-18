const mysql = require('mysql2/promise');

async function testDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'Manju@12345',
            database: 'sleepcall'
        });

        // Check corporate_plans table structure
        const [columns] = await connection.query('DESCRIBE corporate_plans');
        console.log('📋 Corporate Plans Table Columns:');
        columns.forEach(col => {
            console.log(`  - ${col.Field}: ${col.Type}`);
        });

        // Try a simple query
        const [plans] = await connection.query('SELECT * FROM corporate_plans');
        console.log(`\n✅ Successfully queried corporate_plans. Found ${plans.length} records.`);

        // Check call_logs table
        const [callLogColumns] = await connection.query('DESCRIBE call_logs');
        console.log('\n📋 Call Logs Table Columns:');
        callLogColumns.forEach(col => {
            console.log(`  - ${col.Field}: ${col.Type}`);
        });

        await connection.end();
    } catch (error) {
        console.error('❌ Database test error:', error.message);
        process.exit(1);
    }
}

testDatabase();
