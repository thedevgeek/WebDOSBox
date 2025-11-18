# WebDOSbox Troubleshooting Guide

## Common Issues and Solutions

### 1. 404 Not Found Error

**Symptom:** When accessing http://YOUR_SERVER_IP, you see "404 Not Found"

**Cause:** The default Nginx site is conflicting with WebDOSbox (both use `server_name _`)

**Solution:**
```bash
# Disable the default Nginx site
sudo rm /etc/nginx/sites-enabled/default

# Test and reload Nginx
sudo nginx -t
sudo systemctl reload nginx
```

**Verification:**
```bash
# Test if site is accessible
curl -I http://localhost/

# Should return HTTP/1.1 200 OK
```

---

### 2. Nginx Won't Start

**Symptom:** `sudo systemctl status nginx` shows failed or inactive

**Diagnosis:**
```bash
# Check Nginx configuration
sudo nginx -t

# Check error logs
sudo journalctl -u nginx -n 50
```

**Common Fixes:**
```bash
# Fix configuration errors first
sudo nginx -t

# Then restart
sudo systemctl restart nginx
```

---

### 3. Permission Denied Errors

**Symptom:** 403 Forbidden error or "Permission denied" in logs

**Solution:**
```bash
# Fix ownership
sudo chown -R www-data:www-data /var/www/webdosbox

# Fix permissions
sudo chmod -R 755 /var/www/webdosbox
sudo chmod 644 /var/www/webdosbox/index.html
sudo chmod 644 /var/www/webdosbox/css/*.css
sudo chmod 644 /var/www/webdosbox/js/*.js
```

**Verification:**
```bash
ls -la /var/www/webdosbox/
# Should show: drwxr-xr-x www-data www-data
```

---

### 4. Games Won't Load

**Symptom:** "Error loading game" or CORS errors in browser console

**Check 1 - File Exists:**
```bash
ls -lh /var/www/webdosbox/games/
# Verify your .zip file is there
```

**Check 2 - Permissions:**
```bash
sudo chmod 644 /var/www/webdosbox/games/*.zip
sudo chown www-data:www-data /var/www/webdosbox/games/*.zip
```

**Check 3 - CORS Headers:**
```bash
# Verify CORS headers in config
grep -A 3 "wasm" /etc/nginx/sites-available/webdosbox

# Should see: add_header Access-Control-Allow-Origin "*" always;
```

**Check 4 - Browser Console:**
- Press F12 to open browser console
- Look for specific error messages
- Check Network tab for failed requests

---

### 5. Site Not Accessible from Other Computers

**Symptom:** Site works on server but not from other machines

**Check 1 - Firewall:**
```bash
# Check UFW status
sudo ufw status

# Allow Nginx if needed
sudo ufw allow 'Nginx Full'
```

**Check 2 - Nginx Listening:**
```bash
# Check if Nginx is listening on all interfaces
sudo netstat -tlnp | grep :80

# Should show: 0.0.0.0:80
```

**Check 3 - Network:**
```bash
# Test from another machine
curl -I http://YOUR_SERVER_IP/

# Or use ping to verify network connectivity
ping YOUR_SERVER_IP
```

---

### 6. js-dos Fails to Load

**Symptom:** Black screen or "Failed to load WASM" error

**Cause:** CDN issues or blocked external resources

**Solution 1 - Check Browser Console:**
```
F12 → Console → Look for failed network requests
```

**Solution 2 - Verify Internet Connection:**
```bash
# From server
curl -I https://unpkg.com/js-dos@6.22.59/dist/js-dos.js
```

**Solution 3 - Check Browser Compatibility:**
- Ensure browser supports WebAssembly
- Try a different modern browser (Chrome, Firefox, Edge)

---

### 7. Mobile Site Issues

**Symptom:** Site doesn't display correctly on mobile devices

**Solution:**
- Clear browser cache
- Check viewport meta tag exists in index.html
- Test with browser dev tools mobile emulation (F12 → Toggle Device Toolbar)

**Verify Responsive Breakpoints:**
```css
/* These should be in style.css */
@media (max-width: 768px) { ... }
@media (max-width: 480px) { ... }
```

---

### 8. Conflicting Server Name Warning

