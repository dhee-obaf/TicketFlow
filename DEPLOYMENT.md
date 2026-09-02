# TicketFlow Deployment Guide

Complete guide for deploying TicketFlow to production environments.

## Deployment Options

### Option 1: Heroku (Recommended for Beginners)

#### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed
- Git repository initialized

#### Steps

1. **Prepare for deployment:**
```bash
# Remove any local .env files from git
echo ".env" >> .gitignore
git add .gitignore
git commit -m "Add .env to gitignore"
```

2. **Create Heroku apps:**
```bash
# Create backend app
heroku create your-app-name-api

# Create frontend app
heroku create your-app-name-web
```

3. **Configure PostgreSQL:**
```bash
# Add PostgreSQL to backend
heroku addons:create heroku-postgresql:hobby-dev -a your-app-name-api

# Get the connection string
heroku config:get DATABASE_URL -a your-app-name-api
```

4. **Set environment variables:**
```bash
# For backend
heroku config:set \
  JWT_SECRET=$(openssl rand -hex 32) \
  NODE_ENV=production \
  -a your-app-name-api

# For frontend
heroku config:set \
  VITE_API_URL=https://your-app-name-api.herokuapp.com/api \
  -a your-app-name-web
```

5. **Deploy:**
```bash
# Backend
cd server
git push heroku main  # or master

# Frontend
cd client
git push heroku main  # or master
```

### Option 2: AWS (EC2 + RDS)

#### Prerequisites
- AWS account
- EC2 instance running (t2.micro eligible for free tier)
- RDS PostgreSQL database

#### Setup Steps

1. **On EC2 Instance:**

```bash
# Install Node.js
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Clone your repository
git clone your-repo-url
cd ticket-system

# Setup backend
cd server
npm install
cp .env.example .env
```

2. **Configure .env:**
```bash
# Edit server/.env with your RDS connection string
DATABASE_URL=postgresql://user:password@rds-endpoint:5432/ticket_system
JWT_SECRET=your_secure_random_string
PORT=5000
NODE_ENV=production
```

3. **Run migrations:**
```bash
# Connect to RDS and run schema
psql -h rds-endpoint -U username -d ticket_system < schema.sql
```

4. **Start server with PM2:**
```bash
pm2 start "npm run dev" --name "ticketflow-api"
pm2 startup
pm2 save
```

5. **Setup frontend:**
```bash
cd ../client
npm install
npm run build

# Serve with a web server (nginx/Apache) or use serve
npm install -g serve
pm2 start "serve -s dist" --name "ticketflow-web"
```

### Option 3: DigitalOcean App Platform

1. Connect your GitHub repository
2. Select the project and branch
3. Configure build commands:
   - Backend: `npm install && npm run build`
   - Frontend: `npm install && npm run build`
4. Add PostgreSQL database from DigitalOcean
5. Set environment variables
6. Deploy

### Option 4: Docker Deployment

#### Dockerfile for Server

```dockerfile
# server/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "run", "dev"]
```

#### Dockerfile for Client

```dockerfile
# client/Dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: ticket_system
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - ./server/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    ports:
      - "5432:5432"

  api:
    build: ./server
    environment:
      DATABASE_URL: postgresql://postgres:password@db:5432/ticket_system
      JWT_SECRET: your_secret_here
      NODE_ENV: production
    ports:
      - "5000:5000"
    depends_on:
      - db

  web:
    build: ./client
    environment:
      VITE_API_URL: http://localhost:5000/api
    ports:
      - "80:80"
    depends_on:
      - api
```

**Run with:**
```bash
docker-compose up -d
```

## Production Checklist

### Security
- [ ] Change JWT_SECRET to a strong random value
- [ ] Enable HTTPS/SSL certificates
- [ ] Set NODE_ENV=production
- [ ] Remove debug logging
- [ ] Add input validation
- [ ] Sanitize user input
- [ ] Add CORS restrictions (set allowed origins)
- [ ] Enable CSRF protection
- [ ] Use environment variables for all secrets
- [ ] Never commit .env files
- [ ] Set secure cookie flags

