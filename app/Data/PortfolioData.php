<?php

namespace App\Data;

class PortfolioData
{
    /**
     * Technical skills cards displayed in the Expertise section.
     */
    public static function skills(): array
    {
        return [
            [
                'title' => 'Machine Learning',
                'description' => 'End-to-end training & evaluation with Python, TensorFlow, Keras, CNN, ResNet-50, InceptionV3, and YOLOv11.',
                'icon' => 'ml',
            ],
            [
                'title' => 'Computer Vision & XAI',
                'description' => 'Medical image analysis, DeepFace AI recognition, OpenCV, CLAHE enhancement, and Grad-CAM interpretability.',
                'icon' => 'cv',
            ],
            [
                'title' => 'Data & NLP',
                'description' => 'Data preprocessing, K-Means clustering, SQL analytics, and transformer topic modeling using BERTopic & IndoBART / LoRA.',
                'icon' => 'nlp',
            ],
            [
                'title' => 'Software Engineering',
                'description' => 'Scalable web & mobile applications using React, JavaScript, PHP (CodeIgniter 4), Flutter/Dart, Figma, Git, and AWS.',
                'icon' => 'dev',
            ],
        ];
    }

    /**
     * Combined Technical Stack items displayed in the dual-row marquee below Technical Skills.
     */
    public static function techStack(): array
    {
        $cdn = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

        return [
            'legend' => [
                ['key' => 'core', 'label' => 'Core / Backend'],
                ['key' => 'frontend', 'label' => 'Frontend & UI'],
                ['key' => 'tools', 'label' => 'Tools & AI'],
            ],
            'rows' => [
                [
                    ['name' => 'Python', 'category' => 'core', 'icon' => "{$cdn}/python/python-original.svg"],
                    ['name' => 'Laravel', 'category' => 'core', 'icon' => "{$cdn}/laravel/laravel-original.svg"],
                    ['name' => 'PHP', 'category' => 'core', 'icon' => "{$cdn}/php/php-original.svg"],
                    ['name' => 'FastAPI', 'category' => 'core', 'icon' => "{$cdn}/fastapi/fastapi-original.svg"],
                    ['name' => 'CodeIgniter', 'category' => 'core', 'icon' => "{$cdn}/codeigniter/codeigniter-plain.svg"],
                    ['name' => 'JavaScript', 'category' => 'core', 'icon' => "{$cdn}/javascript/javascript-original.svg"],
                    ['name' => 'Next.js', 'category' => 'core', 'icon' => "{$cdn}/nextjs/nextjs-original.svg"],
                    ['name' => 'Blade', 'category' => 'frontend', 'icon' => 'custom:blade'],
                    ['name' => 'React.js', 'category' => 'frontend', 'icon' => "{$cdn}/react/react-original.svg"],
                    ['name' => 'Vue.js', 'category' => 'frontend', 'icon' => "{$cdn}/vuejs/vuejs-original.svg"],
                    ['name' => 'Livewire', 'category' => 'frontend', 'icon' => "{$cdn}/livewire/livewire-original.svg"],
                    ['name' => 'Tailwind CSS', 'category' => 'frontend', 'icon' => "{$cdn}/tailwindcss/tailwindcss-original.svg"],
                    ['name' => 'Bootstrap', 'category' => 'frontend', 'icon' => "{$cdn}/bootstrap/bootstrap-original.svg"],
                    ['name' => 'HTML', 'category' => 'frontend', 'icon' => "{$cdn}/html5/html5-original.svg"],
                    ['name' => 'CSS', 'category' => 'frontend', 'icon' => "{$cdn}/css3/css3-original.svg"],
                    ['name' => 'Flutter', 'category' => 'frontend', 'icon' => "{$cdn}/flutter/flutter-original.svg"],
                    ['name' => 'Dart', 'category' => 'core', 'icon' => "{$cdn}/dart/dart-original.svg"],
                ],
                [
                    ['name' => 'TensorFlow', 'category' => 'tools', 'icon' => "{$cdn}/tensorflow/tensorflow-original.svg"],
                    ['name' => 'Keras', 'category' => 'tools', 'icon' => "{$cdn}/keras/keras-original.svg"],
                    ['name' => 'OpenCV', 'category' => 'tools', 'icon' => "{$cdn}/opencv/opencv-original.svg"],
                    ['name' => 'PyTorch', 'category' => 'tools', 'icon' => "{$cdn}/pytorch/pytorch-original.svg"],
                    ['name' => 'Scikit-Learn', 'category' => 'tools', 'icon' => "{$cdn}/scikitlearn/scikitlearn-original.svg"],
                    ['name' => 'Google Colab', 'category' => 'tools', 'icon' => "{$cdn}/googlecolab/googlecolab-original.svg"],
                    ['name' => 'PostgreSQL', 'category' => 'tools', 'icon' => "{$cdn}/postgresql/postgresql-original.svg"],
                    ['name' => 'MySQL', 'category' => 'tools', 'icon' => "{$cdn}/mysql/mysql-original.svg"],
                    ['name' => 'MariaDB', 'category' => 'tools', 'icon' => "{$cdn}/mariadb/mariadb-original.svg"],
                    ['name' => 'SQL Server', 'category' => 'tools', 'icon' => "{$cdn}/microsoftsqlserver/microsoftsqlserver-original.svg"],
                    ['name' => 'phpMyAdmin', 'category' => 'tools', 'icon' => 'custom:phpmyadmin'],
                    ['name' => 'Git', 'category' => 'tools', 'icon' => "{$cdn}/git/git-original.svg"],
                    ['name' => 'GitHub', 'category' => 'tools', 'icon' => "{$cdn}/github/github-original.svg"],
                    ['name' => 'AWS', 'category' => 'tools', 'icon' => 'custom:aws'],
                    ['name' => 'Figma', 'category' => 'frontend', 'icon' => "{$cdn}/figma/figma-original.svg"],
                    ['name' => 'Postman', 'category' => 'tools', 'icon' => "{$cdn}/postman/postman-original.svg"],
                    ['name' => 'VS Code', 'category' => 'tools', 'icon' => "{$cdn}/vscode/vscode-original.svg"],
                    ['name' => 'Android Studio', 'category' => 'tools', 'icon' => "{$cdn}/androidstudio/androidstudio-original.svg"],
                    ['name' => 'Laragon', 'category' => 'tools', 'icon' => 'custom:laragon'],
                    ['name' => 'XAMPP', 'category' => 'tools', 'icon' => 'custom:xampp'],
                ],
            ],
        ];
    }

