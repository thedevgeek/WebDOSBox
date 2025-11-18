#!/bin/bash

# WebDOSbox Deployment Script for Ubuntu/Nginx
# This script automates the deployment of WebDOSbox on an Ubuntu server with Nginx

set -e  # Exit on error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
WEB_ROOT="/var/www/webdosbox"
NGINX_AVAILABLE="/etc/nginx/sites-available/webdosbox"
NGINX_ENABLED="/etc/nginx/sites-enabled/webdosbox"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo -e "${GREEN}WebDOSbox Deployment Script${NC}"
echo "================================"
echo ""

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root or with sudo${NC}"
    exit 1
fi

# Check if Nginx is installed
if ! command -v nginx &> /dev/null; then
    echo -e "${YELLOW}Nginx not found. Installing Nginx...${NC}"
    apt update
    apt install -y nginx
    systemctl enable nginx
    systemctl start nginx
else
    echo -e "${GREEN}✓ Nginx is installed${NC}"
fi

# Create web root directory
echo -e "${YELLOW}Creating web root directory...${NC}"
mkdir -p "$WEB_ROOT"
mkdir -p "$WEB_ROOT/games"
mkdir -p "$WEB_ROOT/css"
mkdir -p "$WEB_ROOT/js"

# Copy project files
echo -e "${YELLOW}Copying project files...${NC}"
cp "$PROJECT_DIR/index.html" "$WEB_ROOT/"
cp "$PROJECT_DIR/css/style.css" "$WEB_ROOT/css/"
cp "$PROJECT_DIR/js/app.js" "$WEB_ROOT/js/"

# Copy README for reference
cp "$PROJECT_DIR/README.md" "$WEB_ROOT/"

# Set proper permissions
echo -e "${YELLOW}Setting permissions...${NC}"
chown -R www-data:www-data "$WEB_ROOT"
chmod -R 755 "$WEB_ROOT"
chmod -R 775 "$WEB_ROOT/games"

# Prompt for domain name
read -p "Enter your domain name (or press Enter to use server IP/default): " DOMAIN_NAME

if [ -z "$DOMAIN_NAME" ]; then
    DOMAIN_NAME="_"
    echo -e "${YELLOW}Using default server configuration${NC}"
else
    echo -e "${GREEN}Using domain: $DOMAIN_NAME${NC}"
fi

# Create Nginx configuration
echo -e "${YELLOW}Creating Nginx configuration...${NC}"
cat > "$NGINX_AVAILABLE" <<EOF
server {
    listen 80;
    listen [::]:80;
    
    server_name $DOMAIN_NAME;
    
    root $WEB_ROOT;
    index index.html;
    
    access_log /var/log/nginx/webdosbox-access.log;
    error_log /var/log/nginx/webdosbox-error.log;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    # Enable CORS for WASM files
    location ~* \.(wasm|wasm\.js)$ {
        add_header Access-Control-Allow-Origin "*" always;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    
    location / {
        try_files \$uri \$uri/ =404;
        gzip on;
        gzip_vary on;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    }
    
    # Cache static assets
    location ~* \.(css|js|jpg|jpeg|png|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
        access_log off;
    }
    
    # Games directory
    location /games/ {
        alias $WEB_ROOT/games/;
        autoindex off;
        
        location ~* \.zip$ {
            add_header Access-Control-Allow-Origin "*";
        }
    }
    
    # Deny access to hidden files
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }
}
EOF

# Disable default site to avoid conflicts
echo -e "${YELLOW}Disabling default Nginx site...${NC}"
if [ -L "/etc/nginx/sites-enabled/default" ]; then
    rm "/etc/nginx/sites-enabled/default"
    echo -e "${GREEN}✓ Default site disabled${NC}"
fi

# Enable the site
echo -e "${YELLOW}Enabling Nginx site...${NC}"
if [ -L "$NGINX_ENABLED" ]; then
    rm "$NGINX_ENABLED"
fi
ln -s "$NGINX_AVAILABLE" "$NGINX_ENABLED"

# Test Nginx configuration
echo -e "${YELLOW}Testing Nginx configuration...${NC}"
if nginx -t; then
    echo -e "${GREEN}✓ Nginx configuration is valid${NC}"
else
    echo -e "${RED}✗ Nginx configuration has errors${NC}"
    exit 1
fi

# Reload Nginx
echo -e "${YELLOW}Reloading Nginx...${NC}"
systemctl reload nginx

# Configure firewall if UFW is active
if command -v ufw &> /dev/null && ufw status | grep -q "Status: active"; then
    echo -e "${YELLOW}Configuring firewall...${NC}"
    ufw allow 'Nginx Full'
    echo -e "${GREEN}✓ Firewall configured${NC}"
fi

# Print success message
echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}Deployment Successful!${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo -e "WebDOSbox is now accessible at:"
if [ "$DOMAIN_NAME" = "_" ]; then
    SERVER_IP=$(hostname -I | awk '{print $1}')
    echo -e "${GREEN}http://$SERVER_IP${NC}"
else
    echo -e "${GREEN}http://$DOMAIN_NAME${NC}"
fi
echo ""
echo -e "Web root: ${YELLOW}$WEB_ROOT${NC}"
echo -e "Games directory: ${YELLOW}$WEB_ROOT/games${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Add DOS games (.zip files) to $WEB_ROOT/games/"
echo "2. Update index.html to list your games (optional)"
if [ "$DOMAIN_NAME" != "_" ]; then
    echo "3. Set up SSL with: sudo certbot --nginx -d $DOMAIN_NAME"
fi
echo ""
echo -e "${GREEN}Enjoy your WebDOSbox installation!${NC}"
