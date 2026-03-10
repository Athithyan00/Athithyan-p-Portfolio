# Athithyan P — Portfolio

Contact form powered by **Node.js + Nodemailer + Gmail App Password**.  
No third-party services. Emails delivered directly via your own Gmail SMTP.

---

## Quick Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Generate a Gmail App Password
1. Go to **https://myaccount.google.com/security**
2. Enable **2-Step Verification** (required)
3. Search for **"App passwords"**
4. Select app → **Mail** → Generate
5. Copy the 16-character password (looks like: `abcd efgh ijkl mnop`)

### 3. Add your App Password to `.env`
Open `.env` and replace the placeholder:
```
GMAIL_USER=athithyanadhi00@gmail.com
GMAIL_PASS=abcdefghijklmnop     ← paste here (no spaces)
PORT=3000
```

### 4. Run the server
```bash
npm start
```

Open **http://localhost:3000** — the portfolio is live.

---

## File Structure
```
portfolio/
├── public/
│   └── index.html        ← Your portfolio (served as static)
├── server.js             ← Express + Nodemailer backend
├── .env                  ← Gmail credentials (never commit this!)
├── .gitignore            ← Ignores node_modules & .env
├── package.json
└── README.md
```

## Deploying to Linux VPS (Nginx + PM2)

```bash
# On your VPS
git clone <your-repo> portfolio
cd portfolio
npm install
# Create .env with your credentials
pm2 start server.js --name portfolio
pm2 save

# Nginx config (proxy port 3000)
# server {
#   listen 80;
#   server_name yourdomain.com;
#   location / { proxy_pass http://localhost:3000; }
# }
```

---

> ⚠️ Never commit `.env` to Git — it contains your App Password.
