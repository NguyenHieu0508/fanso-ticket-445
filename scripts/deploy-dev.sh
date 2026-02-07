#!/bin/bash
set -e

# =============================================================================
# Deploy to Dev Environment
# =============================================================================
# Usage: ./scripts/deploy-dev.sh [api|admin|user|all]
# Default: api
# =============================================================================

# Configuration
EC2_HOST="ec2-3-148-175-77.us-east-2.compute.amazonaws.com"
EC2_USER="ubuntu"
SSH_KEY_PATH="/Users/andrewsauer/Documents/SAUERAPPLE/DAN WORK/Booster/infrastructure/terraform/dev/tf-boosterdev-system-ec2"
REMOTE_DIR="/home/ubuntu/booster"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# What to deploy (default: api)
DEPLOY_TARGET="${1:-api}"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deploying to Dev Environment${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Validate SSH key exists
if [ ! -f "$SSH_KEY_PATH" ]; then
    echo -e "${RED}Error: SSH key not found at $SSH_KEY_PATH${NC}"
    echo "Make sure you've run terraform and the key exists."
    exit 1
fi

# SSH command helper
ssh_cmd() {
    ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "$@"
}

# Rsync helper
rsync_to_server() {
    rsync -avz --progress \
        -e "ssh -i \"$SSH_KEY_PATH\" -o StrictHostKeyChecking=no" \
        "$@"
}

# =============================================================================
# Deploy API
# =============================================================================
deploy_api() {
    echo -e "${YELLOW}[1/6] Building API locally...${NC}"
    cd "$PROJECT_ROOT/api"
    pnpm install
    pnpm run build

    echo -e "${YELLOW}[2/6] Ensuring remote directory exists...${NC}"
    ssh_cmd "mkdir -p $REMOTE_DIR/api"

    echo -e "${YELLOW}[3/6] Syncing API files to server...${NC}"
    rsync_to_server \
        --exclude 'node_modules' \
        --exclude '.env' \
        --exclude 'uploads' \
        --exclude '.git' \
        "$PROJECT_ROOT/api/" "$EC2_USER@$EC2_HOST:$REMOTE_DIR/api/"

    echo -e "${YELLOW}[4/6] Installing dependencies on server...${NC}"
    # Check if pnpm/pm2 are installed, install with sudo if not
    ssh_cmd "command -v pnpm >/dev/null || sudo npm install -g pnpm"
    ssh_cmd "command -v pm2 >/dev/null || sudo npm install -g pm2"
    ssh_cmd "cd $REMOTE_DIR/api && pnpm install"

    echo -e "${YELLOW}[5/6] Running database migrations...${NC}"
    # Run Stripe-related migrations (indexes and status backfill)
    ssh_cmd "cd $REMOTE_DIR/api && npx ts-node scripts/add-stripe-indexes.ts" || {
        echo -e "${RED}Warning: Index migration failed (may already exist)${NC}"
    }
    ssh_cmd "cd $REMOTE_DIR/api && npx ts-node scripts/migrate-stripe-status.ts" || {
        echo -e "${RED}Error: Status migration failed${NC}"
        exit 1
    }

    echo -e "${YELLOW}[6/6] Restarting API service...${NC}"
    ssh_cmd "cd $REMOTE_DIR/api && pm2 delete booster-api 2>/dev/null || true && pm2 start dist/main.js --name booster-api && pm2 save"

    echo -e "${YELLOW}Verifying API health...${NC}"
    sleep 5
    if ssh_cmd "curl -sf http://localhost:8080 > /dev/null 2>&1"; then
        echo -e "${GREEN}Health check passed!${NC}"
    else
        echo -e "${RED}Health check failed - check logs with: pm2 logs booster-api${NC}"
        echo -e "${YELLOW}The API may still be starting up. Check manually.${NC}"
    fi

    echo -e "${GREEN}API deployed successfully!${NC}"
    echo -e "API URL: https://api.boosterdev.net"
}

# =============================================================================
# Deploy Admin
# =============================================================================
deploy_admin() {
    echo -e "${YELLOW}[1/5] Building Admin locally...${NC}"
    cd "$PROJECT_ROOT/admin"
    pnpm install --frozen-lockfile
    pnpm run build

    echo -e "${YELLOW}[2/5] Ensuring remote directory exists...${NC}"
    ssh_cmd "mkdir -p $REMOTE_DIR/admin"

    echo -e "${YELLOW}[3/5] Syncing Admin files to server...${NC}"
    rsync_to_server \
        --exclude 'node_modules' \
        --exclude '.env' \
        --exclude '.git' \
        "$PROJECT_ROOT/admin/" "$EC2_USER@$EC2_HOST:$REMOTE_DIR/admin/"

    echo -e "${YELLOW}[4/5] Installing dependencies on server...${NC}"
    ssh_cmd "cd $REMOTE_DIR/admin && pnpm install --frozen-lockfile"

    echo -e "${YELLOW}[5/5] Restarting Admin service...${NC}"
    ssh_cmd "cd $REMOTE_DIR/admin && pm2 delete booster-admin 2>/dev/null || true && pm2 start pnpm --name booster-admin -- start && pm2 save"

    echo -e "${GREEN}Admin deployed successfully!${NC}"
    echo -e "Admin URL: https://admin.boosterdev.net"
}

# =============================================================================
# Deploy User
# =============================================================================
deploy_user() {
    echo -e "${YELLOW}[1/5] Building User app locally...${NC}"
    cd "$PROJECT_ROOT/user"
    pnpm install --frozen-lockfile
    pnpm run build

    echo -e "${YELLOW}[2/5] Ensuring remote directory exists...${NC}"
    ssh_cmd "mkdir -p $REMOTE_DIR/user"

    echo -e "${YELLOW}[3/5] Syncing User files to server...${NC}"
    rsync_to_server \
        --exclude 'node_modules' \
        --exclude '.env' \
        --exclude '.git' \
        "$PROJECT_ROOT/user/" "$EC2_USER@$EC2_HOST:$REMOTE_DIR/user/"

    echo -e "${YELLOW}[4/5] Installing dependencies on server...${NC}"
    ssh_cmd "cd $REMOTE_DIR/user && pnpm install --frozen-lockfile"

    echo -e "${YELLOW}[5/5] Restarting User service...${NC}"
    ssh_cmd "cd $REMOTE_DIR/user && pm2 delete booster-user 2>/dev/null || true && pm2 start pnpm --name booster-user -- start && pm2 save"

    echo -e "${GREEN}User app deployed successfully!${NC}"
    echo -e "User URL: https://boosterdev.net"
}

# =============================================================================
# First-time setup
# =============================================================================
setup_server() {
    echo -e "${YELLOW}Setting up server for first-time deployment...${NC}"

    ssh_cmd << 'EOF'
        # Install Node.js 18
        curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
        sudo apt-get install -y nodejs

        # Install pnpm and pm2
        sudo npm install -g pnpm pm2

        # Set up PM2 to start on boot
        pm2 startup systemd -u ubuntu --hp /home/ubuntu

        echo "Server setup complete!"
EOF

    echo -e "${GREEN}Server setup complete!${NC}"
}

# =============================================================================
# Main
# =============================================================================
case "$DEPLOY_TARGET" in
    api)
        deploy_api
        ;;
    admin)
        deploy_admin
        ;;
    user)
        deploy_user
        ;;
    all)
        deploy_api
        deploy_admin
        deploy_user
        ;;
    setup)
        setup_server
        ;;
    *)
        echo "Usage: $0 [api|admin|user|all|setup]"
        echo ""
        echo "Commands:"
        echo "  api    - Deploy API backend (default)"
        echo "  admin  - Deploy admin dashboard"
        echo "  user   - Deploy user frontend"
        echo "  all    - Deploy all applications"
        echo "  setup  - First-time server setup (installs Node, pnpm, pm2)"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Useful commands:"
echo "  View logs:     ssh -i \"$SSH_KEY_PATH\" $EC2_USER@$EC2_HOST 'pm2 logs'"
echo "  Check status:  ssh -i \"$SSH_KEY_PATH\" $EC2_USER@$EC2_HOST 'pm2 status'"
echo "  Restart:       ssh -i \"$SSH_KEY_PATH\" $EC2_USER@$EC2_HOST 'pm2 restart all'"
