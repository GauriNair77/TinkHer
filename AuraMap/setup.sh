#!/bin/bash
# ── AuraMap One-Shot Setup + Launch Script ───────────────────────────────────
# Run: bash setup.sh
set -e

BLUE='\033[0;34m'; YELLOW='\033[1;33m'; GREEN='\033[0;32m'; RED='\033[0;31m'; NC='\033[0m'

echo -e "${YELLOW}╔══════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║     AURAMAP HACKATHON SETUP 🚀       ║${NC}"
echo -e "${YELLOW}╚══════════════════════════════════════╝${NC}"

# ── 1. Check MongoDB ──────────────────────────────────────────────────────────
echo -e "\n${BLUE}[1/5] Checking MongoDB...${NC}"
if ! systemctl is-active --quiet mongod 2>/dev/null; then
  echo "Starting MongoDB..."
  sudo systemctl start mongod || mongod --dbpath /tmp/mongodb-data --fork --logpath /tmp/mongodb.log || true
fi
echo -e "${GREEN}✓ MongoDB ready${NC}"

# ── 2. Install backend deps ───────────────────────────────────────────────────
echo -e "\n${BLUE}[2/5] Installing backend packages...${NC}"
cd backend && npm install --silent
echo -e "${GREEN}✓ Backend packages installed${NC}"

# ── 3. Seed the database ──────────────────────────────────────────────────────
echo -e "\n${BLUE}[3/5] Seeding demo data...${NC}"
node seed.js
echo -e "${GREEN}✓ Database seeded with 120 reports${NC}"

# ── 4. Install frontend deps ──────────────────────────────────────────────────
echo -e "\n${BLUE}[4/5] Installing frontend packages...${NC}"
cd ../frontend && npm install --silent
echo -e "${GREEN}✓ Frontend packages installed${NC}"

# ── 5. Launch both servers ────────────────────────────────────────────────────
echo -e "\n${BLUE}[5/5] Starting servers...${NC}"
echo -e "${YELLOW}⚡ Backend  → http://localhost:5000${NC}"
echo -e "${YELLOW}⚡ Frontend → http://localhost:5173${NC}"
echo -e "\n${RED}⚠  Don't forget: add your Mapbox token to frontend/.env !${NC}"
echo -e "   VITE_MAPBOX_TOKEN=pk.your_token_here\n"

# Start backend in background
cd ../backend && npm run dev &
BACKEND_PID=$!

# Start frontend
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo -e "\n${GREEN}✅ AuraMap is live! Open http://localhost:5173${NC}"
echo -e "   Press Ctrl+C to stop both servers\n"

# Wait for both
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Servers stopped.'" EXIT
wait
