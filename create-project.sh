#!/bin/bash

# ============================================
# New Project Setup Script
# 
# Usage: ./create-project.sh my-new-project
# 
# This copies the template into a new folder,
# renames the project, and installs dependencies.
# ============================================

# Colors for terminal output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if a project name was provided
if [ -z "$1" ]; then
  echo "Usage: ./create-project.sh <project-name>"
  echo "Example: ./create-project.sh clinical-dashboard"
  exit 1
fi

PROJECT_NAME=$1
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo -e "${BLUE}Creating new project: ${PROJECT_NAME}${NC}"

# Copy the template (everything except this script, node_modules, and dist)
mkdir -p "$PROJECT_NAME"
rsync -a \
  --exclude='node_modules' \
  --exclude='dist' \
  --exclude='create-project.sh' \
  --exclude='README.md' \
  "$SCRIPT_DIR/" "$PROJECT_NAME/"

# Update the project name in package.json
sed -i.bak "s/\"name\": \"my-project\"/\"name\": \"$PROJECT_NAME\"/" "$PROJECT_NAME/package.json"
rm -f "$PROJECT_NAME/package.json.bak"

# Update the title in index.html
sed -i.bak "s/<title>My Project<\/title>/<title>${PROJECT_NAME}<\/title>/" "$PROJECT_NAME/index.html"
rm -f "$PROJECT_NAME/index.html.bak"

echo -e "${GREEN}✓ Template copied${NC}"

# Install dependencies
cd "$PROJECT_NAME"
echo -e "${BLUE}Installing dependencies...${NC}"
npm install

echo ""
echo -e "${GREEN}✓ Project '${PROJECT_NAME}' is ready!${NC}"
echo ""
echo "Next steps:"
echo "  cd ${PROJECT_NAME}"
echo "  npm run dev          # Start the dev server"
echo ""
echo "Don't forget to:"
echo "  1. Add your Oracle Sans font files to src/assets/fonts/"
echo "  2. Uncomment the @font-face rules in src/styles/globals.css"
echo ""