    /**
     * Key projects and research publications for the showcase grid & modal.
     */
    public static function projects(): array
    {
        return [
            [
                'id' => 0,
                'slug' => 'neurovision',
                'filter' => 'ai',
                'title' => 'NeuroVision AI',
                'subtitle' => 'Undergraduate Thesis · Brain Tumor MRI Classification',
                'category' => 'Undergraduate Thesis · Multi-Class Brain Tumor MRI Classification',
                'summary' => 'Built an end-to-end deep learning pipeline for multi-class brain tumor MRI classification using ResNet-50. Applied CLAHE contrast enhancement preprocessing and integrated Grad-CAM to provide visual model interpretability.',
                'deliverables' => 'Python · TensorFlow/Keras · OpenCV · ResNet-50 · CLAHE · Grad-CAM',
                'metrics' => [
                    ['value' => 'ResNet-50', 'label' => 'CNN Backbone'],
                    ['value' => 'CLAHE', 'label' => 'Contrast Prep'],
                    ['value' => 'Grad-CAM', 'label' => 'Visual XAI'],
                ],
            ],
            [
                'id' => 1,
                'slug' => 'medical-research',
                'filter' => 'ai',
                'title' => 'Medical Image Research',
                'subtitle' => 'Freelance Project · CT Scan & Mammography',
                'category' => 'Freelance Project · CT Scan & Mammography',
                'summary' => 'Developed structured evaluation experiments for academic publication on CT Scan and Mammography datasets. Applied CLAHE contrast enhancement preprocessing and integrated Grad-CAM across ResNet-50 and InceptionV3 models.',
                'deliverables' => 'Python · TensorFlow/Keras · ResNet-50 · InceptionV3 · Explainable AI',
                'metrics' => [
                    ['value' => 'CT & Mammo', 'label' => 'Modalities'],
                    ['value' => '2 Models', 'label' => 'ResNet & Inception'],
                    ['value' => 'Explainable', 'label' => 'Grad-CAM Maps'],
                ],
            ],
            [
                'id' => 2,
                'slug' => 'silab',
                'filter' => 'web',
                'title' => 'Silab Face Recognition',
                'subtitle' => 'Intern Software Engineer · UNISSULA Lab',
                'category' => 'Intern Software Engineer · Computer Lab Informatics UNISSULA',
                'summary' => 'Developed a web-based attendance system integrating DeepFace AI facial recognition with application workflow logic. Collaborated on UI/UX, AI model integration, and database migrations for laboratory attendance needs.',
                'deliverables' => 'Python · DeepFace AI · Web UI/UX · Database Migrations',
                'metrics' => [
                    ['value' => 'DeepFace AI', 'label' => 'Face Verification'],
                    ['value' => "Mar–Jun '25", 'label' => 'Lab Internship'],
                    ['value' => 'Full-Stack', 'label' => 'Model + DB Sync'],
                ],
            ],
            [
                'id' => 3,
                'slug' => 'remindme',
                'filter' => 'web',
                'title' => 'RemindMe Student Planner',
                'subtitle' => 'Course Web Project · UI/UX & Database',
                'category' => 'Course Web Programming Project · Productivity App',
                'summary' => 'Designed and built a student planner web application featuring clean UI/UX, responsive sidebar navigation, and structured database migrations to organize coursework and academic schedules.',
                'deliverables' => 'UI/UX Design · Sidebar Architecture · Database Migration',
                'metrics' => [
                    ['value' => 'UI/UX', 'label' => 'Custom Interface'],
                    ['value' => 'Sidebar', 'label' => 'App Navigation'],
                    ['value' => 'DB Schema', 'label' => 'Clean Migrations'],
                ],
            ],
            [
                'id' => 4,
                'slug' => 'bertopic',
                'filter' => 'ai',
                'title' => 'BERTopic Venue Recommender',
                'subtitle' => 'Publication · IEEE / EECSI Conference 2024',
                'category' => 'Publication · International Conference EECSI (Sept 2024)',
                'summary' => "Co-authored 'Leveraging Transformer-Based Topic Modeling using BERTopic for Publication Venue Recommendation', applying transformer embeddings and topic clustering to match research manuscripts with relevant academic venues.",
                'deliverables' => 'BERTopic · Transformer NLP · Co-Authored Paper (EECSI 2024)',
                'metrics' => [
                    ['value' => 'BERTopic', 'label' => 'Topic Modeling'],
                    ['value' => 'EECSI 2024', 'label' => "Int'l Conference"],
                    ['value' => 'Sept 2024', 'label' => 'Published'],
                ],
            ],
            [
                'id' => 5,
                'slug' => 'cloud-backend',
                'filter' => 'web',
                'title' => 'Data Science & AWS Back-End',
                'subtitle' => 'Intelligo & IDCamp · ML & Cloud Stack',
                'category' => 'Training & Scholarship · Intelligo Indonesia & IDCamp',
                'summary' => 'Completed intensive hands-on training in machine learning and structured data analysis workflows (Intelligo Indonesia, Sept 2024), alongside JavaScript fundamentals, back-end application development, and AWS Cloud practitioner essentials (IDCamp, Sep–Dec 2024).',
                'deliverables' => 'Python · SQL · K-Means · JavaScript · Back-End · AWS Cloud',
                'metrics' => [
                    ['value' => 'Intelligo', 'label' => 'Data Science'],
                    ['value' => 'IDCamp', 'label' => 'Back-End Cohort'],
                    ['value' => 'AWS Cloud', 'label' => 'Cloud Essentials'],
                ],
            ],
        ];
    }

