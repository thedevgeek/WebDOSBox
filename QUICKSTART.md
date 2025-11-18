# WebDOSbox Quick Start Guide

## 🚀 Quick Deployment (Ubuntu + Nginx)

### Option 1: Automated Deployment (Recommended)

Run the deployment script with sudo:

```bash
cd /home/steve/Desktop/scratch/WebDOSbox
sudo ./deploy.sh
```

The script will:
- Install Nginx (if not already installed)
- Create the web directory structure
- Copy all project files
- Configure Nginx
- Set proper permissions
- Start the website

### Option 2: Manual Deployment

1. **Install Nginx (if needed):**
   ```bash
   sudo apt update
   sudo apt install nginx -y
   ```

2. **Copy files:**
   ```bash
   sudo mkdir -p /var/www/webdosbox
   sudo cp -r * /var/www/webdosbox/
   sudo chown -R www-data:www-data /var/www/webdosbox
   sudo chmod -R 755 /var/www/webdosbox
   ```

3. **Configure Nginx:**
   ```bash
   sudo cp nginx.conf /etc/nginx/sites-available/webdosbox
   sudo ln -s /etc/nginx/sites-available/webdosbox /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

4. **Configure firewall (if UFW is active):**
   ```bash
   sudo ufw allow 'Nginx Full'
   ```

## 🎮 Adding DOS Games

1. **Prepare your DOS game:**
   - Package it as a .zip file
   - Include all necessary files (.exe, .com, data files)
   - The main executable should be easily accessible

2. **Upload to server:**
   ```bash
   sudo cp your-game.zip /var/www/webdosbox/games/
   sudo chown www-data:www-data /var/www/webdosbox/games/your-game.zip
   ```

3. **Test the game:**
   - Open the website
   - Use the "Upload Your Own DOS Program" section
   - Select your .zip file
   - The game should load and run

## 🧪 Testing Locally

Before deploying to a server, you can test locally:

```bash
cd /home/steve/Desktop/scratch/WebDOSbox
python3 -m http.server 8080
```

Then open http://localhost:8080 in your browser.

## 🔒 Enable HTTPS (Optional but Recommended)

After basic deployment, secure your site with Let's Encrypt:

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

Follow the prompts to automatically configure HTTPS.

## 📱 Mobile Access

The site is fully mobile-responsive. Access it from any device using:
- Your server's IP address: http://YOUR_SERVER_IP
- Your domain name: http://your-domain.com (after DNS configuration)

## 🛠️ Troubleshooting

### Website not accessible
```bash
sudo systemctl status nginx
sudo nginx -t
```

### Permission issues
```bash
sudo chown -R www-data:www-data /var/www/webdosbox
sudo chmod -R 755 /var/www/webdosbox
```

### Games not loading
- Check browser console (F12)
- Verify game .zip files are in /var/www/webdosbox/games/
- Ensure proper CORS headers (already configured in nginx.conf)

## 📚 Resources

- js-dos documentation: https://js-dos.com/
- Bootstrap.386 GitHub: https://github.com/kristopolous/BOOTSTRA.386
- Nginx documentation: https://nginx.org/en/docs/

## ⚠️ Legal Notice

Only use DOS programs and games that you own or that are freely distributable (freeware, shareware, or open source).

---

Enjoy your WebDOSbox! 🎮✨
