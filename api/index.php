<?php

// Inject serverless-safe defaults directly into PHP runtime (only when not overridden in Vercel Project Settings)
$defaults = [
    'VERCEL' => '1',
    'APP_NAME' => 'Taufik Portfolio',
    'APP_ENV' => 'production',
    'APP_DEBUG' => 'false',
    'FORCE_HTTPS' => 'true',
    'APP_CONFIG_CACHE' => '/tmp/config.php',
    'APP_EVENTS_CACHE' => '/tmp/events.php',
    'APP_PACKAGES_CACHE' => '/tmp/packages.php',
    'APP_ROUTES_CACHE' => '/tmp/routes.php',
    'APP_SERVICES_CACHE' => '/tmp/services.php',
    'VIEW_COMPILED_PATH' => '/tmp/storage/framework/views',
    'CACHE_STORE' => 'file',
    'SESSION_DRIVER' => 'cookie',
    'SESSION_SECURE_COOKIE' => 'true',
    'QUEUE_CONNECTION' => 'sync',
    'LOG_CHANNEL' => 'stderr',
    'LOG_LEVEL' => 'warning',
    'DB_CONNECTION' => 'pgsql',
    'DB_SSLMODE' => 'require',
    'PORTFOLIO_GITHUB_USERNAME' => 'taufikfy',
    'GROQ_MODEL' => 'openai/gpt-oss-120b',
    'GOOGLE_CLOUD_TTS_VOICE' => 'id-ID-Chirp3-HD-Puck',
    'GEMINI_TTS_MODEL' => 'gemini-2.5-flash-preview-tts',
    'GEMINI_TTS_VOICE' => 'Puck',
    'ELEVENLABS_VOICE_ID' => 'IKne3meq5aSn9XLyUdCD',
    'ELEVENLABS_MODEL' => 'eleven_flash_v2_5',
    'MAIL_MAILER' => 'smtp',
    'MAIL_SCHEME' => 'smtp',
    'MAIL_HOST' => 'smtp.gmail.com',
    'MAIL_PORT' => '587',
    'MAIL_USERNAME' => 'mohtaufikfb923@gmail.com',
    'MAIL_FROM_ADDRESS' => 'mohtaufikfb923@gmail.com',
    'MAIL_FROM_NAME' => 'Taufik Portfolio',
];

foreach ($defaults as $key => $value) {
    $current = getenv($key);
    if ($current === false || $current === '') {
        putenv("{$key}={$value}");
        $_ENV[$key] = $value;
        $_SERVER[$key] = $value;
    }
}

// Ensure writable /tmp storage directories exist on Vercel's read-only serverless filesystem
foreach ([
    '/tmp/storage/app',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/framework/views',
    '/tmp/storage/logs',
] as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0777, true);
    }
}

require __DIR__ . '/../public/index.php';