    /**
     * Experience, bootcamps, and leadership cards for the carousel.
     */
    public static function experiences(): array
    {
        return [
            [
                'org' => 'UNISSULA Lab',
                'role' => 'Intern Software Engineer · Mar–Jun 2025',
                'summary' => 'Developed a web-based attendance app with DeepFace AI facial recognition, model integration, and database migrations.',
                'logo' => 'images/logo-unissula.png',
                'logo_alt' => 'Logo UNISSULA',
            ],
            [
                'org' => 'Intelligo Indonesia',
                'role' => 'Data Science Bootcamp · Sep 2024',
                'summary' => 'Completed practical machine learning training covering data preprocessing, modeling, and structured analysis workflows.',
                'icon' => 'hex',
            ],
            [
                'org' => 'IDCamp Scholarship',
                'role' => 'Back-End Cohort · Sep–Dec 2024',
                'summary' => 'Completed structured modules in JavaScript fundamentals, back-end application engineering, and AWS Cloud essentials.',
                'icon' => 'grid',
            ],
            [
                'org' => 'BEM FTI UNISSULA',
                'role' => 'Foreign Affairs Staff · Oct–Dec 2024',
                'summary' => 'Coordinated Job Fair FTI 2024, Entrepreneur Class, FTI Sport Season, faculty safaris, and industry company visits.',
                'logo' => 'images/logo-unissula.png',
                'logo_alt' => 'Logo UNISSULA',
            ],
            [
                'org' => 'GARUDA UNISSULA',
                'role' => 'Head of Public Relations · 2022–2024',
                'summary' => 'Led public relations strategy and organized Garuda Care, comparative studies, and external organization visits.',
                'logo' => 'images/logo-unissula.png',
                'logo_alt' => 'Logo UNISSULA',
            ],
            [
                'org' => 'PMM Batch 3 & 4',
                'role' => 'Deputy Chief & LO · 2023–2024',
                'summary' => 'Managed student exchange coordination in South Kalimantan and Nusantara Module activities for PMM 4 UNISSULA.',
                'logo' => 'images/logo-ulm.png',
                'logo_alt' => 'Logo ULM',
            ],
        ];
    }

