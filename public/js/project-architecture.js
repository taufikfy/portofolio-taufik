/**
 * Interactive System Architecture & Animated ERD Explorer for Project Detail Modal
 * - Simple, clean ERD entity boxes with animated SVG data-flow connectors
 * - Responsive serpentine layout (zero text overflow on mobile 320px+ and desktop)
 * - Bespoke schemas for all 8 portfolio projects + clean automatic fallback
 */
(() => {
  const ARCH_CATALOG = {
    neurovision: {
      pattern: "Deep Learning · Browser ONNX + XAI",
      stages: [
        {
          tag: "IMG",
          entity: "mri_input",
          fields: ["PK scan_file", "JPG / PNG / WEBP"],
          rel: "1:1",
          title: "Multi-Class Brain MRI Acquisition",
          tech: "HTML5 Canvas · OpenCV Crop",
          input: "Raw MRI Scan (Axial / Coronal / Sagittal)",
          output: "Cropped 224×224 Brain Contour ROI",
          detail:
            "Standardizes heterogeneous MRI scans across 4 classes (Glioma, Meningioma, Pituitary, No Tumor) by cropping dark skull margins automatically.",
        },
        {
          tag: "PREP",
          entity: "clahe_tensor",
          fields: ["FK scan_file", "float32[1,224,224,3]"],
          rel: "1:1",
          title: "CLAHE Contrast Enhancement",
          tech: "CLAHE · Normalization",
          input: "Cropped Grayscale MRI Region",
          output: "Contrast-Enhanced RGB Tensor",
          detail:
            "Applies Contrast Limited Adaptive Histogram Equalization (clipLimit=2.0, tile=8×8) to sharpen soft-tissue tumor boundaries before inference.",
        },
        {
          tag: "AI",
          entity: "resnet50_onnx",
          fields: ["conv5_block3_out", "INT8 WebAssembly"],
          rel: "1:4",
          title: "ResNet-50 In-Browser Inference",
          tech: "TensorFlow / Keras · ONNX Runtime",
          input: "224×224×3 Preprocessed Tensor",
          output: "7×7×2048 Feature Maps + Logits",
          detail:
            "Fine-tuned ResNet-50 quantized to INT8 ONNX runs 100% client-side in WebAssembly with zero server latency and full patient privacy.",
        },
        {
          tag: "XAI",
          entity: "gradcam_result",
          fields: ["PK class_pred", "heatmap_alpha %"],
          rel: "OUT",
          title: "4-Class Softmax & Grad-CAM Heatmap",
          tech: "Grad-CAM · Jet Colormap",
          input: "Final Conv Gradients + Class Score",
          output: "Confidence Ring + Spatial Heatmap",
          detail:
            "Highlights exact tumor pathology regions via Grad-CAM so clinicians can inspect where the model focuses alongside all 4 class probabilities.",
        },
      ],
    },

    trezva: {
      pattern: "Multi-Branch Fintech · RLS + AI Audit",
      stages: [
        {
          tag: "AUTH",
          entity: "users_roles",
          fields: ["PK user_id", "role (Owner/Admin)"],
          rel: "1:N",
          title: "Multi-Branch Role Access & Isolation",
          tech: "React 19 · Supabase RLS",
          input: "Owner / Branch Operator Login",
          output: "Scoped Session & Branch Context",
          detail:
            "Separates central Owner treasury visibility from per-branch Admin operators so each loket only accesses its own wallets and cash drawer.",
        },
        {
          tag: "CORE",
          entity: "branches_wallets",
          fields: ["PK branch_id", "digital + cash_laci"],
          rel: "1:N",
          title: "Multi-Wallet & Cash Drawer Ledger",
          tech: "TypeScript · Atomic Accounting",
          input: "BRImo, EDC, DANA, SeaBank, Cash",
          output: "Real-Time Neraca Likuiditas",
          detail:
            "Enforces the core treasury invariant (Saldo Digital + Total Cash = Total Saldo Akhir) with real-time drop-cash and over-cash thresholds.",
        },
        {
          tag: "TX",
          entity: "transactions",
          fields: ["FK branch_id", "BRILink / PPOB / Mutasi"],
          rel: "N:1",
          title: "Transactions & Daily Closing Engine",
          tech: "React · Daily Archive + CSV",
          input: "Tarik Tunai, Transfer, Pulsa, Setor",
          output: "Profit/Loss Analytics & Thermal Receipt",
          detail:
            "Records agency fees, bank deductions, and side income atomically, rolling up into monthly/yearly profit charts and printable A4 reports.",
        },
        {
          tag: "AI",
          entity: "gemini_audit",
          fields: ["FK tx_anomalies", "Red Flag + Drop Plan"],
          rel: "OUT",
          title: "Gemini AI Command Center",
          tech: "Vercel Serverless · Gemini API",
          input: "Live Branch Balances & Anomaly Flags",
          output: "Fraud Audit & Drop-Cash Strategy",
          detail:
            "Detects duplicate transactions, abnormal fees, and >= Rp 5M red flags, then streams executive Indonesian liquidity guidance via Gemini AI.",
        },
      ],
    },

    pharmatrace: {
      pattern: "Supply Chain Graph · FastAPI + D3",
      stages: [
        {
          tag: "DATA",
          entity: "supply_records",
          fields: ["PK activity_id", "CSV / XLSX Ingest"],
          rel: "1:N",
          title: "Pharmaceutical Dataset Ingestion",
          tech: "FastAPI · OpenPyXL · CSV",
          input: "Uploaded CSV / Excel Supply Logs",
          output: "Normalized 5-Stage Activity Nodes",
          detail:
            "Parses pharmaceutical lifecycle batches (cost, revenue, lead time) cleanly via lightweight pure-Python serverless ingestion.",
        },
        {
          tag: "GRAPH",
          entity: "lifecycle_dag",
          fields: ["5 Core Stages", "weighted_edges"],
          rel: "1:N",
          title: "End-to-End Lifecycle Graph Model",
          tech: "Python Graph · REST API",
          input: "R&D → MFG → DIST → Sales → Post",
          output: "Aggregated Stage Nodes & Flows",
          detail:
            "Builds a directed acyclic supply chain topology aggregating cumulative cost, revenue, and lead-time metrics across all 5 stages.",
        },
        {
          tag: "RISK",
          entity: "anomaly_alerts",
          fields: ["FK stage_id", "severity + z_score"],
          rel: "1:N",
          title: "Automated Cost & Margin Risk Engine",
          tech: "Statistical Anomaly Detection",
          input: "Stage Cost, Lead-Time & Margin",
          output: "Prioritized High / Medium Alerts",
          detail:
            "Automatically flags abnormal cost spikes, delivery delays, and negative margin bottlenecks with risk scores per lifecycle stage.",
        },
        {
          tag: "UI",
          entity: "d3_explorer",
          fields: ["Interactive Zoom", "Stage Inspector"],
          rel: "OUT",
          title: "Interactive D3 Graph & Telemetry UI",
          tech: "React 18 · D3.js · Tailwind",
          input: "/api/graph + /api/alerts JSON",
          output: "Live Dashboard & Drill-Down View",
          detail:
            "Renders zoomable D3 stage topology, alert badges, and instant activity search across desktop and mobile viewports.",
        },
      ],
    },

    silab: {
      pattern: "Real-Time Biometrics · FaceNet + SQL",
      stages: [
        {
          tag: "CAM",
          entity: "kiosk_camera",
          fields: ["WebRTC Stream", "Blink Anti-Spoof"],
          rel: "1:1",
          title: "Live Lab Kiosk & Liveness Check",
          tech: "MediaDevices · EAR Blink Check",
          input: "Live Student Face Video Frame",
          output: "Liveness-Verified Frontal Snapshot",
          detail:
            "Runs in-browser eye-aspect-ratio blink verification to block photo/screen spoofing before capturing a face descriptor.",
        },
        {
          tag: "AI",
          entity: "face_vectors",
          fields: ["FK student_nim", "float[128] FaceNet"],
          rel: "N:1",
          title: "128-D FaceNet Embedding Matcher",
          tech: "face-api.js · Euclidean Distance",
          input: "Live Face Descriptor + Enrolled DB",
          output: "Verified Student Identity Match",
          detail:
            "Compares 128-dimensional facial embeddings against multi-angle enrolled student templates with configurable confidence threshold.",
        },
        {
          tag: "DB",
          entity: "students_faces",
          fields: ["PK nim", "name + 3-angle faces"],
          rel: "1:N",
          title: "Enrolled Student Registry",
          tech: "PHP 8.4 · Neon PostgreSQL",
          input: "Student Registration Form + Photos",
          output: "Normalized Student & Face Records",
          detail:
            "Stores student identities, multi-angle face samples, and lab rules inside an isolated PostgreSQL schema with CSRF protection.",
        },
        {
          tag: "LOG",
          entity: "attendance_logs",
          fields: ["FK nim", "check_in / check_out"],
          rel: "OUT",
          title: "Automated Check-In & Admin Recap",
          tech: "Admin Dashboard · CSV / Print",
          input: "Verified Match + Lab Start Time",
          output: "On-Time / Late Attendance Reports",
          detail:
            "Automatically toggles check-in vs check-out with cooldown guard, punctuality badges, and monthly printable admin recaps.",
        },
      ],
    },

    remindme: {
      pattern: "Academic SaaS · CI4 + Neon + Gemini",
      stages: [
        {
          tag: "AUTH",
          entity: "users_sessions",
          fields: ["PK id_user", "Neon DB Sessions"],
          rel: "1:N",
          title: "Stateless Serverless Auth & Demo",
          tech: "CodeIgniter 4 · NeonSessionHandler",
          input: "User Credentials or 1-Click Demo",
          output: "Authenticated Student Workspace",
          detail:
            "Persists PHP sessions inside Neon PostgreSQL so serverless Vercel instances stay logged in seamlessly across cold starts.",
        },
        {
          tag: "PLAN",
          entity: "courses_tasks",
          fields: ["FK id_user", "matkul + tugas + ujian"],
          rel: "1:N",
          title: "Courses, Schedules & Task Engine",
          tech: "CI4 Models · PostgreSQL Schema",
          input: "Lectures, Deadlines & Priorities",
          output: "Upcoming Deadlines & Priority Lists",
          detail:
            "Connects subjects, lecture/exam schedules, study notes, and priority to-do items with live completion sync.",
        },
        {
          tag: "TEAM",
          entity: "group_calendar",
          fields: ["FK id_user", "projects + meetings"],
          rel: "1:N",
          title: "Group Collaboration & Calendar Notes",
          tech: "AJAX JSON · Date-Range SQL",
          input: "Team Milestones, Meetings & Dates",
          output: "Shared Project Board & Calendar",
          detail:
            "Tracks group projects, meeting agendas, and interactive daily calendar notes synced via clean RESTful JSON endpoints.",
        },
        {
          tag: "AI",
          entity: "gemini_quickadd",
          fields: ["NLP Prompt", "Auto Multi-Entity"],
          rel: "OUT",
          title: "Gemini AI Natural-Language Quick-Add",
          tech: "Gemini 3.8 Flash · Structured JSON",
          input: "1-Sentence Indonesian Prompt",
          output: "Auto-Inserted Tasks, Meetings & Notes",
          detail:
            "Parses natural student sentences into structured tasks, study plans, and meetings and saves them directly into PostgreSQL.",
        },
      ],
    },

    bertopic: {
      pattern: "Transformer NLP · EECSI 2024 Paper",
      stages: [
        {
          tag: "TXT",
          entity: "manuscript_in",
          fields: ["PK paper_id", "title + abstract"],
          rel: "1:1",
          title: "Title & Abstract Preprocessing",
          tech: "Python · Academic Text Cleaning",
          input: "Raw Research Title & Abstract",
          output: "Normalized Academic Corpus",
          detail:
            "Strips LaTeX artifacts and noise while preserving technical domain terms across computer science and engineering papers.",
        },
        {
          tag: "VEC",
          entity: "bert_embeddings",
          fields: ["FK paper_id", "dense_vector[384]"],
          rel: "1:1",
          title: "Sentence-Transformer Encoding",
          tech: "BERT · Sentence-Transformers",
          input: "Cleaned Manuscript Text",
          output: "Contextual Semantic Embeddings",
          detail:
            "Encodes semantic meaning beyond keyword overlap so conceptually aligned papers project close together in vector space.",
        },
        {
          tag: "CLST",
          entity: "topic_clusters",
          fields: ["UMAP -> HDBSCAN", "c-TF-IDF keywords"],
          rel: "N:1",
          title: "UMAP + HDBSCAN & c-TF-IDF Topics",
          tech: "BERTopic · UMAP · HDBSCAN",
          input: "High-Dimensional Paper Vectors",
          output: "Interpretable Topic Profiles",
          detail:
            "Reduces embedding dimensionality, discovers natural density clusters, and extracts discriminative c-TF-IDF topic keywords.",
        },
        {
          tag: "OUT",
          entity: "venue_ranking",
          fields: ["FK topic_id", "Top-K Cosine Match"],
          rel: "OUT",
          title: "Publication Venue Recommender",
          tech: "Cosine Similarity · EECSI 2024",
          input: "Manuscript Vector + Venue Profiles",
          output: "Top-K Conferences & Journals",
          detail:
            "Ranks best-fit IEEE/Scopus conferences and journals by semantic topic alignment to speed up academic manuscript submission.",
        },
      ],
    },

    "medical-research": {
      pattern: "Comparative Medical CV Benchmark",
      stages: [
        {
          tag: "IMG",
          entity: "modality_data",
          fields: ["CT Scan + Mammo", "Stratified Splits"],
          rel: "1:N",
          title: "Multi-Modality Dataset Curation",
          tech: "Python · OpenCV · Stratified Split",
          input: "CT Scan & Mammography Cohorts",
          output: "Balanced Train / Val / Test Sets",
          detail:
            "Prepares leak-free stratified splits across two medical imaging modalities for reproducible academic benchmarking.",
        },
        {
          tag: "PREP",
          entity: "clahe_augment",
          fields: ["CLAHE Enhance", "Safe Flip / Rot"],
          rel: "1:1",
          title: "CLAHE & Clinical Augmentation",
          tech: "OpenCV CLAHE · Keras ImageData",
          input: "Raw Modality Scans",
          output: "Contrast-Enhanced Batches",
          detail:
            "Sharpens subtle micro-calcifications and tissue density boundaries while preserving diagnostic orientation integrity.",
        },
        {
          tag: "CNN",
          entity: "dual_backbones",
          fields: ["ResNet-50", "vs InceptionV3"],
          rel: "1:2",
          title: "ResNet-50 vs InceptionV3 Benchmark",
          tech: "TensorFlow / Keras Transfer Learning",
          input: "Preprocessed Image Tensors",
          output: "Controlled Model Checkpoints",
          detail:
            "Compares residual skip-connection backbones against multi-scale inception kernels under identical training protocols.",
        },
        {
          tag: "XAI",
          entity: "metrics_gradcam",
          fields: ["F1 / AUC Tables", "Grad-CAM Diff"],
          rel: "OUT",
          title: "Quantitative Metrics & Grad-CAM Audit",
          tech: "Scikit-Learn · Grad-CAM XAI",
          input: "Hold-Out Predictions + Conv Maps",
          output: "Publication Tables & Visual Maps",
          detail:
            "Produces confusion matrices, ROC-AUC benchmarks, and side-by-side Grad-CAM heatmaps for peer-reviewed publication.",
        },
      ],
    },

    "cloud-backend": {
      pattern: "Data Science & Cloud Back-End",
      stages: [
        {
          tag: "SQL",
          entity: "raw_datasets",
          fields: ["PK record_id", "SQL + Pandas ETL"],
          rel: "1:N",
          title: "Structured Data Ingestion & SQL",
          tech: "Python · Pandas · SQL",
          input: "Raw Tabular Business Datasets",
          output: "Cleaned Feature Tables",
          detail:
            "Performs missing-value imputation, outlier checks, scaling, and SQL aggregations for downstream ML pipelines.",
        },
        {
          tag: "ML",
          entity: "kmeans_segments",
          fields: ["K-Means + Elbow", "Silhouette Score"],
          rel: "1:N",
          title: "Unsupervised Clustering Pipeline",
          tech: "Scikit-Learn · K-Means",
          input: "Normalized Feature Matrix",
          output: "Actionable Customer Segments",
          detail:
            "Segments behavioral clusters with elbow and silhouette validation developed during the Intelligo Indonesia track.",
        },
        {
          tag: "API",
          entity: "rest_services",
          fields: ["Routes + Auth", "JSON Contracts"],
          rel: "1:N",
          title: "Modular JavaScript Back-End API",
          tech: "JavaScript · Node / REST",
          input: "Client HTTP Payloads",
          output: "Validated JSON Responses",
          detail:
            "Implements clean routing, request validation, and service controllers built during the IDCamp Back-End cohort.",
        },
        {
          tag: "CLD",
          entity: "aws_architecture",
          fields: ["IAM + Compute", "Cloud Storage"],
          rel: "OUT",
          title: "AWS Cloud Deployment Blueprint",
          tech: "AWS Cloud Essentials",
          input: "App & Data Workloads",
          output: "Scalable Production Topology",
          detail:
            "Applies AWS IAM least-privilege security, compute sizing, and storage patterns for reliable cloud deployment.",
        },
      ],
    },
  };

  const resolveCatalogKey = (project) => {
    const slug = String(project?.slug || "").toLowerCase();
    const title = String(project?.title || "").toLowerCase();
    if (ARCH_CATALOG[slug]) return slug;
    if (title.includes("neurovision")) return "neurovision";
    if (title.includes("trezva") || slug.includes("trezva")) return "trezva";
    if (title.includes("pharmatrace") || slug.includes("pharma")) return "pharmatrace";
    if (title.includes("silab") || slug.includes("silab")) return "silab";
    if (title.includes("remindme") || slug.includes("remind")) return "remindme";
    if (title.includes("bertopic") || slug.includes("bertopic")) return "bertopic";
    if (title.includes("medical") || title.includes("mammography")) return "medical-research";
    if (title.includes("cloud") || title.includes("aws")) return "cloud-backend";
    return null;
  };

  const buildFallbackArchitecture = (project) => {
    const isAi = project.filter === "ai";
    const stack = project.deliverables || (isAi ? "Python · ML Pipeline" : "Full-Stack Web · SQL");
    if (isAi) {
      return {
        pattern: "Applied AI / ML Pipeline",
        stages: [
          {
            tag: "DATA",
            entity: "domain_input",
            fields: ["PK sample_id", "Validated Tensor"],
            rel: "1:1",
            title: "Dataset Preparation & Cleaning",
            tech: stack,
            input: "Raw Domain Data",
            output: "Normalized Feature Tensor",
            detail: `Prepares and normalizes input data tailored for ${project.title || "this model"} for consistent generalization.`,
          },
          {
            tag: "AI",
            entity: "model_core",
            fields: ["Trained Weights", "Inference Graph"],
            rel: "1:1",
            title: "Model Training & Inference",
            tech: stack,
            input: "Preprocessed Feature Batches",
            output: "Predictions & Confidence",
            detail: project.summary || "Runs the core ML model with optimized inference and reproducible metrics.",
          },
          {
            tag: "EVAL",
            entity: "validation_xai",
            fields: ["Metrics Audit", "Explainability"],
            rel: "1:1",
            title: "Validation & Interpretability",
            tech: "Evaluation Suite",
            input: "Test Predictions",
            output: "Verified Quality Report",
            detail: "Validates model performance quantitatively and qualitatively before user delivery.",
          },
          {
            tag: "OUT",
            entity: "client_delivery",
            fields: ["Interactive UI", "REST / Browser"],
            rel: "OUT",
            title: "User-Ready Application Delivery",
            tech: stack,
            input: "Model Artifacts",
            output: "Interactive Live Output",
            detail: "Wraps predictions cleanly so users can inspect results seamlessly across desktop and mobile.",
          },
        ],
      };
    }

    return {
      pattern: "Full-Stack Web Architecture",
      stages: [
        {
          tag: "UI",
          entity: "client_views",
          fields: ["Responsive UI", "Form Validation"],
          rel: "1:N",
          title: "Responsive Frontend Layer",
          tech: stack,
          input: "User Interactions",
          output: "Validated HTTP Requests",
          detail: `Delivers a clean, responsive user interface for ${project.title || "this app"} on mobile and desktop.`,
        },
        {
          tag: "API",
          entity: "app_services",
          fields: ["Controllers", "Auth & Rules"],
          rel: "1:N",
          title: "Back-End Controllers & Logic",
          tech: stack,
          input: "HTTP / JSON Payloads",
          output: "Validated Domain Operations",
          detail: project.summary || "Processes core business workflows with clean separation of concerns.",
        },
        {
          tag: "DB",
          entity: "sql_database",
          fields: ["PK / FK Schema", "Migrations"],
          rel: "1:N",
          title: "Relational Database Layer",
          tech: "SQL · Schema Migrations",
          input: "Domain Entities",
          output: "Consistent Persisted Records",
          detail: "Maintains relational integrity, indexed queries, and reproducible migrations.",
        },
        {
          tag: "OUT",
          entity: "live_deploy",
          fields: ["Edge HTTPS", "CI/CD Sync"],
          rel: "OUT",
          title: "Production Deployment",
          tech: "Cloud Hosting",
          input: "Built App Artifacts",
          output: "Fast Live Web Endpoint",
          detail: "Deployed with automated CI/CD, HTTPS, and responsive edge caching.",
        },
      ],
    };
  };

  const panel = document.getElementById("projectArchPanel");
  const erdStage = document.getElementById("archErdStage");
  const erdSvg = document.getElementById("archErdSvg");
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

  if (!panel || !flowTrack || !erdStage || !erdSvg) return;

  let currentArch = null;
  let activeStageIndex = 0;

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Dynamically draw animated SVG ERD connectors linking node i -> node i+1
  const drawErdConnectors = () => {
    if (!currentArch || panel.classList.contains("hidden")) return;
    const stageRect = erdStage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const nodes = Array.from(flowTrack.querySelectorAll(".arch-erd-node"));
    const w = Math.round(stageRect.width);
    const h = Math.round(stageRect.height);

    erdSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    erdSvg.setAttribute("width", String(w));
    erdSvg.setAttribute("height", String(h));

    const parts = [];
    parts.push(`
      <defs>
        <marker id="erdArrowIdle" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-erd-arrow-idle" />
        </marker>
        <marker id="erdArrowActive" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-erd-arrow-active" />
        </marker>
      </defs>
    `);

    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i].getBoundingClientRect();
      const b = nodes[i + 1].getBoundingClientRect();

      const ax1 = a.left - stageRect.left;
      const ax2 = a.right - stageRect.left;
      const ay1 = a.top - stageRect.top;
      const ay2 = a.bottom - stageRect.top;
      const acx = (ax1 + ax2) / 2;
      const acy = (ay1 + ay2) / 2;

      const bx1 = b.left - stageRect.left;
      const bx2 = b.right - stageRect.left;
      const by1 = b.top - stageRect.top;
      const by2 = b.bottom - stageRect.top;
      const bcx = (bx1 + bx2) / 2;
      const bcy = (by1 + by2) / 2;

      const sameRow = Math.abs(acy - bcy) < 28;
      let d = "";
      let lx = 0;
      let ly = 0;
      let sx = 0;
      let sy = 0;

      if (sameRow && bx1 >= ax2 - 4) {
        // Left -> Right horizontal connector
        sx = ax2 + 2;
        sy = acy;
        const ex = bx1 - 4;
        const ey = bcy;
        const mid = (sx + ex) / 2;
        d = `M ${sx} ${sy} C ${mid} ${sy}, ${mid} ${ey}, ${ex} ${ey}`;
        lx = mid;
        ly = (sy + ey) / 2 - 12;
      } else if (sameRow && ax1 >= bx2 - 4) {
        // Right -> Left horizontal connector (serpentine row 2)
        sx = ax1 - 2;
        sy = acy;
        const ex = bx2 + 4;
        const ey = bcy;
        const mid = (sx + ex) / 2;
        d = `M ${sx} ${sy} C ${mid} ${sy}, ${mid} ${ey}, ${ex} ${ey}`;
        lx = mid;
        ly = (sy + ey) / 2 - 12;
      } else {
        // Row-to-row smooth orthogonal/S-curve drop from bottom of A to top of B
        sx = acx;
        sy = ay2 + 2;
        const ex = bcx;
        const ey = by1 - 4;
        const midY = (sy + ey) / 2;
        d = `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
        lx = (sx + ex) / 2;
        ly = midY - 6;
      }

      const isActiveEdge = i === activeStageIndex || i + 1 === activeStageIndex;
      const relText = currentArch.stages[i]?.rel || "1:N";
      const pathId = `erdPath_${i}`;

      parts.push(`
        <g class="arch-erd-edge ${isActiveEdge ? "is-active" : ""}">
          <path class="arch-erd-line-bg" d="${d}" />
          <path id="${pathId}" class="arch-erd-line-flow" d="${d}" marker-end="url(#${isActiveEdge ? "erdArrowActive" : "erdArrowIdle"})" />
          <circle class="arch-erd-start-dot" cx="${sx}" cy="${sy}" r="3" />
          <circle class="arch-erd-pulse-dot" r="${isActiveEdge ? "3.2" : "2.4"}">
            <animateMotion dur="${isActiveEdge ? "1.6s" : "2.5s"}" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1">
              <mpath href="#${pathId}" />
            </animateMotion>
          </circle>
          ${relText && relText !== "OUT" ? `
            <rect class="arch-erd-rel-bg" x="${lx - 11}" y="${ly - 6.5}" width="22" height="13" rx="6.5" />
            <text class="arch-erd-rel-txt" x="${lx}" y="${ly + 2.8}" text-anchor="middle">${escapeHtml(relText)}</text>
          ` : ""}
        </g>
      `);
    }

    erdSvg.innerHTML = parts.join("");
  };

  const selectStage = (idx) => {
    if (!currentArch || !currentArch.stages[idx]) return;
    activeStageIndex = idx;
    const stage = currentArch.stages[idx];

    flowTrack.querySelectorAll(".arch-erd-node").forEach((btn) => {
      const active = Number(btn.dataset.stageIdx) === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (nodeStep) nodeStep.textContent = `${stage.tag || "NODE"} · ${stage.entity}`;
    if (nodeTitle) nodeTitle.textContent = stage.title;
    if (nodeTech) nodeTech.textContent = stage.tech;
    if (nodeInput) nodeInput.textContent = stage.input;
    if (nodeOutput) nodeOutput.textContent = stage.output;
    if (nodeDetail) nodeDetail.textContent = stage.detail;

    window.requestAnimationFrame(drawErdConnectors);
  };

  const renderFlow = () => {
    if (!currentArch) return;
    if (patternBadge) patternBadge.textContent = currentArch.pattern;

    flowTrack.innerHTML = currentArch.stages
      .map((stage, i) => {
        const fieldsHtml = (stage.fields || [])
          .slice(0, 2)
          .map((f) => `<span class="arch-erd-field">${escapeHtml(f)}</span>`)
          .join("");
        return `
          <button
            type="button"
            class="arch-erd-node ${i === 0 ? "is-active" : ""}"
            role="tab"
            aria-selected="${i === 0 ? "true" : "false"}"
            data-stage-idx="${i}"
          >
            <span class="arch-erd-node-head">
              <span class="arch-erd-tag">${escapeHtml(stage.tag || "NODE")}</span>
              <strong class="arch-erd-entity">${escapeHtml(stage.entity || stage.short)}</strong>
            </span>
            <span class="arch-erd-fields">${fieldsHtml}</span>
          </button>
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
    if (isArch) {
      window.requestAnimationFrame(() => {
        drawErdConnectors();
        window.setTimeout(drawErdConnectors, 120);
      });
    }
  };

  flowTrack.addEventListener("click", (e) => {
    const btn = e.target.closest(".arch-erd-node");
    if (!btn) return;
    selectStage(Number(btn.dataset.stageIdx));
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => setActiveTab(btn.dataset.modalTab));
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      if (!panel.classList.contains("hidden")) {
        drawErdConnectors();
      }
    }).observe(erdStage);
  }
  window.addEventListener("resize", drawErdConnectors, { passive: true });

  window.ProjectArchitecture = {
    load(project) {
      const key = resolveCatalogKey(project);
      currentArch = key ? ARCH_CATALOG[key] : buildFallbackArchitecture(project || {});
      renderFlow();
      setActiveTab("overview");
    },
    reset() {
      setActiveTab("overview");
    },
  };
})();
