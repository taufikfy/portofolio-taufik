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
