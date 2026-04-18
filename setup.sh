#!/bin/bash

# SleepCall Quick Start Setup Script

echo "🚀 SleepCall Application Setup"
echo "=============================="

# Setup Backend
echo ""
echo "📦 Setting up Backend..."
cd backend

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
else
    echo "Backend dependencies already installed"
fi

# Create .env if not exists
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env 2>/dev/null || echo ".env file needs to be created manually"
    echo "⚠️  Please configure .env file with your database and API credentials"
else
    echo "✓ .env file already exists"
fi

echo "✓ Backend setup complete"

# Setup Frontend
echo ""
echo "📦 Setting up Frontend..."
cd ../frontend

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
else
    echo "Frontend dependencies already installed"
fi

echo "✓ Frontend setup complete"

# Database setup
echo ""
echo "🗄️  Database Setup"
echo "===================="
echo "Please follow these steps:"
echo "1. Open MySQL Workbench"
echo "2. Create a new connection or use existing"
echo "3. Run: mysql -u root -p < ../database/schema.sql"
echo "4. Or import the schema.sql file manually"

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📝 To start the application:"
echo "   Terminal 1 (Backend):  cd backend && npm start"
echo "   Terminal 2 (Frontend): cd frontend && npm start"
echo ""
echo "🌐 Access:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
