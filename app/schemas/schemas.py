from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# ── Auth ─────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── Portfolio ─────────────────────────────────────────────────────────────────

class PortfolioUpdate(BaseModel):
    name: Optional[str] = None
    title: Optional[str] = None
    tagline: Optional[str] = None
    bio: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    twitter: Optional[str] = None
    website: Optional[str] = None
    years_experience: Optional[int] = None
    projects_count: Optional[int] = None
    clients_count: Optional[int] = None
    role_titles: Optional[List[str]] = None


class PortfolioOut(BaseModel):
    id: int
    name: str
    title: str
    tagline: str
    bio: str
    email: str
    phone: str
    location: str
    github: str
    linkedin: str
    twitter: str
    website: str
    profile_photo: str
    resume_path: str
    years_experience: int
    projects_count: int
    clients_count: int
    role_titles: List[str]

    class Config:
        from_attributes = True


# ── Project ───────────────────────────────────────────────────────────────────

class ProjectCreate(BaseModel):
    title: str
    description: str = ""
    tech_stack: List[str] = []
    video_url: str = ""
    github_url: str = ""
    live_url: str = ""
    featured: bool = False
    order: int = 0


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    tech_stack: Optional[List[str]] = None
    video_url: Optional[str] = None
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    featured: Optional[bool] = None
    order: Optional[int] = None


class ProjectOut(BaseModel):
    id: int
    title: str
    description: str
    tech_stack: List[str]
    image_path: str
    video_url: str
    github_url: str
    live_url: str
    featured: bool
    order: int

    class Config:
        from_attributes = True


# ── Certificate ───────────────────────────────────────────────────────────────

class CertificateCreate(BaseModel):
    title: str
    issuer: str = ""
    issue_date: str = ""
    category: str = ""


class CertificateUpdate(BaseModel):
    title: Optional[str] = None
    issuer: Optional[str] = None
    issue_date: Optional[str] = None
    category: Optional[str] = None


class CertificateOut(BaseModel):
    id: int
    title: str
    issuer: str
    issue_date: str
    image_path: str
    pdf_path: str
    category: str

    class Config:
        from_attributes = True


# ── Education ─────────────────────────────────────────────────────────────────

class EducationCreate(BaseModel):
    degree: str
    institution: str = ""
    year_start: int = 0
    year_end: int = 0
    grade: str = ""
    description: str = ""


class EducationUpdate(BaseModel):
    degree: Optional[str] = None
    institution: Optional[str] = None
    year_start: Optional[int] = None
    year_end: Optional[int] = None
    grade: Optional[str] = None
    description: Optional[str] = None


class EducationOut(BaseModel):
    id: int
    degree: str
    institution: str
    year_start: int
    year_end: int
    grade: str
    description: str
    marksheet_path: str

    class Config:
        from_attributes = True


# ── Skill ─────────────────────────────────────────────────────────────────────

class SkillCreate(BaseModel):
    name: str
    category: str = "Languages"
    level: int = 50
    icon: str = ""


class SkillUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    level: Optional[int] = None
    icon: Optional[str] = None


class SkillOut(BaseModel):
    id: int
    name: str
    category: str
    level: int
    icon: str

    class Config:
        from_attributes = True


# ── Service ───────────────────────────────────────────────────────────────────

class ServiceCreate(BaseModel):
    title: str
    description: str = ""
    price_label: str = ""
    icon: str = ""
    features: List[str] = []
    featured: bool = False


class ServiceUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price_label: Optional[str] = None
    icon: Optional[str] = None
    features: Optional[List[str]] = None
    featured: Optional[bool] = None


class ServiceOut(BaseModel):
    id: int
    title: str
    description: str
    price_label: str
    icon: str
    features: List[str]
    featured: bool

    class Config:
        from_attributes = True


# ── Photo ─────────────────────────────────────────────────────────────────────

class PhotoCreate(BaseModel):
    caption: str = ""
    category: str = ""


class PhotoOut(BaseModel):
    id: int
    caption: str
    path: str
    category: str

    class Config:
        from_attributes = True


# ── Message ───────────────────────────────────────────────────────────────────

class ContactForm(BaseModel):
    name: str
    email: str
    subject: str = ""
    body: str


class MessageOut(BaseModel):
    id: int
    name: str
    email: str
    subject: str
    body: str
    created_at: datetime
    is_read: bool

    class Config:
        from_attributes = True


# ── Theme ─────────────────────────────────────────────────────────────────────

class ThemeUpdate(BaseModel):
    template: Optional[str] = None
    color_bg: Optional[str] = None
    color_bg_soft: Optional[str] = None
    color_primary: Optional[str] = None
    color_accent: Optional[str] = None
    color_text: Optional[str] = None
    color_muted: Optional[str] = None
    color_border: Optional[str] = None
    font_heading: Optional[str] = None
    font_body: Optional[str] = None
    card_radius: Optional[str] = None
    card_style: Optional[str] = None


class ThemeOut(BaseModel):
    id: int
    template: str
    color_bg: str
    color_bg_soft: str
    color_primary: str
    color_accent: str
    color_text: str
    color_muted: str
    color_border: str
    font_heading: str
    font_body: str
    card_radius: str
    card_style: str

    class Config:
        from_attributes = True


# ── Section Config ────────────────────────────────────────────────────────────

class SectionConfigOut(BaseModel):
    id: int
    section_key: str
    label: str
    icon: str
    visible: bool
    order: int
    deletable: bool
    deleted: bool

    class Config:
        from_attributes = True


class SectionOrderItem(BaseModel):
    id: int
    order: int


# ── Public data bundle ────────────────────────────────────────────────────────

class PublicData(BaseModel):
    portfolio: Optional[PortfolioOut] = None
    projects: List[ProjectOut] = []
    certificates: List[CertificateOut] = []
    education: List[EducationOut] = []
    skills: List[SkillOut] = []
    services: List[ServiceOut] = []
    photos: List[PhotoOut] = []
    sections: List[SectionConfigOut] = []
