from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Header, Query, Response
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import jwt
import bcrypt
import requests

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'fallback_secret')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'admin@olabisi.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')

# Object Storage
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
APP_NAME = "olabisi-portfolio"
storage_key = None

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ─── Storage Helpers ───
def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    key = init_storage()
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# ─── Auth Helpers ───
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    return jwt.encode({"user_id": user_id, "email": email}, JWT_SECRET, algorithm="HS256")

async def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ─── Models ───
class LoginRequest(BaseModel):
    email: str
    password: str

class ProjectCreate(BaseModel):
    title: str
    description: str
    thumbnail: str = ""
    category: str = ""
    tags: List[str] = []
    case_study: dict = {}
    prototype_link: str = ""
    images: List[str] = []
    featured: bool = False
    order: int = 0
    target_users: str = ""
    project_goal: str = ""
    user_flow: dict = {}
    wireframes: List[str] = []
    edge_cases: List[dict] = []
    key_screens: List[dict] = []
    custom_sections: List[dict] = []

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    thumbnail: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    case_study: Optional[dict] = None
    prototype_link: Optional[str] = None
    images: Optional[List[str]] = None
    featured: Optional[bool] = None
    order: Optional[int] = None
    target_users: Optional[str] = None
    project_goal: Optional[str] = None
    user_flow: Optional[dict] = None
    wireframes: Optional[List[str]] = None
    edge_cases: Optional[List[dict]] = None
    key_screens: Optional[List[dict]] = None
    custom_sections: Optional[List[dict]] = None

class AboutUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    tagline: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None
    skills: Optional[List[dict]] = None
    tools: Optional[List[str]] = None
    how_i_work: Optional[List[dict]] = None
    cv_file: Optional[str] = None
    availability: Optional[str] = None
    social_links: Optional[dict] = None

class ContactUpdate(BaseModel):
    headline: Optional[str] = None
    subtext: Optional[str] = None
    email: Optional[str] = None
    linkedin: Optional[str] = None
    twitter: Optional[str] = None
    dribbble: Optional[str] = None
    behance: Optional[str] = None

class HomeUpdate(BaseModel):
    hero_name: Optional[str] = None
    hero_title: Optional[str] = None
    hero_tagline: Optional[str] = None
    hero_cta_text: Optional[str] = None
    hero_cta_secondary: Optional[str] = None
    intro_text: Optional[str] = None
    skills_preview: Optional[List[str]] = None
    featured_project_ids: Optional[List[str]] = None

class SiteSettingsUpdate(BaseModel):
    site_title: Optional[str] = None
    meta_description: Optional[str] = None
    seo_keywords: Optional[str] = None
    favicon: Optional[str] = None
    logo: Optional[str] = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

