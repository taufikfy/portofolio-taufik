/**
 * Modular Knowledge Base for "Ask Taufik" AI Assistant
 * Edit this file to update profile context or wire into your FastAPI / Gemini backend.
 */
window.TAUFIK_KNOWLEDGE_BASE = {
  // Set this to your FastAPI / Gemini proxy endpoint when ready (e.g. "http://127.0.0.1:8001/api/chat").
  // Leave as null to use the built-in realistic client-side mock responder.
  apiEndpoint: null,

  profile: {
    name: "Moh. Taufik Febriansah",
    shortName: "Taufik",
    role: "Software & AI Engineer",
    location: "Semarang, Indonesia",
    email: "mohtaufikfb923@gmail.com",
    whatsapp: "+62 8577 0149 657",
    linkedin: "https://www.linkedin.com/in/taufikfy",
    availability: "Open to full-time Software Engineer, AI/ML Engineer, Data Analyst roles & freelance collaborations.",
  },

  education: [
    {
      institution: "Sultan Agung Islamic University (UNISSULA)",
      degree: "B.Sc. Informatics Engineering",
      gpa: "3.52 / 4.00",
      honors: "KIP-College Scholarship Recipient",
    },
    {
      institution: "University of Lambung Mangkurat (ULM)",
      degree: "National Student Exchange (PMM)",
      gpa: "3.39 / 4.00",
      honors: "Deputy Chief & Liaison Officer (PMM Batch 3 & 4)",
    },
  ],

  quickPrompts: [
    "Project AI terbaik?",
    "Tech stack utama?",
    "Pengalaman magang?",
  ],

  techStack: {
    aiMl: [
      "Python", "TensorFlow", "Keras", "PyTorch", "Scikit-Learn", "OpenCV",
      "CNN", "ResNet-50", "InceptionV3", "YOLOv11", "DeepFace AI",
      "CLAHE", "Grad-CAM", "Explainable AI", "XAI", "Computer Vision",
      "BERTopic", "NLP", "IndoBART", "LoRA", "K-Means", "Machine Learning", "Deep Learning",
    ],
    backend: [
      "Laravel", "PHP", "FastAPI", "CodeIgniter 4", "REST API",
      "PostgreSQL", "MySQL", "MariaDB", "SQL Server", "SQL", "AWS",
    ],
    frontend: [
      "JavaScript", "React", "React.js", "Next.js", "Vue.js", "Livewire",
      "Blade", "Tailwind CSS", "Bootstrap", "HTML", "CSS", "Flutter", "Dart", "Figma",
    ],
    tools: [
      "Git", "GitHub", "Google Colab", "Postman", "VS Code", "Android Studio",
    ],
  },

  projects: [
    {
      title: "NeuroVision AI",
      type: "Undergraduate Thesis · Applied AI & XAI",
      stack: ["Python", "TensorFlow", "Keras", "OpenCV", "ResNet-50", "CLAHE", "Grad-CAM"],
      highlight: "End-to-end multi-class brain tumor MRI classification pipeline with CLAHE contrast enhancement and Grad-CAM visual explainability.",
    },
    {
      title: "Medical Image Research (CT Scan & Mammography)",
      type: "Freelance AI Research",
      stack: ["Python", "TensorFlow", "ResNet-50", "InceptionV3", "CLAHE", "Grad-CAM"],
      highlight: "Structured evaluation experiments across CT Scan and Mammography modalities for academic publication.",
    },
    {
      title: "Silab Face Recognition Attendance",
      type: "Internship · UNISSULA Informatics Lab",
      stack: ["Python", "DeepFace AI", "Full-Stack Web", "Database Migrations", "UI/UX"],
      highlight: "Automated web-based lab attendance system integrating DeepFace AI facial verification with database workflow logic.",
    },
    {
      title: "BERTopic Venue Recommender (EECSI 2024)",
      type: "International Conference Publication",
      stack: ["Python", "BERTopic", "Transformer NLP", "Topic Modeling"],
      highlight: "Co-authored international conference paper at EECSI (Sept 2024) matching manuscripts with academic publication venues.",
    },
    {
      title: "RemindMe Student Planner",
      type: "Full-Stack Web Application",
      stack: ["PHP", "Laravel", "JavaScript", "SQL", "UI/UX"],
      highlight: "Student productivity web app with clean sidebar navigation and structured database migrations.",
    },
    {
      title: "Data Science & AWS Back-End Tracks",
      type: "Intelligo Indonesia & IDCamp Scholarship",
      stack: ["Python", "SQL", "K-Means", "JavaScript", "Back-End", "AWS Cloud"],
      highlight: "Hands-on machine learning workflows, structured data analysis, JavaScript back-end APIs, and AWS Cloud essentials.",
    },
  ],

  experiences: [
    {
      org: "UNISSULA Informatics Lab",
      role: "Intern Software Engineer (Mar–Jun 2025)",
      highlight: "Built Silab web-based attendance application with DeepFace AI facial recognition, model integration, UI/UX, and DB migrations.",
    },
    {
      org: "Intelligo Indonesia",
      role: "Data Science Bootcamp (Sep 2024)",
      highlight: "Practical machine learning training in preprocessing, modeling, and structured data workflows.",
    },
    {
      org: "IDCamp Scholarship",
      role: "Back-End Cohort (Sep–Dec 2024)",
      highlight: "JavaScript fundamentals, back-end application engineering, and AWS Cloud practitioner essentials.",
    },
    {
      org: "Leadership (BEM FTI, GARUDA UNISSULA, PMM 3 & 4)",
      role: "Foreign Affairs, Head of PR, Deputy Chief & LO (2022–2024)",
      highlight: "Led external partnerships, Job Fair FTI 2024, PR strategy, and national student exchange coordination.",
    },
  ],

  sampleJobDescription:
    "We are looking for a Junior AI / Full-Stack Software Engineer proficient in Python, TensorFlow or PyTorch, Computer Vision (OpenCV), FastAPI or Laravel/PHP, SQL/PostgreSQL, and modern frontend (JavaScript/React). Experience deploying ML models into web applications and Git workflow is a strong plus.",

  systemPrompt:
    "You are 'Ask Taufik', a concise, friendly AI portfolio assistant representing Moh. Taufik Febriansah (Software & AI Engineer, UNISSULA GPA 3.52). Answer accurately based only on his profile, projects, skills, and experience. In recruiter mode, evaluate fit honestly against the pasted Job Description.",
};
