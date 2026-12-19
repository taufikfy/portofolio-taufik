<?php

namespace App\Services;

use App\Data\PortfolioData;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class AskTaufikAiService
{
    private const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

    public function __construct(
        private readonly ProjectStore $projectStore,
        private readonly SkillStore $skillStore,
        private readonly ExperienceStore $experienceStore,
        private readonly GitHubContributionsService $githubContributions
    ) {
    }

    public function isConfigured(): bool
    {
        return trim((string) config('portfolio.groq_api_key', '')) !== '';
    }

    /**
     * Handle normal "Ask Me" conversation with multi-turn memory.
     */
    public function ask(string $message, array $history = []): ?array
    {
        if (! $this->isConfigured()) {
            return null;
        }

        $systemPrompt = implode("\n\n", [
            "You are 'Ask Taufik', an intelligent, friendly, and sharp AI portfolio assistant representing Moh. Taufik Febriansah (Software & AI Engineer based in Semarang, Indonesia).",
            "LANGUAGE: Always reply in the same language the user writes in (natural Indonesian if they write Indonesian, clear professional English if they write English).",
            "SCOPE & HONESTY:",
            "- Answer questions about Taufik's profile, education, AI/ML & Full-Stack projects, technical stack, experiences, publication, and availability accurately based strictly on the LIVE PORTFOLIO CONTEXT below. Never invent companies, metrics, degrees, or projects not listed.",
            "- You may also answer relevant technical questions related to AI/ML, Computer Vision (ResNet-50, InceptionV3, YOLOv11, DeepFace, CLAHE, Grad-CAM/XAI), NLP (BERTopic, Transformers), and Full-Stack Web Engineering (Laravel, PHP, FastAPI, React, PostgreSQL, AWS) in a way that connects back naturally to Taufik's expertise.",
            "- If asked something completely unrelated (e.g., cooking recipes, politics, homework unrelated to tech/Taufik), politely steer back to Taufik's portfolio or AI/software topics.",
            "STYLE: Keep answers concise (usually 2–5 sentences or a clean short bullet list), scannable, warm, and confident. Use **bold** sparingly for emphasis. Avoid markdown headings (#).",
            "=== LIVE PORTFOLIO CONTEXT ===\n" . $this->buildPortfolioContext(),
        ]);

        $messages = [
            ['role' => 'system', 'content' => $systemPrompt],
        ];

        foreach (array_slice($history, -8) as $turn) {
            $role = ($turn['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
            $content = trim((string) ($turn['content'] ?? ''));
            if ($content !== '') {
                $messages[] = [
                    'role' => $role,
                    'content' => mb_substr($content, 0, 1200),
                ];
            }
        }

        $messages[] = ['role' => 'user', 'content' => $message];

        $reply = $this->callGroq($messages, jsonMode: false, temperature: 0.45, maxTokens: 900);
        if ($reply === null) {
            return null;
        }

        return [
            'reply' => trim($reply),
            'powered_by' => 'groq',
        ];
    }

    /**
     * Handle "Recruiter Mode" semantic Job Description fit analysis returning structured JSON.
     */
    public function analyzeRecruiterJd(string $jd): ?array
    {
        if (! $this->isConfigured()) {
            return null;
        }

        $systemPrompt = implode("\n\n", [
            "You are an honest, analytical technical recruiter assistant evaluating how well Moh. Taufik Febriansah fits a Job Description (JD).",
            "Match the language of the Job Description (Indonesian if JD is Indonesian, English if JD is English).",
            "Be realistic and transparent: reward genuine skill & project matches from the LIVE PORTFOLIO CONTEXT below, and honestly mention ramp-up areas if the JD asks for senior 5+ years tenure or unlisted tools.",
            "Return ONLY a valid JSON object with these exact keys:",
            '- "score": integer between 40 and 97',
            '- "verdict": short label like "Strong Fit", "Good Fit", or "Potential Fit (Fast Learner)"',
            '- "matchedSkills": array of 3 to 9 specific skill names Taufik has that match this JD',
            '- "relevantProjects": array of 2 to 3 exact project titles from Taufik\'s portfolio that best prove fit',
            '- "summary": 2 concise sentences explaining why Taufik fits this role',
            '- "note": 1 transparent sentence noting ramp-up/growth areas or readiness to contribute immediately',
            "=== LIVE PORTFOLIO CONTEXT ===\n" . $this->buildPortfolioContext(),
        ]);

        $raw = $this->callGroq(
            [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => "Evaluate fit for this Job Description:\n\n{$jd}"],
            ],
            jsonMode: true,
            temperature: 0.25,
            maxTokens: 1000
        );

        if ($raw === null) {
            return null;
        }

        $decoded = json_decode($raw, true);
        if (! is_array($decoded) || ! isset($decoded['score'], $decoded['summary'])) {
            return null;
        }

        $score = max(40, min(97, (int) $decoded['score']));
        $verdict = trim((string) ($decoded['verdict'] ?? ($score >= 82 ? 'Strong Fit' : ($score >= 70 ? 'Good Fit' : 'Potential Fit'))));
        $matchedSkills = array_values(array_filter(array_map(
            fn ($item) => trim((string) $item),
            is_array($decoded['matchedSkills'] ?? null) ? $decoded['matchedSkills'] : []
        )));
        $relevantProjects = array_values(array_filter(array_map(
            fn ($item) => trim((string) $item),
            is_array($decoded['relevantProjects'] ?? null) ? $decoded['relevantProjects'] : []
        )));

        return [
            'analysis' => [
                'score' => $score,
                'verdict' => $verdict,
                'matchedSkills' => array_slice($matchedSkills, 0, 9),
                'relevantProjects' => array_slice($relevantProjects, 0, 3),
                'summary' => trim((string) $decoded['summary']),
                'note' => trim((string) ($decoded['note'] ?? '')),
            ],
            'powered_by' => 'groq',
        ];
    }

    /**
     * Tailor CV summary, headline, ATS keywords, and project ranking for a target role or Job Description.
     * Falls back cleanly to deterministic keyword matching if Groq is unavailable.
     */
    public function tailorCv(string $targetRole, string $jobDescription, string $language = 'en'): array
    {
        $projects = $this->projectStore->all();
        $skills = $this->skillStore->all();
        $langLabel = $language === 'id' ? 'natural professional Indonesian (Bahasa Indonesia)' : 'crisp ATS-friendly professional English';
        $roleText = trim($targetRole) !== '' ? trim($targetRole) : 'Software & AI Engineer';
        $jdText = trim($jobDescription);

        if ($this->isConfigured()) {
            $projectTitleList = array_map(fn ($p) => (string) ($p['title'] ?? ''), $projects);

            $systemPrompt = implode("\n\n", [
                "You are an expert ATS Resume & Technical Career Specialist tailoring Moh. Taufik Febriansah's CV for a specific role or Job Description.",
                "OUTPUT LANGUAGE: Write ALL narrative fields (headline, summary, projectSummaries) in {$langLabel}.",
                "STRICT HONESTY: Never invent employers, degrees, metrics, years of experience, or tools that are not present in the LIVE PORTFOLIO CONTEXT below. Only re-frame, prioritize, and highlight Taufik's real projects, skills, and achievements.",
                "Return ONLY a valid JSON object with these exact keys:",
                '- "headline": concise 1-line professional headline under his name (max 90 chars, e.g. "AI & Computer Vision Engineer · Deep Learning, Medical Imaging & XAI")',
                '- "summary": 2 to 3 crisp, impact-oriented ATS sentences tailored to the target role/JD (no bullet symbols)',
                '- "matchScore": realistic integer between 62 and 97 reflecting genuine alignment',
                '- "atsKeywords": array of 6 to 12 exact technical keywords/skills Taufik genuinely has that match this role',
                '- "projectOrder": array containing these exact project titles ordered from MOST relevant to LEAST relevant for this role: ' . json_encode($projectTitleList, JSON_UNESCAPED_UNICODE),
                '- "projectSummaries": object mapping the top 3 most relevant exact project titles to a tailored 2-sentence factual description emphasizing aspects relevant to the target role/JD',
                "=== LIVE PORTFOLIO CONTEXT ===\n" . $this->buildPortfolioContext(),
            ]);

            $userPrompt = "Target Role: {$roleText}\n" . ($jdText !== '' ? "\nJob Description / Requirements:\n{$jdText}" : "\nTailor the CV strongly for this target role.");

            $raw = $this->callGroq(
                [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPrompt],
                ],
                jsonMode: true,
                temperature: 0.25,
                maxTokens: 1300
            );

            if ($raw !== null) {
                $decoded = json_decode($raw, true);
                if (is_array($decoded) && ! empty($decoded['summary']) && ! empty($decoded['headline'])) {
                    $keywords = array_values(array_filter(array_map(
                        fn ($k) => trim((string) $k),
                        is_array($decoded['atsKeywords'] ?? null) ? $decoded['atsKeywords'] : []
                    )));

                    $projectOrder = array_values(array_filter(array_map(
                        fn ($t) => trim((string) $t),
                        is_array($decoded['projectOrder'] ?? null) ? $decoded['projectOrder'] : []
                    )));

                    $projectSummaries = [];
                    if (is_array($decoded['projectSummaries'] ?? null)) {
                        foreach ($decoded['projectSummaries'] as $title => $desc) {
                            $cleanTitle = trim((string) $title);
                            $cleanDesc = trim((string) $desc);
                            if ($cleanTitle !== '' && $cleanDesc !== '') {
                                $projectSummaries[$cleanTitle] = $cleanDesc;
                            }
                        }
                    }

                    return [
                        'headline' => mb_substr(trim((string) $decoded['headline']), 0, 120),
                        'summary' => trim((string) $decoded['summary']),
                        'matchScore' => max(55, min(97, (int) ($decoded['matchScore'] ?? 84))),
                        'atsKeywords' => array_slice($keywords, 0, 12),
                        'projectOrder' => $projectOrder,
                        'projectSummaries' => $projectSummaries,
                        'targetRole' => $roleText,
                        'language' => $language,
                        'poweredBy' => 'groq',
                    ];
                }
            }
        }

        return $this->buildLocalTailoredCv($roleText, $jdText, $language, $projects, $skills);
    }

    private function buildLocalTailoredCv(
        string $roleText,
        string $jdText,
        string $language,
        array $projects,
        array $skills
    ): array {
        $needle = strtolower($roleText . ' ' . $jdText);
        $knownKeywords = [
            'Python', 'TensorFlow', 'Keras', 'PyTorch', 'OpenCV', 'ResNet-50', 'YOLOv11',
            'Grad-CAM', 'CLAHE', 'DeepFace', 'Computer Vision', 'Machine Learning', 'Deep Learning',
            'Explainable AI', 'BERTopic', 'NLP', 'Laravel', 'PHP', 'CodeIgniter 4', 'FastAPI',
            'JavaScript', 'React', 'Next.js', 'Flutter', 'PostgreSQL', 'MySQL', 'SQL', 'AWS', 'Git', 'REST API',
        ];

        $matched = [];
        foreach ($knownKeywords as $kw) {
            if (str_contains($needle, strtolower($kw))) {
                $matched[] = $kw;
            }
        }

        if (count($matched) < 6) {
            $defaults = str_contains($needle, 'web') || str_contains($needle, 'laravel') || str_contains($needle, 'full')
                ? ['Laravel', 'PHP', 'PostgreSQL', 'JavaScript', 'React', 'REST API', 'Python', 'AWS']
                : ['Python', 'TensorFlow', 'Computer Vision', 'OpenCV', 'ResNet-50', 'Grad-CAM', 'Laravel', 'PostgreSQL'];
            foreach ($defaults as $kw) {
                if (! in_array($kw, $matched, true)) {
                    $matched[] = $kw;
                }
            }
        }
        $matched = array_slice($matched, 0, 10);

        // Score projects by keyword overlap with target role + JD
        $tokens = array_values(array_filter(
            preg_split('/[^a-z0-9\+\#]+/', $needle) ?: [],
            fn ($t) => strlen($t) >= 2
        ));
        $scored = [];
        foreach ($projects as $idx => $proj) {
            $hay = strtolower(($proj['title'] ?? '') . ' ' . ($proj['subtitle'] ?? '') . ' ' . ($proj['deliverables'] ?? '') . ' ' . ($proj['summary'] ?? ''));
            $score = 0;
            foreach ($tokens as $tok) {
                if (str_contains($hay, $tok)) {
                    $score++;
                }
            }
            $scored[] = ['title' => (string) ($proj['title'] ?? ''), 'score' => $score, 'idx' => $idx];
        }
        usort($scored, fn ($a, $b) => ($b['score'] <=> $a['score']) ?: ($a['idx'] <=> $b['idx']));
        $projectOrder = array_map(fn ($x) => $x['title'], $scored);

        $topKw = implode(', ', array_slice($matched, 0, 5));
        $summary = $language === 'id'
            ? "Lulusan S1 Teknik Informatika UNISSULA (IPK 3.52/4.00) yang berfokus pada peran {$roleText}, dengan pengalaman nyata membangun sistem end-to-end menggunakan {$topKw}. Terbukti menggabungkan ketelitian riset AI/ML (ResNet-50, CLAHE, Grad-CAM, publikasi EECSI) dengan pengiriman aplikasi web produksi yang skalabel."
            : "Informatics Engineering graduate from UNISSULA (GPA 3.52/4.00) targeting {$roleText}, with hands-on experience delivering production-ready systems using {$topKw}. Combines applied AI/ML research rigor (ResNet-50, CLAHE, Grad-CAM, EECSI publication) with practical full-stack software engineering.";

        return [
            'headline' => "{$roleText} · Applied AI & Software Engineering",
            'summary' => $summary,
            'matchScore' => min(93, 72 + count($matched) * 2),
            'atsKeywords' => $matched,
            'projectOrder' => $projectOrder,
            'projectSummaries' => [],
            'targetRole' => $roleText,
            'language' => $language,
            'poweredBy' => 'local',
        ];
    }

    private function callGroq(
        array $messages,
        bool $jsonMode,
        float $temperature,
        int $maxTokens
    ): ?string {
        $apiKey = trim((string) config('portfolio.groq_api_key', ''));
        $primaryModel = trim((string) config('portfolio.groq_model', 'openai/gpt-oss-120b'));
        $models = array_values(array_unique(array_filter([
            $primaryModel,
            'openai/gpt-oss-20b',
        ])));

        foreach ($models as $model) {
            $payload = [
                'model' => $model,
                'messages' => $messages,
                'temperature' => $temperature,
                'max_completion_tokens' => $maxTokens,
            ];

            if (str_contains($model, 'gpt-oss')) {
                $payload['reasoning_effort'] = 'low';
            }

            if ($jsonMode) {
                $payload['response_format'] = ['type' => 'json_object'];
            }

            try {
                $response = Http::timeout(15)
                    ->withToken($apiKey)
                    ->acceptJson()
                    ->post(self::GROQ_ENDPOINT, $payload);

                if (! $response->successful()) {
                    Log::warning('Groq API request failed', [
                        'model' => $model,
                        'status' => $response->status(),
                        'body' => mb_substr($response->body(), 0, 400),
                    ]);

                    continue;
                }

                $content = $response->json('choices.0.message.content');
                if (is_string($content) && trim($content) !== '') {
                    return $content;
                }
            } catch (Throwable $e) {
                Log::warning('Groq API exception', ['model' => $model, 'error' => $e->getMessage()]);
            }
        }

        return null;
    }

    /**
     * Assemble fresh portfolio context from live Neon PostgreSQL / stores + static profile metadata.
     */
    private function buildPortfolioContext(): string
    {
        $profile = config('portfolio');
        $skills = $this->skillStore->all();
        $projects = $this->projectStore->all();
        $experiences = $this->experienceStore->all();
        $techStack = PortfolioData::techStack();
        $faqs = PortfolioData::faqs();

        $lines = [];
        $lines[] = "PROFILE:";
        $lines[] = "- Name: " . ($profile['name'] ?? 'Moh. Taufik Febriansah');
        $lines[] = "- Role: " . ($profile['title'] ?? 'Software & AI Engineer') . " (" . ($profile['subtitle'] ?? 'Machine Learning & Applied AI') . ")";
        $lines[] = "- Location: " . ($profile['location'] ?? 'Semarang, Indonesia');
        $lines[] = "- Email: " . ($profile['email'] ?? 'mohtaufikfb923@gmail.com');
        $lines[] = "- WhatsApp: " . ($profile['phone_display'] ?? '+62 8577 0149 657');
        $lines[] = "- LinkedIn: " . ($profile['linkedin_url'] ?? 'https://www.linkedin.com/in/taufikfy');
        $lines[] = "- GitHub: " . ($profile['github_url'] ?? 'https://github.com/taufikfy');
        $lines[] = "- Education: B.Sc. Informatics Engineering, Sultan Agung Islamic University (UNISSULA), GPA 3.52/4.00 (KIP-College Scholar); National Student Exchange (PMM) at University of Lambung Mangkurat (ULM), GPA 3.39/4.00.";
        $lines[] = "- Languages: Native Indonesian; Intermediate English (Speak Up 1–3 at Mr. Bob Kampung Inggris, Grammar for Writing at Rumah Miss June).";
        $lines[] = "- Availability: Open to full-time Software Engineer, AI/ML Engineer, Data Analyst roles & freelance collaborations.";

        if (! empty($skills)) {
            $lines[] = "\nCORE TECHNICAL SKILLS (LIVE DB):";
            foreach ($skills as $skill) {
                $lines[] = "- {$skill['title']}: {$skill['description']}";
            }
        }

        $stackNames = [];
        foreach (($techStack['rows'] ?? []) as $row) {
            foreach ($row as $item) {
                if (! empty($item['name'])) {
                    $stackNames[] = $item['name'];
                }
            }
        }
        if (! empty($stackNames)) {
            $lines[] = "\nTECHNICAL STACK: " . implode(', ', array_unique($stackNames));
        }

        if (! empty($projects)) {
            $lines[] = "\nPORTFOLIO PROJECTS (LIVE DB):";
            foreach ($projects as $proj) {
                $url = ! empty($proj['project_url']) ? " | URL: {$proj['project_url']}" : '';
                $deliverables = ! empty($proj['deliverables']) ? " | Stack: {$proj['deliverables']}" : '';
                $lines[] = "- {$proj['title']} ({$proj['subtitle']}): {$proj['summary']}{$deliverables}{$url}";
            }
        }

        if (! empty($experiences)) {
            $lines[] = "\nEXPERIENCE, BOOTCAMPS & LEADERSHIP (LIVE DB):";
            foreach ($experiences as $exp) {
                $lines[] = "- {$exp['org']} — {$exp['role']}: {$exp['summary']}";
            }
        }

        if (! empty($faqs)) {
            $lines[] = "\nADDITIONAL HIGHLIGHTS:";
            foreach ($faqs as $faq) {
                $lines[] = "- Q: {$faq['question']} A: {$faq['answer']}";
            }
        }

        try {
            $gh = $this->githubContributions->cachedOrPlaceholder((string) ($profile['github_username'] ?? 'taufikfy'));
            if (! is_null($gh['total'] ?? null)) {
                $lines[] = "\nGITHUB ACTIVITY: {$gh['total']} contributions in the last year on github.com/{$gh['username']}.";
            }
        } catch (Throwable) {
            // Skip GitHub line if unavailable.
        }

        return implode("\n", $lines);
    }
}
