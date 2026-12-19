<?php

return [
    'name' => 'Moh. Taufik Febriansah',
    'short_name' => 'Taufik',
    'title' => 'Software & AI Engineer',
    'subtitle' => 'Machine Learning & Applied AI',
    'location' => 'Semarang, Indonesia',
    'email' => 'mohtaufikfb923@gmail.com',
    'phone_display' => '+62 8577 0149 657',
    'whatsapp_url' => 'https://wa.me/6285770149657',
    'linkedin_url' => 'https://www.linkedin.com/in/taufikfy',
    'linkedin_label' => 'www.linkedin.com/in/taufikfy',
    'github_username' => env('PORTFOLIO_GITHUB_USERNAME', 'taufikfy'),
    'github_url' => 'https://github.com/' . env('PORTFOLIO_GITHUB_USERNAME', 'taufikfy'),
    'admin_password' => env('APP_ENV', 'local') === 'production'
        ? (string) env('PORTFOLIO_ADMIN_PASSWORD', '')
        : (string) env('PORTFOLIO_ADMIN_PASSWORD', 'taufik123'),
    'groq_api_key' => env('GROQ_API_KEY', ''),
    'groq_model' => env('GROQ_MODEL', 'openai/gpt-oss-120b'),
    'gemini_api_key' => env('GEMINI_API_KEY', ''),
    'gemini_tts_model' => env('GEMINI_TTS_MODEL', 'gemini-2.5-flash-preview-tts'),
    'gemini_tts_voice' => env('GEMINI_TTS_VOICE', 'Puck'),
    'elevenlabs_api_key' => env('ELEVENLABS_API_KEY', ''),
    'elevenlabs_voice_id' => env('ELEVENLABS_VOICE_ID', 'labmySxst4IWfi3FJuBj'),
    'elevenlabs_model' => env('ELEVENLABS_MODEL', 'eleven_flash_v2_5'),
    'neurovision_api_url' => env('NEUROVISION_API_URL', ''),
    'neurovision_onnx_url' => env('NEUROVISION_ONNX_URL', ''),
    'cloudinary_url' => env('CLOUDINARY_URL', ''),
    'cloudinary_cloud_name' => env('CLOUDINARY_CLOUD_NAME', ''),
    'cloudinary_api_key' => env('CLOUDINARY_API_KEY', ''),
    'cloudinary_api_secret' => env('CLOUDINARY_API_SECRET', ''),
];
