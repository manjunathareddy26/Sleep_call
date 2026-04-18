#!/usr/bin/env node

/**
 * Seed Admin User Script
 * This script creates/updates the admin user with the following credentials:
 * Email: manjunathareddykummathi@gmail.com
 * Password: Manju@2026
 */

const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const dotenv = require('dotenv');

dotenv.config();

const ADMIN_EMAIL = 'manjunathareddykummathi@gmail.com';
const ADMIN_PASSWORD = 'Manju@2026';
const ADMIN_NAME = 'Manju Natha Reddy';
const ADMIN_PHONE = '+91 8500000000';

async function seedAdminUser() {
    try {
        console.log('🔐 Starting Admin User Seed...');

        // Hash password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        // Check if admin already exists
        const [existingAdmin] = await pool.query(
            'SELECT id FROM callers WHERE email = ?',
            [ADMIN_EMAIL]
        );

        if (existingAdmin.length > 0) {
            // Update existing admin
            console.log('📝 Updating existing admin user...');
            await pool.query(
                'UPDATE callers SET password = ?, name = ?, phone = ?, is_admin = 1, is_active = 1 WHERE email = ?',
                [hashedPassword, ADMIN_NAME, ADMIN_PHONE, ADMIN_EMAIL]
            );
            console.log('✅ Admin user updated successfully!');
        } else {
            // Create new admin
            console.log('➕ Creating new admin user...');
            await pool.query(
                'INSERT INTO callers (email, password, name, phone, is_admin, is_active) VALUES (?, ?, ?, ?, 1, 1)',
                [ADMIN_EMAIL, hashedPassword, ADMIN_NAME, ADMIN_PHONE]
            );
            console.log('✅ Admin user created successfully!');
        }

        console.log('\n📋 Admin Credentials:');
        console.log(`   Email: ${ADMIN_EMAIL}`);
        console.log(`   Password: ${ADMIN_PASSWORD}`);
        console.log(`   Name: ${ADMIN_NAME}`);
        console.log(`   Phone: ${ADMIN_PHONE}`);
        console.log('\n✅ Setup complete! You can now login with these credentials.\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding admin user:', error);
        process.exit(1);
    }
}

seedAdminUser();