### Performance
- [ ] Enable gzip compression
- [ ] Add caching headers
- [ ] Optimize database queries
- [ ] Add database connection pooling
- [ ] Use CDN for static assets
- [ ] Implement pagination for large datasets
- [ ] Add rate limiting
- [ ] Monitor response times

### Database
- [ ] Create daily backups
- [ ] Test backup restoration
- [ ] Set up monitoring/alerts
- [ ] Use parameterized queries (already done)
- [ ] Create database indexes
- [ ] Monitor disk space
- [ ] Set connection limits

### Monitoring & Logging
- [ ] Set up error logging service (Sentry, LogRocket)
- [ ] Monitor server uptime
- [ ] Monitor database performance
- [ ] Set up alerts for critical errors
- [ ] Log all authentication attempts
- [ ] Regular security audits
- [ ] Monitor CPU and memory usage

### Backups & Recovery
- [ ] Automated daily database backups
- [ ] Store backups in multiple locations
- [ ] Document recovery procedures
- [ ] Test restore procedures monthly
- [ ] Version control for code

## Scaling Recommendations

### Horizontal Scaling
- Use load balancer (nginx, AWS ELB)
- Run multiple API instances
- Use connection pooling (PgBouncer)
- Implement sticky sessions if needed

### Vertical Scaling
- Upgrade instance type
- Increase database resources
- Increase memory allocation
- Add more CPU cores

### Database Scaling
- Use read replicas for reporting
- Implement caching layer (Redis)
- Archive old ticket data
- Optimize slow queries

## Environment Variables for Production

```
# Database
DATABASE_URL=postgresql://user:password@host:5432/ticket_system

# Security
JWT_SECRET=generate_a_strong_random_string_here
NODE_ENV=production

# Server
PORT=5000
LOG_LEVEL=info

# Client
VITE_API_URL=https://api.example.com/api

# Email (future feature)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
```

## SSL/HTTPS Setup

### Using Let's Encrypt with Certbot

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --standalone -d yourdomain.com
```

### Nginx Configuration

```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
}

server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

## Monitoring & Alerts

### Recommended Services
- **Uptime Monitoring**: UptimeRobot, Pingdom
- **Error Tracking**: Sentry, Rollbar
- **Performance**: New Relic, Datadog
- **Logging**: ELK Stack, Papertrail
- **Alerts**: PagerDuty, Opsgenie

### Key Metrics to Monitor
- API response time (target: < 200ms)
- Error rate (target: < 0.1%)
- Database connection pool usage
- CPU usage (target: < 80%)
- Memory usage (target: < 80%)
- Disk space (alert at 80%)
- Failed login attempts

## Post-Deployment

### First Week
1. Monitor error logs daily
2. Check application performance
3. Test all critical features
4. Verify backups are working
5. Monitor user feedback

### Ongoing
1. Regular security updates
2. Monthly backup restoration tests
3. Performance optimization
4. Database maintenance
5. Code reviews and updates
6. User feedback implementation

## Troubleshooting Deployments

### Database Connection Issues
```bash
# Test connection
psql -h host -U user -d database -c "SELECT 1"

# Check environment variables
echo $DATABASE_URL
```

### Port Issues
```bash
# Check if port is in use
lsof -i :5000

# Kill process
kill -9 PID
```

### Build Failures
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Memory Issues
```bash
# Increase Node.js heap
NODE_OPTIONS="--max-old-space-size=4096" npm start

# Monitor memory usage
top -p $(pgrep -f "node")
```

## Support & Documentation

- Node.js Hosting: https://nodejs.org/en/docs/guides/
- PostgreSQL Deployment: https://www.postgresql.org/docs/
- Heroku Deployment: https://devcenter.heroku.com/
- AWS EC2: https://docs.aws.amazon.com/ec2/
- Docker Documentation: https://docs.docker.com/

## Emergency Recovery

### Database Restoration
```bash
# From backup
pg_restore -d ticket_system backup.sql
```

### Rollback Deployment
```bash
# Git rollback
git revert HEAD
git push

# Restart application
pm2 restart all
```

### Clear Cache
```bash
# Client
npm cache clean --force

# Server
rm -rf node_modules
npm install
```

Good luck with your deployment! 🚀