    /**
     * FAQ accordion items.
     */
    public static function faqs(): array
    {
        return [
            [
                'question' => 'What is your core specialization as a Software & AI Engineer?',
                'answer' => 'I focus on Applied Machine Learning, Computer Vision (ResNet-50, InceptionV3, YOLOv11, DeepFace AI), Explainable AI (Grad-CAM), and full-stack software engineering—translating analytical models into practical, user-ready applications.',
            ],
            [
                'question' => 'What programming languages and tools do you work with?',
                'answer' => 'Python, TensorFlow, Keras, OpenCV, SQL, JavaScript, React, PHP (CodeIgniter 4), Dart, Flutter, and HTML/CSS—alongside Google Colab, VS Code, Android Studio, Postman, Figma, and Git.',
            ],
            [
                'question' => 'What is your educational and research background?',
                'answer' => 'Informatics Engineering graduate from Sultan Agung Islamic University (GPA 3.52/4.00, KIP-College Scholar) with exchange studies at University of Lambung Mangkurat (GPA 3.39/4.00) and a co-authored EECSI 2024 paper on BERTopic venue recommendation.',
            ],
            [
                'question' => 'What languages and communication training have you completed?',
                'answer' => 'Native Indonesian and intermediate proficiency in English (reading, listening, and conversation), strengthened through Speak Up 1–3 (Mr. Bob Kampung Inggris) and Grammar for Writing (Rumah Miss June).',
            ],
            [
                'question' => 'Are you available for full-time roles or AI/web collaborations?',
                'answer' => 'Yes! I am open to full-time Software Engineer, AI/ML Engineer, or Data Analyst roles as well as freelance research and application projects. Reach me via WhatsApp (+62 8577 0149 657) or mohtaufikfb923@gmail.com.',
            ],
        ];
    }
}
