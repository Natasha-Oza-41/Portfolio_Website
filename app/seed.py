"""Seed the database with real portfolio data on first run."""
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models.db_models import Portfolio, Project, Certificate, Education, Skill, Service, Theme, SectionConfig

DEFAULT_SECTIONS = [
    ("hero",         "Hero",         "🏠", False, 1),
    ("about",        "About",        "👤", False, 2),
    ("skills",       "Skills",       "⚡", True,  3),
    ("projects",     "Projects",     "💼", True,  4),
    ("certificates", "Certificates", "🎓", True,  5),
    ("education",    "Education",    "📚", True,  6),
    ("services",     "Services",     "🛠️",  True,  7),
    ("gallery",      "Gallery",      "📷", True,  8),
    ("contact",      "Contact",      "📬", False, 9),
]


async def seed_sections(db):
    """Seed section config if not already present (runs on every startup)."""
    existing = (await db.execute(select(SectionConfig))).scalars().first()
    if existing:
        return
    for key, label, icon, deletable, order in DEFAULT_SECTIONS:
        db.add(SectionConfig(
            section_key=key, label=label, icon=icon,
            visible=True, order=order, deletable=deletable, deleted=False,
        ))
    await db.commit()


async def seed_db():
    async with AsyncSessionLocal() as db:
        # Always ensure sections exist (safe to run every time)
        await seed_sections(db)

        existing = (await db.execute(select(Portfolio))).scalars().first()
        if existing:
            return

        # ── Portfolio ─────────────────────────────────────────────────────────
        portfolio = Portfolio(
            name="Natasha Shyamsundar Oza",
            title="Agentic AI / ML Developer",
            tagline="Building Intelligent Systems That Think, Decide, and Act.",
            bio=(
                "I am an Agentic AI / ML Developer focused on building intelligent systems "
                "that go beyond static prompts and operate as structured decision-making agents. "
                "My work centers on LLM architectures, RAG pipelines, and modular AI systems "
                "designed for reliability and real-world deployment. I build systems that "
                "prioritize reasoning, safety, and extensibility rather than surface-level automation."
            ),
            email="natashaoza04@gmail.com",
            phone="8956665800",
            location="Pune, India",
            github="https://github.com/Natasha-Oza-41",
            linkedin="https://www.linkedin.com/in/natasha-oza-156423248/",
            twitter="",
            website="",
            profile_photo="",
            resume_path="",
            years_experience=0,   # Fresher — renders as "Fresher" in UI
            projects_count=4,
            clients_count=5,
            role_titles=[
                "Agentic AI Developer",
                "LLM Engineer",
                "Machine Learning Engineer",
                "RAG Systems Builder",
                "AI Systems Architect",
            ],
        )
        db.add(portfolio)

        # ── Skills ────────────────────────────────────────────────────────────
        skills_data = [
            # Languages
            ("Python",          "Languages",  85, "🐍"),
            ("SQL",             "Languages",  70, "🗄️"),
            ("JavaScript",      "Languages",  60, "🟨"),
            # Frameworks
            ("LangChain",       "Frameworks", 75, "🔗"),
            ("FastAPI",         "Frameworks", 70, "⚡"),
            ("Streamlit",       "Frameworks", 80, "🎈"),
            ("React",           "Frameworks", 55, "⚛️"),
            # Tools
            ("Git & GitHub",    "Tools",      80, "🐙"),
            ("Docker",          "Tools",      60, "🐳"),
            ("VS Code",         "Tools",      90, "💻"),
            ("Postman",         "Tools",      75, "📮"),
            ("Ollama",          "Tools",      70, "🦙"),
            # AI & ML
            ("LLM Architecture",              "AI & ML", 80, "🧠"),
            ("RAG Systems",                   "AI & ML", 80, "📚"),
            ("Prompt Engineering",            "AI & ML", 85, "✍️"),
            ("Vector Databases",              "AI & ML", 75, "🗂️"),
            ("Embeddings & Similarity Search","AI & ML", 80, "🔍"),
            ("NLP Fundamentals",              "AI & ML", 75, "💬"),
            ("ML Fundamentals",               "AI & ML", 70, "📊"),
            ("Agentic Workflows",             "AI & ML", 75, "🤖"),
        ]
        for name, category, level, icon in skills_data:
            db.add(Skill(name=name, category=category, level=level, icon=icon))

        # ── Projects ──────────────────────────────────────────────────────────
        projects_data = [
            {
                "title": "Modular Legal Document Generator",
                "description": (
                    "Modular AI system that generates structured legal documents "
                    "through controlled conversation pipelines. Uses LLM-driven slot-filling "
                    "to extract user intent and produce schema-validated legal outputs."
                ),
                "tech_stack": ["Python", "LangChain", "FastAPI", "LLM", "Prompt Engineering"],
                "github_url": "https://github.com/Natasha-Oza-41/modular-legal-document-generator",
                "live_url": "",
                "video_url": "",
                "featured": True,
                "order": 1,
            },
            {
                "title": "MindEase — AI Mental Health Chatbot",
                "description": (
                    "Safety-first AI chatbot providing structured psychoeducation and emotional "
                    "support. Built with RAG architecture, crisis detection (runs before LLM), "
                    "local LLMs via Ollama, and ChromaDB for semantic retrieval."
                ),
                "tech_stack": ["Python", "FastAPI", "ChromaDB", "Ollama", "RAG", "sentence-transformers"],
                "github_url": "https://github.com/Natasha-Oza-41/MindEase---Mental-Health-Chatbot",
                "live_url": "",
                "video_url": "",
                "featured": True,
                "order": 2,
            },
            {
                "title": "AI Conversational Legal Intake System",
                "description": (
                    "Structured dialogue system that conducts multi-turn conversations and converts "
                    "user responses into validated, schema-ready JSON. Designed for legal intake "
                    "workflows with type enforcement and completeness checking."
                ),
                "tech_stack": ["Python", "LLM", "JSON Schema", "FastAPI", "Pydantic"],
                "github_url": "",
                "live_url": "",
                "video_url": "",
                "featured": True,
                "order": 3,
            },
            {
                "title": "Movie Recommendation System",
                "description": (
                    "Content-based NLP recommendation engine using TF-IDF vectorisation and "
                    "cosine similarity to surface relevant movies from metadata. Clean "
                    "Streamlit UI for interactive recommendations."
                ),
                "tech_stack": ["Python", "scikit-learn", "TF-IDF", "NLP", "Streamlit", "pandas"],
                "github_url": "",
                "live_url": "",
                "video_url": "",
                "featured": False,
                "order": 4,
            },
        ]
        for p in projects_data:
            db.add(Project(**p))

        # ── Education ─────────────────────────────────────────────────────────
        db.add(Education(
            degree="B.E. in Information Technology",
            institution="International Institute of Technology",
            year_start=2021,
            year_end=2025,
            grade="9.45 CGPA",
            description=(
                "Four-year undergraduate program with focus on software engineering, "
                "data structures, machine learning, and AI systems. Final year project "
                "on Agentic AI and LLM-based document generation pipelines."
            ),
            marksheet_path="",
        ))
        db.add(Education(
            degree="Higher Secondary Certificate (HSC) — Science",
            institution="Maharashtra State Board",
            year_start=2019,
            year_end=2021,
            grade="93%",
            description=(
                "Science stream with Mathematics, Physics, Chemistry, and Computer Science."
            ),
            marksheet_path="",
        ))

        # ── Certificates (intentionally empty — message shown in UI) ──────────
        # No certificates added. The frontend displays a custom message instead.

        # ── Services ──────────────────────────────────────────────────────────
        services_data = [
            {
                "title": "LLM Chatbot Development",
                "description": (
                    "Custom AI chatbots built on LLM foundations with structured conversation "
                    "pipelines, safety layers, and context-aware responses. From prototype to "
                    "deployable FastAPI service."
                ),
                "price_label": "Starting at ₹15,000",
                "icon": "🤖",
                "features": [
                    "Custom LLM integration (OpenAI / Ollama / local)",
                    "Structured conversation flow design",
                    "Safety & fallback handling",
                    "REST API with FastAPI",
                    "Frontend integration support",
                ],
                "featured": True,
            },
            {
                "title": "RAG Systems",
                "description": (
                    "Production-grade Retrieval-Augmented Generation pipelines. "
                    "Document ingestion, semantic chunking, vector storage, and grounded "
                    "LLM responses — built for reliability and accuracy."
                ),
                "price_label": "Starting at ₹20,000",
                "icon": "📚",
                "features": [
                    "Document ingestion & preprocessing",
                    "Semantic chunking & embedding",
                    "Vector DB setup (ChromaDB / Pinecone)",
                    "Grounded retrieval pipeline",
                    "Hallucination reduction strategies",
                ],
                "featured": True,
            },
            {
                "title": "AI Workflow Automation",
                "description": (
                    "Agentic systems that automate multi-step decision workflows using "
                    "LLMs. Structured output parsing, tool use, and modular pipeline "
                    "design for repeatable business processes."
                ),
                "price_label": "Starting at ₹18,000",
                "icon": "⚙️",
                "features": [
                    "Multi-step agentic pipeline design",
                    "Structured JSON / schema output",
                    "LangChain agent integration",
                    "API & webhook connectors",
                    "Logging & observability",
                ],
                "featured": False,
            },
            {
                "title": "ML Recommendation Systems",
                "description": (
                    "Content-based and collaborative filtering recommendation engines "
                    "tailored to your dataset. Clean API layer and optional Streamlit "
                    "dashboard for easy exploration."
                ),
                "price_label": "Starting at ₹12,000",
                "icon": "🎯",
                "features": [
                    "Data preprocessing & EDA",
                    "TF-IDF / cosine similarity pipeline",
                    "Collaborative filtering (optional)",
                    "REST API for predictions",
                    "Streamlit demo dashboard",
                ],
                "featured": False,
            },
        ]
        for s in services_data:
            db.add(Service(**s))

        # ── Default Theme ─────────────────────────────────────────────────────
        db.add(Theme(
            id=1,
            template="beige",
            color_bg="#faf7f2",
            color_bg_soft="#f0e8da",
            color_primary="#7c5c3a",
            color_accent="#b5845a",
            color_text="#2d1f14",
            color_muted="#8b7265",
            color_border="#ddd0c2",
            font_heading="Inter",
            font_body="Inter",
            card_radius="14px",
            card_style="glass",
        ))

        await db.commit()