# ─── Seed Data ───
async def seed_data():
    admin = await db.users.find_one({"email": ADMIN_EMAIL}, {"_id": 0})
    if not admin:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": ADMIN_EMAIL,
            "password": hash_password(ADMIN_PASSWORD),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info("Admin user seeded")

    about = await db.about.find_one({}, {"_id": 0})
    if not about:
        await db.about.insert_one({
            "name": "Olabisi Alabi",
            "role": "UI/UX Designer",
            "tagline": "Crafting digital experiences that matter",
            "bio": "I'm Olabisi Alabi, a UI/UX Designer with 5+ years of experience crafting digital products that bridge the gap between user needs and business goals. I specialize in creating intuitive, visually compelling interfaces for web and mobile applications.",
            "profile_image": "https://images.unsplash.com/photo-1759926967575-e3254dc7d531?crop=entropy&cs=srgb&fm=jpg&q=85",
            "skills": [
                {"name": "UI Design", "level": 95},
                {"name": "UX Research", "level": 90},
                {"name": "Prototyping", "level": 92},
                {"name": "Design Systems", "level": 88},
                {"name": "Figma", "level": 96},
                {"name": "Framer", "level": 85},
                {"name": "User Testing", "level": 87},
                {"name": "Interaction Design", "level": 91}
            ],
            "tools": ["Figma", "Framer", "Adobe XD", "Sketch", "Miro", "Notion", "After Effects", "Principle"],
            "how_i_work": [
                {"step": "1", "title": "Discover", "description": "Deep dive into user research, stakeholder interviews, and competitive analysis to understand the problem space."},
                {"step": "2", "title": "Design", "description": "Create wireframes, prototypes, and high-fidelity designs through iterative cycles of testing and refinement."},
                {"step": "3", "title": "Deliver", "description": "Hand off pixel-perfect designs with detailed specs, animations, and a comprehensive design system."}
            ],
            "cv_file": "",
            "availability": "Open to freelance and full-time opportunities",
            "social_links": {
                "linkedin": "https://linkedin.com/in/olabisialabi",
                "twitter": "https://twitter.com/olabisialabi",
                "dribbble": "https://dribbble.com/olabisialabi",
                "behance": ""
            }
        })
        logger.info("About data seeded")

    contact = await db.contact.find_one({}, {"_id": 0})
    if not contact:
        await db.contact.insert_one({
            "headline": "Let's work together.",
            "subtext": "Have a project in mind? I'd love to hear about it. Reach out and let's create something exceptional.",
            "email": "hello@olabisi.design",
            "linkedin": "https://linkedin.com/in/olabisialabi",
            "twitter": "https://twitter.com/olabisialabi",
            "dribbble": "https://dribbble.com/olabisialabi",
            "behance": ""
        })
        logger.info("Contact data seeded")

    home = await db.home_settings.find_one({}, {"_id": 0})
    if not home:
        await db.home_settings.insert_one({
            "hero_name": "Olabisi Alabi",
            "hero_title": "UI/UX Designer",
            "hero_tagline": "Crafting digital experiences that bridge the gap between user needs and business goals. Focused on clarity, delight, and impact.",
            "hero_cta_text": "View Projects",
            "hero_cta_secondary": "Get in Touch",
            "intro_text": "With 5+ years in product design, I focus on creating interfaces that are both beautiful and functional. Every pixel serves a purpose.",
            "skills_preview": ["UI Design", "UX Research", "Prototyping", "Design Systems"],
            "featured_project_ids": []
        })
        logger.info("Home settings seeded")

    site = await db.site_settings.find_one({}, {"_id": 0})
    if not site:
        await db.site_settings.insert_one({
            "site_title": "Olabisi Alabi - UI/UX Designer",
            "meta_description": "Portfolio of Olabisi Alabi, a UI/UX Designer specializing in creating intuitive digital products.",
            "seo_keywords": "UI/UX Designer, Product Designer, Portfolio, Olabisi Alabi",
            "favicon": "",
            "logo": ""
        })
        logger.info("Site settings seeded")

    projects_count = await db.projects.count_documents({})
    if projects_count == 0:
        sample_projects = [
            {
                "id": str(uuid.uuid4()),
                "title": "Finova Banking App",
                "description": "A complete redesign of a digital banking experience focused on simplicity and trust.",
                "thumbnail": "https://images.unsplash.com/photo-1702479744193-5c5056cf0436?crop=entropy&cs=srgb&fm=jpg&q=85",
                "category": "Mobile App",
                "tags": ["UI Design", "UX Research", "Fintech"],
                "case_study": {
                    "role": "Lead UI/UX Designer",
                    "tools": "Figma, Maze, Miro",
                    "timeline": "8 weeks",
                    "overview": "Finova needed a complete overhaul of their mobile banking app to improve user engagement and reduce support tickets by 40%.",
                    "problem": "The existing app had a 2.8 star rating with users complaining about confusing navigation, slow transaction flows, and lack of visual hierarchy.",
                    "process": "Conducted user interviews with 20 participants, created journey maps, developed low-fi wireframes, iterated through 3 rounds of usability testing, and delivered a polished design system.",
                    "outcome": "App rating improved to 4.6 stars. Transaction completion rate increased by 65%. Support tickets reduced by 52%."
                },
                "prototype_link": "",
                "images": [
                    "https://images.unsplash.com/photo-1702479744193-5c5056cf0436?crop=entropy&cs=srgb&fm=jpg&q=85"
                ],
                "featured": True,
                "order": 1,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Meridian Brand Identity",
                "description": "Visual identity system for a luxury wellness brand entering the digital space.",
                "thumbnail": "https://images.unsplash.com/photo-1702479743967-3dcccd4a671d?crop=entropy&cs=srgb&fm=jpg&q=85",
                "category": "Brand Design",
                "tags": ["Branding", "Visual Design", "Wellness"],
                "case_study": {
                    "role": "Brand & UI Designer",
                    "tools": "Figma, Illustrator, After Effects",
                    "timeline": "6 weeks",
                    "overview": "Meridian is a premium wellness brand that needed a cohesive visual identity spanning digital and physical touchpoints.",
                    "problem": "The brand lacked a unified visual language, resulting in inconsistent customer experiences across their website, app, and packaging.",
                    "process": "Started with brand strategy workshops, developed mood boards, created a comprehensive design system with typography, color, and component guidelines.",
                    "outcome": "Brand recognition increased by 38%. Website conversion improved by 22%. The design system reduced design-to-development handoff time by 60%."
                },
                "prototype_link": "",
                "images": [
                    "https://images.unsplash.com/photo-1702479743967-3dcccd4a671d?crop=entropy&cs=srgb&fm=jpg&q=85"
                ],
                "featured": True,
                "order": 2,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Nexus Platform",
                "description": "A collaborative design platform built for distributed teams to work seamlessly.",
                "thumbnail": "https://images.unsplash.com/photo-1640346876473-f76a73c71539?crop=entropy&cs=srgb&fm=jpg&q=85",
                "category": "Web Platform",
                "tags": ["Product Design", "SaaS", "Collaboration"],
                "case_study": {
                    "role": "Product Designer",
                    "tools": "Figma, Principle, Notion",
                    "timeline": "12 weeks",
                    "overview": "Nexus needed a platform that enables remote design teams to collaborate in real-time with minimal friction.",
                    "problem": "Existing tools forced teams to context-switch between 4-5 different apps for feedback, version control, and handoff.",
                    "process": "Mapped the entire design workflow, identified pain points through diary studies, prototyped key flows, ran A/B tests on navigation patterns.",
                    "outcome": "Reduced context-switching by 70%. User satisfaction score reached 4.8/5. Onboarding completion rate hit 94%."
                },
                "prototype_link": "",
                "images": [
                    "https://images.unsplash.com/photo-1640346876473-f76a73c71539?crop=entropy&cs=srgb&fm=jpg&q=85"
                ],
                "featured": True,
                "order": 3,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        await db.projects.insert_many(sample_projects)
        logger.info("Sample projects seeded")

# ─── Startup ───
@app.on_event("startup")
async def startup():
    try:
        init_storage()
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
    await seed_data()

# ─── Public Routes ───
@api_router.get("/")
async def root():
    return {"message": "Olabisi Portfolio API"}

@api_router.get("/projects")
async def get_projects():
    projects = await db.projects.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    return projects

@api_router.get("/projects/featured")
async def get_featured_projects():
    projects = await db.projects.find({"featured": True}, {"_id": 0}).sort("order", 1).to_list(10)
    return projects

@api_router.get("/projects/{project_id}")
async def get_project(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@api_router.get("/about")
async def get_about():
    about = await db.about.find_one({}, {"_id": 0})
    return about or {}

@api_router.get("/contact")
async def get_contact():
    contact = await db.contact.find_one({}, {"_id": 0})
    return contact or {}

@api_router.get("/home")
async def get_home():
    home = await db.home_settings.find_one({}, {"_id": 0})
    return home or {}

@api_router.get("/site-settings")
async def get_site_settings():
    settings = await db.site_settings.find_one({}, {"_id": 0})
    return settings or {}

# ─── Auth Routes ───
@api_router.post("/auth/login")
async def login(req: LoginRequest):
    user = await db.users.find_one({"email": req.email}, {"_id": 0})
    if not user or not verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user["id"], user["email"])
    return {"token": token, "email": user["email"]}

@api_router.get("/auth/me")
async def get_me(user=Depends(get_current_user)):
    return {"email": user["email"]}

@api_router.put("/auth/password")
async def change_password(req: PasswordChange, user=Depends(get_current_user)):
    db_user = await db.users.find_one({"email": user["email"]}, {"_id": 0})
    if not db_user or not verify_password(req.current_password, db_user["password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    new_hash = hash_password(req.new_password)
    await db.users.update_one({"email": user["email"]}, {"$set": {"password": new_hash}})
    return {"message": "Password updated successfully"}

# ─── Admin Project Routes ───
@api_router.post("/admin/projects", status_code=201)
async def create_project(project: ProjectCreate, user=Depends(get_current_user)):
    doc = project.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.projects.insert_one(doc)
    created = await db.projects.find_one({"id": doc["id"]}, {"_id": 0})
    return created

@api_router.put("/admin/projects/{project_id}")
async def update_project(project_id: str, project: ProjectUpdate, user=Depends(get_current_user)):
    update_data = {k: v for k, v in project.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.projects.update_one({"id": project_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    updated = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return updated

@api_router.delete("/admin/projects/{project_id}")
async def delete_project(project_id: str, user=Depends(get_current_user)):
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted"}

# ─── Admin About Routes ───
@api_router.put("/admin/about")
async def update_about(about: AboutUpdate, user=Depends(get_current_user)):
    update_data = {k: v for k, v in about.model_dump().items() if v is not None}
    await db.about.update_one({}, {"$set": update_data}, upsert=True)
    updated = await db.about.find_one({}, {"_id": 0})
    return updated

# ─── Admin Contact Routes ───
@api_router.put("/admin/contact")
async def update_contact(contact: ContactUpdate, user=Depends(get_current_user)):
    update_data = {k: v for k, v in contact.model_dump().items() if v is not None}
    await db.contact.update_one({}, {"$set": update_data}, upsert=True)
    updated = await db.contact.find_one({}, {"_id": 0})
    return updated

# ─── Admin Home Routes ───
@api_router.put("/admin/home")
async def update_home(home: HomeUpdate, user=Depends(get_current_user)):
    update_data = {k: v for k, v in home.model_dump().items() if v is not None}
    await db.home_settings.update_one({}, {"$set": update_data}, upsert=True)
    updated = await db.home_settings.find_one({}, {"_id": 0})
    return updated

# ─── Admin Site Settings Routes ───
@api_router.put("/admin/site-settings")
async def update_site_settings(settings: SiteSettingsUpdate, user=Depends(get_current_user)):
    update_data = {k: v for k, v in settings.model_dump().items() if v is not None}
    await db.site_settings.update_one({}, {"$set": update_data}, upsert=True)
    updated = await db.site_settings.find_one({}, {"_id": 0})
    return updated

# ─── Media Upload ───
@api_router.post("/admin/upload")
async def upload_file(file: UploadFile = File(...), user=Depends(get_current_user)):
    ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    path = f"{APP_NAME}/uploads/{uuid.uuid4()}.{ext}"
    data = await file.read()
    result = put_object(path, data, file.content_type or "application/octet-stream")
    doc = {
        "id": str(uuid.uuid4()),
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": file.content_type,
        "size": result.get("size", len(data)),
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.media.insert_one(doc)
    return {"id": doc["id"], "path": result["path"], "filename": file.filename, "url": f"/api/media/{doc['id']}"}

@api_router.get("/admin/media")
async def list_media(user=Depends(get_current_user)):
    media = await db.media.find({"is_deleted": False}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return media

@api_router.delete("/admin/media/{media_id}")
async def delete_media(media_id: str, user=Depends(get_current_user)):
    result = await db.media.update_one({"id": media_id}, {"$set": {"is_deleted": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Media not found")
    return {"message": "Media deleted"}

@api_router.get("/media/{media_id}")
async def serve_media(media_id: str):
    record = await db.media.find_one({"id": media_id, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    data, content_type = get_object(record["storage_path"])
    return Response(content=data, media_type=record.get("content_type", content_type))

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
