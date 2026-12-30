/**
 * Interactive System Architecture Explorer for Project Detail Modal
 * - Bespoke multi-stage pipelines for all built-in projects
 * - Auto-generated clean pipeline fallback for custom Admin Studio projects
 * - Clickable stage nodes with Input -> Output contract and engineering rationale
 */
(() => {
  const ARCH_CATALOG = {
    neurovision: {
      pattern: "Deep Learning + Explainable AI",
      stages: [
        {
          short: "Raw MRI",
          title: "Multi-Class Brain MRI Acquisition",
          tech: "OpenCV · NumPy",
          input: "Raw MRI Scan (Axial / Coronal / Sagittal)",
          output: "Resized 224×224 Normalized Image",
          detail:
            "Standardizes heterogeneous hospital MRI scans across 4 classes (Glioma, Meningioma, Pituitary, No Tumor) with skull-margin cropping and consistent intensity scaling.",
        },
        {
          short: "CLAHE Prep",
          title: "CLAHE Contrast Enhancement",
          tech: "OpenCV CLAHE",
          input: "Low-Contrast Grayscale MRI",
          output: "Local Contrast-Enhanced Tensor",
          detail:
            "Applies Contrast Limited Adaptive Histogram Equalization (clipLimit=2.0, tileGridSize=8×8) to sharpen soft-tissue tumor boundaries without amplifying background noise.",
        },
        {
          short: "ResNet-50",
          title: "ResNet-50 Transfer Learning Backbone",
          tech: "TensorFlow / Keras · ONNX",
          input: "224×224×3 Preprocessed Tensor",
          output: "7×7×2048 Feature Maps (conv5_block3_out)",
          detail:
            "Fine-tuned residual convolutional blocks preserve deep spatial semantics while preventing vanishing gradients, exported to ONNX for zero-server browser inference.",
        },
        {
          short: "4-Class Head",
          title: "Global Avg Pooling & Softmax Classifier",
          tech: "Dense + Dropout + Softmax",
          input: "2048-D Pooled Feature Vector",
          output: "Class Probabilities (4 Tumor Classes)",
          detail:
            "Produces calibrated probability distribution across all 4 classes with confidence scoring to support clinical triage decisions.",
        },
        {
          short: "Grad-CAM XAI",
          title: "Visual Explainability Overlay",
          tech: "Grad-CAM · Jet Colormap",
          input: "conv5_block3_out Gradients + Activations",
          output: "Spatial Attribution Heatmap Overlay",
          detail:
            "Backpropagates target-class gradients into the final convolutional layer to verify the network focuses on actual tumor pathology rather than dataset artifacts.",
        },
      ],
    },

    "medical-research": {
      pattern: "Comparative Medical CV Benchmark",
      stages: [
        {
          short: "CT & Mammo",
          title: "Multi-Modality Dataset Curation",
          tech: "Python · OpenCV",
          input: "CT Scan & Mammography Images",
          output: "Stratified Train / Val / Test Splits",
          detail:
            "Curates balanced experimental splits across two distinct medical imaging modalities to test cross-modality generalization rigorously.",
        },
        {
          short: "CLAHE + Aug",
          title: "CLAHE Preprocessing & Augmentation",
          tech: "CLAHE · Keras ImageData",
          input: "Raw Modality Scans",
          output: "Contrast-Enhanced Augmented Batches",
          detail:
            "Enhances subtle micro-calcifications and tissue density differences while applying clinically safe rotations and flips.",
        },
        {
          short: "Dual Models",
          title: "ResNet-50 vs InceptionV3 Benchmarking",
          tech: "TensorFlow / Keras",
          input: "Preprocessed Image Tensors",
          output: "Comparative Feature Representations",
          detail:
            "Evaluates residual skip connections (ResNet-50) against multi-scale inception kernels (InceptionV3) under identical hyperparameters.",
        },
        {
          short: "Evaluation",
          title: "Quantitative Publication Metrics",
          tech: "Scikit-Learn · Confusion Matrix",
          input: "Test Set Predictions",
          output: "Accuracy, Precision, Recall, F1 & AUC",
          detail:
            "Generates reproducible evaluation tables and error analyses suitable for peer-reviewed academic manuscript submission.",
        },
        {
          short: "Grad-CAM",
          title: "Qualitative XAI Verification",
          tech: "Grad-CAM Heatmaps",
          input: "Model Conv Feature Maps",
          output: "Side-by-Side Visual Interpretability",
          detail:
            "Compares spatial attention maps between ResNet-50 and InceptionV3 to validate diagnostic reliability on subtle lesions.",
        },
      ],
    },

    silab: {
      pattern: "Computer Vision + Full-Stack Web",
      stages: [
        {
          short: "Webcam Feed",
          title: "Lab Camera Capture",
          tech: "Browser MediaDevices API",
          input: "Live Student Face Frame",
          output: "Captured JPEG Frame Payload",
          detail:
            "Captures clear frontal face snapshots directly from the UNISSULA Informatics Lab check-in station with minimal latency.",
        },
        {
          short: "Face Detect",
          title: "Face Alignment & Cropping",
          tech: "OpenCV · DeepFace Detector",
          input: "Raw Camera Frame",
          output: "Aligned Face ROI Crop",
          detail:
            "Locates facial landmarks and normalizes lighting/angle before embedding extraction to reduce false rejections.",
        },
        {
          short: "DeepFace AI",
          title: "Facial Embedding & Verification",
          tech: "Python · DeepFace AI",
          input: "Aligned Face ROI + Registered Profiles",
          output: "Cosine Similarity Match Result",
          detail:
            "Computes deep facial embeddings and verifies identity against enrolled student vectors using a tuned verification threshold.",
        },
        {
          short: "App Workflow",
          title: "Attendance Rules & Validation",
          tech: "Web Back-End · REST API",
          input: "Verified Student ID + Lab Session",
          output: "Validated Check-In Record",
          detail:
            "Prevents duplicate check-ins, maps timestamps to active practicum schedules, and returns instant UI confirmation.",
        },
        {
          short: "DB Sync",
          title: "Structured Database Migrations",
          tech: "Relational SQL · Migrations",
          input: "Attendance & Lab Schedule Entities",
          output: "Auditable Lab Attendance Reports",
          detail:
            "Clean versioned schema migrations linking students, practicum classes, and verified attendance logs for lab administrators.",
        },
      ],
    },

    bertopic: {
      pattern: "Transformer NLP Pipeline (EECSI 2024)",
      stages: [
        {
          short: "Manuscript",
          title: "Title & Abstract Ingestion",
          tech: "Python · Text Cleaning",
          input: "Raw Research Title & Abstract",
          output: "Normalized Academic Corpus",
          detail:
            "Cleans academic stopwords, LaTeX artifacts, and punctuation while preserving domain-specific technical terminology.",
        },
        {
          short: "Embeddings",
          title: "Sentence-Transformer Encoding",
          tech: "BERT / Sentence-Transformers",
          input: "Cleaned Manuscript Text",
          output: "Dense Semantic Embedding Vectors",
          detail:
            "Captures contextual meaning beyond simple bag-of-words so semantically related research topics cluster together accurately.",
        },
        {
          short: "UMAP + Cluster",
          title: "Dimensionality Reduction & HDBSCAN",
          tech: "UMAP · HDBSCAN",
          input: "High-Dimensional Embeddings",
          output: "Coherent Density-Based Topic Clusters",
          detail:
            "Projects embeddings to lower dimensions while preserving local manifold structure, then discovers natural topic clusters without forcing K.",
        },
        {
          short: "c-TF-IDF",
          title: "Class-Based Topic Representation",
          tech: "BERTopic · c-TF-IDF",
          input: "Clustered Document Groups",
          output: "Representative Topic Keywords & Weights",
          detail:
            "Extracts the most discriminative technical keywords per cluster to make every topic human-interpretable.",
        },
        {
          short: "Venue Rank",
          title: "Publication Venue Recommendation",
          tech: "Cosine Similarity · EECSI 2024",
          input: "Manuscript Topic Vector + Venue Profiles",
          output: "Top-K Ranked Journals & Conferences",
          detail:
            "Matches incoming manuscripts against historical venue topic profiles to recommend the best-fit conferences and journals.",
        },
      ],
    },

    remindme: {
      pattern: "Full-Stack Productivity Web App",
      stages: [
        {
          short: "UI/UX System",
          title: "Clean Student Interface",
          tech: "Figma · HTML/CSS · JS",
          input: "Academic Workflow Requirements",
          output: "Responsive Task & Schedule Views",
          detail:
            "Designed around student daily routines so upcoming deadlines, exams, and course tasks are scannable at a glance.",
        },
        {
          short: "Sidebar Nav",
          title: "Modular Sidebar Architecture",
          tech: "Blade / Component Layout",
          input: "Multi-Section App Routes",
          output: "Fast Context Switching (Planner / Courses)",
          detail:
            "Persistent sidebar navigation keeps coursework, schedules, and task filters one click away across desktop and mobile.",
        },
        {
          short: "App Logic",
          title: "CRUD & Deadline State Engine",
          tech: "PHP · Validation Controllers",
          input: "Task & Course Form Requests",
          output: "Validated Persisted Operations",
          detail:
            "Handles task prioritization, completion states, and course grouping with strict server-side validation.",
        },
        {
          short: "DB Schema",
          title: "Normalized Relational Migrations",
          tech: "SQL · Schema Migrations",
          input: "Users, Courses & Tasks Relations",
          output: "Consistent Multi-Table Database",
          detail:
            "Clean foreign-key relationships and reproducible migrations make onboarding and schema evolution straightforward.",
        },
      ],
    },

    "cloud-backend": {
      pattern: "Data Science & Cloud Back-End",
      stages: [
        {
          short: "Data Prep",
          title: "Structured Data Ingestion & SQL",
          tech: "Python · Pandas · SQL",
          input: "Raw Tabular Business Datasets",
          output: "Cleaned Analytical Feature Tables",
          detail:
            "Handles missing values, outlier checks, feature scaling, and SQL aggregations for reliable downstream modeling.",
        },
        {
          short: "ML Modeling",
          title: "Clustering & Predictive Pipelines",
          tech: "Scikit-Learn · K-Means",
          input: "Normalized Feature Matrix",
          output: "Customer/Data Segments & Metrics",
          detail:
            "Applies unsupervised K-Means segmentation and elbow/silhouette validation completed during the Intelligo Indonesia bootcamp.",
        },
        {
          short: "Back-End API",
          title: "RESTful JavaScript Back-End",
          tech: "JavaScript · Node / REST",
          input: "Client HTTP Requests",
          output: "Structured JSON Responses",
          detail:
            "Implements clean routing, request validation, and modular service handlers built during the IDCamp Back-End cohort.",
        },
        {
          short: "AWS Cloud",
          title: "Cloud Practitioner Architecture",
          tech: "AWS Cloud Essentials",
          input: "Application & Data Workloads",
          output: "Scalable Cloud Deployment Design",
          detail:
            "Applies core AWS compute, storage, IAM security, and networking best practices for production-ready software.",
        },
      ],
    },
  };

  const buildFallbackArchitecture = (project) => {
    const isAi = project.filter === "ai";
    const stack = project.deliverables || (isAi ? "Python · ML Pipeline" : "Full-Stack Web · Database");
    if (isAi) {
      return {
        pattern: "Applied AI / ML Pipeline",
        stages: [
          {
            short: "Data Input",
            title: "Dataset Preparation & Cleaning",
            tech: stack,
            input: "Raw Domain Data",
            output: "Validated Feature Tensor",
            detail: `Prepares and normalizes input data tailored for ${project.title} to ensure consistent model generalization.`,
          },
          {
            short: "Model Core",
            title: "Model Training & Optimization",
            tech: stack,
            input: "Preprocessed Training Batches",
            output: "Evaluated Trained Weights",
            detail: project.summary || "Trains and benchmarks the core ML architecture for high accuracy and reliability.",
          },
          {
            short: "Evaluation",
            title: "Validation & Interpretability",
            tech: "Metrics & Analysis",
            input: "Hold-Out Test Predictions",
            output: "Verified Performance Report",
            detail: "Validates model outputs quantitatively and qualitatively before deployment.",
          },
          {
            short: "Delivery",
            title: "Application Integration",
            tech: stack,
            input: "Trained Model Artifacts",
            output: "User-Ready Inference Output",
            detail: "Wraps inference cleanly so end-users and stakeholders can interact with predictions seamlessly.",
          },
        ],
      };
    }

    return {
      pattern: "Full-Stack Web Architecture",
      stages: [
        {
          short: "Interface",
          title: "Responsive Frontend Layer",
          tech: stack,
          input: "User Interactions",
          output: "Validated UI Requests",
          detail: `Delivers a clean, responsive user experience for ${project.title} across desktop and mobile viewports.`,
        },
        {
          short: "App Logic",
          title: "Back-End Controllers & Services",
          tech: stack,
          input: "HTTP / API Payloads",
          output: "Business Logic & Validation",
          detail: project.summary || "Processes core application workflows with clean separation of concerns.",
        },
        {
          short: "Persistence",
          title: "Structured Database Layer",
          tech: "SQL / Migrations",
          input: "Validated Domain Entities",
          output: "Consistent Stored Records",
          detail: "Maintains data integrity, fast queries, and reproducible schema structure.",
        },
      ],
    };
  };

  const panel = document.getElementById("projectArchPanel");
  const flowTrack = document.getElementById("archFlowTrack");
  const patternBadge = document.getElementById("archPatternBadge");
  const nodeStep = document.getElementById("archNodeStep");
  const nodeTitle = document.getElementById("archNodeTitle");
  const nodeTech = document.getElementById("archNodeTech");
  const nodeInput = document.getElementById("archNodeInput");
  const nodeOutput = document.getElementById("archNodeOutput");
  const nodeDetail = document.getElementById("archNodeDetail");
  const tabBtns = document.querySelectorAll("[data-modal-tab]");
  const overviewPanel = document.getElementById("modalOverviewPanel");

  if (!panel || !flowTrack) return;

  let currentArch = null;
  let activeStageIndex = 0;

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const selectStage = (idx) => {
    if (!currentArch || !currentArch.stages[idx]) return;
    activeStageIndex = idx;
    const stage = currentArch.stages[idx];

    flowTrack.querySelectorAll(".arch-node").forEach((btn) => {
      const active = Number(btn.dataset.stageIdx) === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (nodeStep) nodeStep.textContent = `STAGE 0${idx + 1} / 0${currentArch.stages.length}`;
    if (nodeTitle) nodeTitle.textContent = stage.title;
    if (nodeTech) nodeTech.textContent = stage.tech;
    if (nodeInput) nodeInput.textContent = stage.input;
    if (nodeOutput) nodeOutput.textContent = stage.output;
    if (nodeDetail) nodeDetail.textContent = stage.detail;
  };

  const renderFlow = () => {
    if (!currentArch) return;
    if (patternBadge) patternBadge.textContent = currentArch.pattern;

    flowTrack.innerHTML = currentArch.stages
      .map((stage, i) => {
        const connector = i < currentArch.stages.length - 1 ? '<span class="arch-connector" aria-hidden="true">→</span>' : "";
        return `
          <button type="button" class="arch-node ${i === 0 ? "is-active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-stage-idx="${i}">
            <span class="arch-node-num">0${i + 1}</span>
            <strong>${escapeHtml(stage.short)}</strong>
          </button>
          ${connector}
        `;
      })
      .join("");

    selectStage(0);
  };

  const setActiveTab = (tabName) => {
    const isArch = tabName === "architecture";
    tabBtns.forEach((btn) => {
      const active = btn.dataset.modalTab === (isArch ? "architecture" : "overview");
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    overviewPanel?.classList.toggle("hidden", isArch);
    panel.classList.toggle("hidden", !isArch);
  };

  flowTrack.addEventListener("click", (e) => {
    const btn = e.target.closest(".arch-node");
    if (!btn) return;
    selectStage(Number(btn.dataset.stageIdx));
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => setActiveTab(btn.dataset.modalTab));
  });

  window.ProjectArchitecture = {
    load(project) {
      const slug = String(project?.slug || "").toLowerCase();
      currentArch = ARCH_CATALOG[slug] || buildFallbackArchitecture(project || {});
      renderFlow();
      setActiveTab("overview");
    },
    reset() {
      setActiveTab("overview");
    },
  };
})();
