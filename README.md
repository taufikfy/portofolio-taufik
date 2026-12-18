# Moh. Taufik Febriansah — Portfolio (Laravel)

Personal portfolio built with **Laravel 11** showcasing Applied Machine Learning, Computer Vision, Explainable AI, and Full-Stack Software Engineering projects.

## Folder Structure

```text
app/
├── Data/PortfolioData.php          # Centralized CV skills, projects, experience & FAQs
├── Http/
│   ├── Controllers/
│   │   ├── PortfolioController.php # Renders main portfolio view
│   │   └── ContactController.php   # Handles POST /contact inquiry JSON API
│   └── Requests/
│       └── StoreContactRequest.php # Form validation rules
└── Providers/AppServiceProvider.php
config/portfolio.php                # Name, email, WhatsApp & LinkedIn configuration
public/
├── css/portfolio.css               # Unified editorial styles & animations
├── js/portfolio.js                 # Scroll-spy, Hero replay animation, filters & modals
└── images/                         # Portrait cutouts & university crests
resources/views/
├── layouts/app.blade.php           # Master HTML layout
├── pages/home.blade.php            # Portfolio page entry
└── partials/                       # Modular section Blade views
routes/web.php                      # Web & contact routes
```

## Quick Start (macOS / Linux)

1. Install PHP 8.2+ and Composer (via [Laravel Herd](https://herd.laravel.com) or Homebrew `brew install php composer`).
2. Install dependencies and start the server:
   ```bash
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan serve
   ```
3. Open `http://127.0.0.1:8000` in your browser.

## Production Deployment

### 1. Required Production Environment Variables
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com
APP_KEY=base64:... # generate via `php artisan key:generate --show`
FORCE_HTTPS=true
SESSION_SECURE_COOKIE=true
LOG_CHANNEL=stderr
LOG_LEVEL=warning
PORTFOLIO_ADMIN_PASSWORD=your-strong-password
DB_CONNECTION=pgsql
DB_URL=postgresql://user:password@host:5432/dbname?sslmode=require
DB_SSLMODE=require
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=mohtaufikfb923@gmail.com
MAIL_PASSWORD=your-16-char-google-app-password
MAIL_FROM_ADDRESS=mohtaufikfb923@gmail.com
MAIL_FROM_NAME="Taufik Portfolio"
```

### 2. Deploy Options
- **Render (Docker Blueprint):** Connect this repo on Render.com — `render.yaml` & `Dockerfile` are ready out of the box (health check at `/up`).
- **Railway:** Connect this repo on Railway — auto-detects `Dockerfile` (or `nixpacks.toml`) and binds dynamically to `$PORT`.
- **VPS / Shared Hosting (Nginx or Apache):** Point document root to `/public`, run `composer install --no-dev --optimize-autoloader`, then run:
  ```bash
  php artisan config:cache
  php artisan route:cache
  php artisan view:cache
  ```
