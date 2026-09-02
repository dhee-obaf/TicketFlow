#!/bin/bash

# TicketFlow Quick Start Script
# This script helps you set up the TicketFlow ticket management system

echo "🎫 TicketFlow - Quick Start Setup"
echo "=================================="
echo ""

# Check for PostgreSQL
echo "Checking for PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL first."
    echo "Visit: https://www.postgresql.org/download/"
    exit 1
fi
echo "✓ PostgreSQL found"
echo ""

# Create database
echo "Setting up database..."
DB_NAME="ticket_system"
read -p "PostgreSQL username [postgres]: " DB_USER
DB_USER=${DB_USER:-postgres}

read -p "PostgreSQL password: " -s DB_PASSWORD
echo ""

read -p "PostgreSQL host [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "PostgreSQL port [5432]: " DB_PORT
DB_PORT=${DB_PORT:-5432}

echo "Creating database '$DB_NAME'..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -p $DB_PORT -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || echo "Database may already exist"

echo "Running schema..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -p $DB_PORT -d $DB_NAME -f server/schema.sql

echo "✓ Database setup complete"
echo ""

# Setup server
echo "Setting up server..."
cd server

if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << EOF
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME
JWT_SECRET=$(openssl rand -hex 32)
PORT=5000
NODE_ENV=development
EOF
    echo "✓ .env file created"
else
    echo "✓ .env file already exists"
fi

echo "Installing server dependencies..."
npm install > /dev/null 2>&1

cd ..
echo "✓ Server setup complete"
echo ""

# Setup client
echo "Setting up client..."
cd client

if [ ! -f .env ]; then
    echo "Creating .env file..."
    echo "VITE_API_URL=http://localhost:5000/api" > .env
    echo "✓ .env file created"
else
    echo "✓ .env file already exists"
fi

echo "Installing client dependencies..."
npm install > /dev/null 2>&1

cd ..
echo "✓ Client setup complete"
echo ""

echo "=================================="
echo "✓ Setup complete!"
echo ""
echo "To start the application:"
echo ""
echo "Terminal 1 - Start the server:"
echo "  cd server && npm run dev"
echo ""
echo "Terminal 2 - Start the client:"
echo "  cd client && npm run dev"
echo ""
echo "Then open http://localhost:5173 in your browser"
echo ""
echo "Test credentials after creating an account:"
echo "  Email: your-email@example.com"
echo "  Password: your-password"
echo ""