**Symptom:** `nginx -t` shows warning about conflicting server name "_"

**Cause:** Multiple sites configured with same server_name

**Solution:**
```bash
# List all enabled sites
ls -la /etc/nginx/sites-enabled/

# Disable conflicting sites or change server_name
sudo rm /etc/nginx/sites-enabled/default

# Or edit and use specific domain
sudo nano /etc/nginx/sites-available/webdosbox
# Change: server_name _; → server_name webdos.example.com;

sudo systemctl reload nginx
```

---

### 9. Port Already in Use

**Symptom:** Nginx fails to start with "Address already in use"

**Diagnosis:**
```bash
# Check what's using port 80
sudo netstat -tlnp | grep :80
# or
sudo lsof -i :80
```

**Solution:**
```bash
# Stop conflicting service (e.g., Apache)
sudo systemctl stop apache2

# Or change Nginx port in config
sudo nano /etc/nginx/sites-available/webdosbox
# Change: listen 80; → listen 8080;

sudo systemctl restart nginx
```

---

### 10. Upload Feature Not Working

**Symptom:** File upload fails or no response

**Check 1 - File Size Limit:**
```bash
# Edit Nginx config
sudo nano /etc/nginx/sites-available/webdosbox

# Add in server block:
client_max_body_size 100M;

sudo systemctl reload nginx
```

**Check 2 - Browser Console:**
- F12 → Console → Check for JavaScript errors
- Network tab → Check upload request status

**Check 3 - File Type:**
- Only .zip and .jsdos files are supported
- Verify file is not corrupted

---

## Diagnostic Commands

### Quick Health Check
```bash
# All-in-one diagnostic
echo "=== Nginx Status ===" && \
sudo systemctl status nginx --no-pager | head -10 && \
echo -e "\n=== Config Test ===" && \
sudo nginx -t && \
echo -e "\n=== Enabled Sites ===" && \
ls -la /etc/nginx/sites-enabled/ && \
echo -e "\n=== Web Files ===" && \
ls -lh /var/www/webdosbox/ && \
echo -e "\n=== Recent Errors ===" && \
sudo tail -5 /var/log/nginx/webdosbox-error.log
```

### Test Site Accessibility
```bash
# From server
curl -I http://localhost/

# From remote
curl -I http://YOUR_SERVER_IP/
```

### Check Logs
```bash
# Access log (recent 20 lines)
sudo tail -20 /var/log/nginx/webdosbox-access.log

# Error log (recent 20 lines)
sudo tail -20 /var/log/nginx/webdosbox-error.log

# Follow logs in real-time
sudo tail -f /var/log/nginx/webdosbox-error.log
```

---

## Reset and Reinstall

If all else fails, completely reset:

```bash
# 1. Remove existing installation
sudo rm -rf /var/www/webdosbox
sudo rm /etc/nginx/sites-enabled/webdosbox
sudo rm /etc/nginx/sites-available/webdosbox

# 2. Re-run deployment
cd /path/to/WebDOSbox
sudo ./deploy.sh

# 3. Disable default site
sudo rm /etc/nginx/sites-enabled/default

# 4. Reload Nginx
sudo nginx -t
sudo systemctl reload nginx
```

---

## Getting More Help

1. **Check browser console** (F12) for JavaScript errors
2. **Check Nginx error logs** for server-side issues
3. **Test with simple DOS program** (create test.zip with a .bat file)
4. **Try different browser** to rule out browser-specific issues
5. **Verify WebAssembly support** at https://webassembly.org/

---

## Prevention Tips

1. ✅ Always run `sudo nginx -t` before reloading
2. ✅ Check logs after making changes
3. ✅ Test locally first with `./test-local.sh`
4. ✅ Keep backups of working configurations
5. ✅ Document any custom changes
6. ✅ Disable default Nginx site if using server_name "_"
7. ✅ Monitor disk space in /var/www/webdosbox/
8. ✅ Keep Nginx and system updated

---

**Still having issues?** Check the other documentation files:
- `README.md` - Complete documentation
- `REFERENCE.md` - Quick command reference
- `QUICKSTART.md` - Deployment guide

---

Last Updated: November 12, 2025
