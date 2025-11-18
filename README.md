# WebDOSbox

A web-based DOSBox emulator that runs DOS programs and games directly in your browser using js-dos. Features a retro Bootstrap.386 interface and full mobile compatibility.

## Features

- 🎮 Run DOS programs and games in your browser
- 📱 Mobile-friendly responsive design
- 🎨 Retro Bootstrap.386 styling
- 📦 Upload your own DOS programs (.zip files)
- 🖥️ Fullscreen support
- 🎵 Audio support
- ⌨️ Full keyboard and mouse support
- 💾 Local save states (browser storage)

## Technologies Used

- **js-dos** (v6.22.59) - DOSBox emulator for JavaScript
- **Bootstrap.386** (v1.0.0) - Retro-styled Bootstrap theme
- **jQuery** (v3.3.1) - JavaScript library
- **Bootstrap** (v3.3.7) - CSS framework

## Installation

### Prerequisites

- Ubuntu Linux server
- Nginx web server
- Basic command line knowledge

### Setup Instructions

1. **Clone or copy the project files to your web server:**

   ```bash
   sudo mkdir -p /var/www/webdosbox
   sudo cp -r * /var/www/webdosbox/
   sudo chown -R www-data:www-data /var/www/webdosbox
   sudo chmod -R 755 /var/www/webdosbox
   ```

2. **Create the games directory:**

   ```bash
   sudo mkdir -p /var/www/webdosbox/games
   sudo chown www-data:www-data /var/www/webdosbox/games
   ```

3. **Configure Nginx:**

   Create a new site configuration:

   ```bash
   sudo nano /etc/nginx/sites-available/webdosbox
   ```

   Add the following configuration:

   ```nginx
   server {
       listen 80;
       listen [::]:80;
       
       server_name your-domain.com;  # Replace with your domain or use _ for default
       
       root /var/www/webdosbox;
       index index.html;
       
       # Security headers
       add_header X-Frame-Options "SAMEORIGIN" always;
       add_header X-Content-Type-Options "nosniff" always;
       add_header X-XSS-Protection "1; mode=block" always;
       
       # Enable CORS for js-dos WASM files
       location ~* \.(wasm|js)$ {
           add_header Access-Control-Allow-Origin "*";
           add_header Cache-Control "public, max-age=31536000";
       }
       
       location / {
           try_files $uri $uri/ =404;
       }
       
       # Cache static assets
       location ~* \.(css|js|jpg|jpeg|png|gif|ico|svg|woff|woff2|ttf|eot)$ {
           expires 1y;
           add_header Cache-Control "public, immutable";
       }
       
       # Games directory
       location /games/ {
           alias /var/www/webdosbox/games/;
           autoindex off;
       }
       
       # Disable access to hidden files
       location ~ /\. {
           deny all;
       }
   }
   ```

4. **Enable the site:**

   ```bash
   sudo ln -s /etc/nginx/sites-available/webdosbox /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

5. **Optional - Enable HTTPS with Let's Encrypt:**

   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

## Adding DOS Games

To add DOS games to your WebDOSbox installation:

1. **Prepare your DOS game:**
   - The game should be in a .zip file
   - Include all necessary files (.exe, .com, data files, etc.)
   - Ensure the main executable is in the root of the zip file or in a well-known path

2. **Upload to the games directory:**

   ```bash
   sudo cp your-game.zip /var/www/webdosbox/games/
   sudo chown www-data:www-data /var/www/webdosbox/games/your-game.zip
   ```

3. **Update the HTML (optional):**
   
   Edit `index.html` to add your game to the games list section:

   ```html
   <div class="col-xs-12 col-sm-6 col-md-4">
       <div class="well well-sm game-item">
           <h4>Your Game Name</h4>
           <p>Game description</p>
           <button class="btn btn-primary btn-sm load-game" data-url="games/your-game.zip">
               Load Game
           </button>
       </div>
   </div>
   ```

## Usage

1. Open your browser and navigate to your server's address
2. Click on a pre-loaded game or upload your own DOS program
3. The emulator will automatically start
4. Click on the emulator screen to capture keyboard input
5. Use the control buttons to manage playback

### Keyboard Controls

- **Arrow Keys** - Movement
- **Ctrl** - Button 1 (jump/action)
- **Alt** - Button 2 (fire/action)
- **ESC** - Exit to DOS prompt
- **F11** - Toggle fullscreen

## Project Structure

```
WebDOSbox/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Custom styles
├── js/
│   └── app.js          # Main application logic
├── games/              # DOS games directory (.zip files)
├── nginx.conf          # Nginx configuration example
└── README.md           # This file
```

## Troubleshooting

### Games don't load

- Ensure the .zip file is properly formatted
- Check browser console for errors
- Verify the game files are accessible via HTTP

### Performance issues

- Try using a smaller game for testing
- Check browser compatibility (modern browsers recommended)
- Ensure sufficient system resources

### Mobile controls not working

- Some games may require specific touch control implementation
- Keyboard games may need an on-screen keyboard (future feature)

## Browser Compatibility

- Chrome/Chromium 80+
- Firefox 75+
- Safari 13.1+
- Edge 80+

WebAssembly support is required.

## Legal Notice

**Important:** Only use DOS programs and games that you own or that are freely distributable (freeware, shareware, or open source). Respect copyright laws and intellectual property rights.

## Credits

- [js-dos](https://js-dos.com/) - DOS emulator for JavaScript
- [Bootstrap.386](https://github.com/kristopolous/BOOTSTRA.386) - Retro Bootstrap theme
- [DOSBox](https://www.dosbox.com/) - Original DOS emulator

## License

This project structure and configuration files are provided as-is for educational and personal use.

## Support

For issues and questions:
- Check the js-dos documentation: https://js-dos.com/
- Review the GitHub issues for js-dos
- Ensure your Nginx configuration is correct

## Future Enhancements

- [ ] On-screen keyboard for mobile devices
- [ ] Save state management UI
- [ ] Game library database
- [ ] Multi-player support
- [ ] Touch control mapping interface
- [ ] Gamepad support
- [ ] Better pause/resume functionality
- [ ] Volume control slider

---

Enjoy your retro DOS gaming experience! 🎮
