#!/usr/bin/env node

/**
 * SleepCall Application Startup Script
 * This script sets up and starts both backend and frontend servers
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

const log = (color, message) => {
    console.log(`${color}${message}${colors.reset}`);
};

const runCommand = (command, cwd, description) => {
    return new Promise((resolve, reject) => {
        log(colors.cyan, `\n▶ ${description}...`);
        
        const child = exec(command, { cwd }, (error, stdout, stderr) => {
            if (error) {
                log(colors.red, `✗ Failed: ${description}`);
                log(colors.red, stderr || error.message);
                reject(error);
            } else {
                log(colors.green, `✓ ${description} completed`);
                resolve(stdout);
            }
        });

        // Print output in real-time
        if (child.stdout) {
            child.stdout.on('data', (data) => {
                process.stdout.write(data);
            });
        }
        if (child.stderr) {
            child.stderr.on('data', (data) => {
                process.stdout.write(data);
            });
        }
    });
};

const main = async () => {
    try {
        log(colors.blue, `
╔════════════════════════════════════════╗
║     SleepCall Application Startup      ║
║        Professional Setup Guide        ║
╚════════════════════════════════════════╝
        `);

        // Check Node.js version
        log(colors.yellow, '1️⃣  Checking prerequisites...');
        const backendPath = path.join(__dirname, '..', 'backend');
        const frontendPath = path.join(__dirname, '..', 'frontend');

        if (!fs.existsSync(backendPath)) {
            throw new Error('Backend directory not found');
        }
        if (!fs.existsSync(frontendPath)) {
            throw new Error('Frontend directory not found');
        }

        log(colors.green, '✓ Project structure verified');

        // Check if .env exists
        const backendEnv = path.join(backendPath, '.env');
        if (!fs.existsSync(backendEnv)) {
            log(colors.yellow, '⚠ Backend .env file not found. Please create it with the required variables.');
            throw new Error('.env file missing');
        }

        log(colors.green, '✓ Environment files found');

        // Seed admin user
        log(colors.yellow, '2️⃣  Seeding admin user...');
        await runCommand('npm run seed:admin', backendPath, 'Admin user setup');

        log(colors.green, `
✓ Setup Complete!

📋 Next Steps:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔧 Terminal 1 - Start Backend:
   cd backend
   npm start
   # Backend will run on: http://localhost:5000

🔧 Terminal 2 - Start Frontend:
   cd frontend
   npm start
   # Frontend will run on: http://localhost:3000

🌐 Application URLs:
   ─────────────────────────────────────
   Home           → http://localhost:3000
   About          → http://localhost:3000/about
   Contact        → http://localhost:3000/contact
   Register       → http://localhost:3000/register
   Login          → http://localhost:3000/login
   Admin Login    → http://localhost:3000/admin-login

🔐 Admin Credentials:
   ─────────────────────────────────────
   Email:    manjunathareddykummathi@gmail.com
   Password: Manju@2026

📚 Documentation:
   ─────────────────────────────────────
   Setup Guide    → PRODUCTION_SETUP.md
   API Reference  → API_REFERENCE.md
   Features       → FEATURES_ROADMAP.md

⚠️  Important:
   • Make sure MySQL is running
   • Check .env files are configured
   • Verify port 5000 and 3000 are available
   • Check database credentials

Need help? → See PRODUCTION_SETUP.md
        `);

    } catch (error) {
        log(colors.red, `\n❌ Setup failed: ${error.message}`);
        process.exit(1);
    }
};

main();
