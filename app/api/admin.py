import os
import shutil
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from passlib.context import CryptContext

from app.database import get_db
from app.models.db_models import Portfolio, Project, Certificate, Education, Skill, Service, Photo, Message, Theme, SectionConfig
from app.schemas.schemas import (
    LoginRequest, TokenResponse,
    PortfolioUpdate, PortfolioOut,
    ProjectCreate, ProjectUpdate, ProjectOut,
    CertificateCreate, CertificateUpdate, CertificateOut,
    EducationCreate, EducationUpdate, EducationOut,
    SkillCreate, SkillUpdate, SkillOut,
    ServiceCreate, ServiceUpdate, ServiceOut,
    PhotoCreate, PhotoOut,
    MessageOut,
    ThemeUpdate, ThemeOut,
    SectionConfigOut, SectionOrderItem,
)
from app.api.auth import create_access_token, require_admin
from app.config import settings

router = APIRouter(prefix="/api/admin")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

UPLOAD_DIR = settings.upload_dir


def save_upload(upload: UploadFile, subfolder: str) -> str:
    folder = os.path.join(UPLOAD_DIR, subfolder)
    os.makedirs(folder, exist_ok=True)
    dest = os.path.join(folder, upload.filename)
    with open(dest, "wb") as f:
        shutil.copyfileobj(upload.file, f)
    return dest.replace("\\", "/")


# ── Auth ──────────────────────────────────────────────────────────────────────

@router.post("/login", response_model=TokenResponse)
async def admin_login(body: LoginRequest):
    if body.username != settings.admin_username or body.password != settings.admin_password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": body.username})
    return TokenResponse(access_token=token)


# ── Portfolio ─────────────────────────────────────────────────────────────────

@router.patch("/portfolio", response_model=PortfolioOut)
async def update_portfolio(
    body: PortfolioUpdate,
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    row = (await db.execute(select(Portfolio))).scalars().first()
    if not row:
        row = Portfolio()
        db.add(row)
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(row, field, value)
    await db.commit()
    await db.refresh(row)
    return PortfolioOut.model_validate(row)


@router.post("/portfolio/photo", response_model=PortfolioOut)
async def upload_profile_photo(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    row = (await db.execute(select(Portfolio))).scalars().first()
    if not row:
        row = Portfolio()
        db.add(row)
    path = save_upload(file, "photos")
    row.profile_photo = path
    await db.commit()
    await db.refresh(row)
    return PortfolioOut.model_validate(row)


@router.post("/resume")
async def upload_resume(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    row = (await db.execute(select(Portfolio))).scalars().first()
    if not row:
        row = Portfolio()
        db.add(row)
    path = save_upload(file, "resume")
    row.resume_path = path
    await db.commit()
    return {"message": "Resume uploaded", "path": path}


# ── Projects ──────────────────────────────────────────────────────────────────

@router.get("/projects", response_model=List[ProjectOut])
async def list_projects(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(Project).order_by(Project.order))).scalars().all()
    return [ProjectOut.model_validate(r) for r in rows]


@router.post("/projects", response_model=ProjectOut)
async def create_project(
    title: str = Form(...),
    description: str = Form(""),
    tech_stack: str = Form("[]"),
    video_url: str = Form(""),
    github_url: str = Form(""),
    live_url: str = Form(""),
    featured: bool = Form(False),
    order: int = Form(0),
    image: UploadFile = File(None),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    import json
    tech = json.loads(tech_stack) if tech_stack else []
    image_path = save_upload(image, "projects") if image and image.filename else ""
    proj = Project(
        title=title, description=description, tech_stack=tech,
        video_url=video_url, github_url=github_url, live_url=live_url,
        featured=featured, order=order, image_path=image_path,
    )
    db.add(proj)
    await db.commit()
    await db.refresh(proj)
    return ProjectOut.model_validate(proj)


@router.put("/projects/{pid}", response_model=ProjectOut)
async def update_project(
    pid: int,
    title: str = Form(None),
    description: str = Form(None),
    tech_stack: str = Form(None),
    video_url: str = Form(None),
    github_url: str = Form(None),
    live_url: str = Form(None),
    featured: bool = Form(None),
    order: int = Form(None),
    image: UploadFile = File(None),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    import json
    row = await db.get(Project, pid)
    if not row:
        raise HTTPException(404, "Project not found")
    if title is not None:
        row.title = title
    if description is not None:
        row.description = description
    if tech_stack is not None:
        row.tech_stack = json.loads(tech_stack)
    if video_url is not None:
        row.video_url = video_url
    if github_url is not None:
        row.github_url = github_url
    if live_url is not None:
        row.live_url = live_url
    if featured is not None:
        row.featured = featured
    if order is not None:
        row.order = order
    if image and image.filename:
        row.image_path = save_upload(image, "projects")
    await db.commit()
    await db.refresh(row)
    return ProjectOut.model_validate(row)


@router.delete("/projects/{pid}")
async def delete_project(pid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Project, pid)
    if not row:
        raise HTTPException(404, "Project not found")
    await db.delete(row)
    await db.commit()
    return {"message": "Deleted"}


# ── Certificates ──────────────────────────────────────────────────────────────

@router.get("/certificates", response_model=List[CertificateOut])
async def list_certificates(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(Certificate))).scalars().all()
    return [CertificateOut.model_validate(r) for r in rows]


@router.post("/certificates", response_model=CertificateOut)
async def create_certificate(
    title: str = Form(...),
    issuer: str = Form(""),
    issue_date: str = Form(""),
    category: str = Form(""),
    image: UploadFile = File(None),
    pdf: UploadFile = File(None),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    image_path = save_upload(image, "certificates") if image and image.filename else ""
    pdf_path = save_upload(pdf, "certificates") if pdf and pdf.filename else ""
    cert = Certificate(title=title, issuer=issuer, issue_date=issue_date,
                       category=category, image_path=image_path, pdf_path=pdf_path)
    db.add(cert)
    await db.commit()
    await db.refresh(cert)
    return CertificateOut.model_validate(cert)


@router.put("/certificates/{cid}", response_model=CertificateOut)
async def update_certificate(
    cid: int,
    title: str = Form(None),
    issuer: str = Form(None),
    issue_date: str = Form(None),
    category: str = Form(None),
    image: UploadFile = File(None),
    pdf: UploadFile = File(None),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    row = await db.get(Certificate, cid)
    if not row:
        raise HTTPException(404, "Certificate not found")
    if title is not None:
        row.title = title
    if issuer is not None:
        row.issuer = issuer
    if issue_date is not None:
        row.issue_date = issue_date
    if category is not None:
        row.category = category
    if image and image.filename:
        row.image_path = save_upload(image, "certificates")
    if pdf and pdf.filename:
        row.pdf_path = save_upload(pdf, "certificates")
    await db.commit()
    await db.refresh(row)
    return CertificateOut.model_validate(row)


@router.delete("/certificates/{cid}")
async def delete_certificate(cid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Certificate, cid)
    if not row:
        raise HTTPException(404, "Not found")
    await db.delete(row)
    await db.commit()
    return {"message": "Deleted"}


# ── Education ─────────────────────────────────────────────────────────────────

@router.get("/education", response_model=List[EducationOut])
async def list_education(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(Education).order_by(Education.year_start.desc()))).scalars().all()
    return [EducationOut.model_validate(r) for r in rows]


@router.post("/education", response_model=EducationOut)
async def create_education(
    degree: str = Form(...),
    institution: str = Form(""),
    year_start: int = Form(0),
    year_end: int = Form(0),
    grade: str = Form(""),
    description: str = Form(""),
    marksheet: UploadFile = File(None),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    marksheet_path = save_upload(marksheet, "education") if marksheet and marksheet.filename else ""
    edu = Education(degree=degree, institution=institution, year_start=year_start,
                    year_end=year_end, grade=grade, description=description,
                    marksheet_path=marksheet_path)
    db.add(edu)
    await db.commit()
    await db.refresh(edu)
    return EducationOut.model_validate(edu)


@router.put("/education/{eid}", response_model=EducationOut)
async def update_education(
    eid: int,
    degree: str = Form(None),
    institution: str = Form(None),
    year_start: int = Form(None),
    year_end: int = Form(None),
    grade: str = Form(None),
    description: str = Form(None),
    marksheet: UploadFile = File(None),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    row = await db.get(Education, eid)
    if not row:
        raise HTTPException(404, "Not found")
    if degree is not None:
        row.degree = degree
    if institution is not None:
        row.institution = institution
    if year_start is not None:
        row.year_start = year_start
    if year_end is not None:
        row.year_end = year_end
    if grade is not None:
        row.grade = grade
    if description is not None:
        row.description = description
    if marksheet and marksheet.filename:
        row.marksheet_path = save_upload(marksheet, "education")
    await db.commit()
    await db.refresh(row)
    return EducationOut.model_validate(row)


@router.delete("/education/{eid}")
async def delete_education(eid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Education, eid)
    if not row:
        raise HTTPException(404, "Not found")
    await db.delete(row)
    await db.commit()
    return {"message": "Deleted"}


# ── Skills ────────────────────────────────────────────────────────────────────

@router.get("/skills", response_model=List[SkillOut])
async def list_skills(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(Skill))).scalars().all()
    return [SkillOut.model_validate(r) for r in rows]


@router.post("/skills", response_model=SkillOut)
async def create_skill(body: SkillCreate, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    skill = Skill(**body.model_dump())
    db.add(skill)
    await db.commit()
    await db.refresh(skill)
    return SkillOut.model_validate(skill)


@router.put("/skills/{sid}", response_model=SkillOut)
async def update_skill(sid: int, body: SkillUpdate, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Skill, sid)
    if not row:
        raise HTTPException(404, "Not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(row, field, value)
    await db.commit()
    await db.refresh(row)
    return SkillOut.model_validate(row)


@router.delete("/skills/{sid}")
async def delete_skill(sid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Skill, sid)
    if not row:
        raise HTTPException(404, "Not found")
    await db.delete(row)
    await db.commit()
    return {"message": "Deleted"}


# ── Services ──────────────────────────────────────────────────────────────────

@router.get("/services", response_model=List[ServiceOut])
async def list_services(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(Service))).scalars().all()
    return [ServiceOut.model_validate(r) for r in rows]


@router.post("/services", response_model=ServiceOut)
async def create_service(body: ServiceCreate, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    svc = Service(**body.model_dump())
    db.add(svc)
    await db.commit()
    await db.refresh(svc)
    return ServiceOut.model_validate(svc)


@router.put("/services/{sid}", response_model=ServiceOut)
async def update_service(sid: int, body: ServiceUpdate, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Service, sid)
    if not row:
        raise HTTPException(404, "Not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(row, field, value)
    await db.commit()
    await db.refresh(row)
    return ServiceOut.model_validate(row)


@router.delete("/services/{sid}")
async def delete_service(sid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Service, sid)
    if not row:
        raise HTTPException(404, "Not found")
    await db.delete(row)
    await db.commit()
    return {"message": "Deleted"}


# ── Photos ────────────────────────────────────────────────────────────────────

@router.get("/photos", response_model=List[PhotoOut])
async def list_photos(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(Photo))).scalars().all()
    return [PhotoOut.model_validate(r) for r in rows]


@router.post("/photos", response_model=PhotoOut)
async def upload_photo(
    caption: str = Form(""),
    category: str = Form(""),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(require_admin),
):
    path = save_upload(file, "photos")
    photo = Photo(caption=caption, category=category, path=path)
    db.add(photo)
    await db.commit()
    await db.refresh(photo)
    return PhotoOut.model_validate(photo)


@router.delete("/photos/{pid}")
async def delete_photo(pid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Photo, pid)
    if not row:
        raise HTTPException(404, "Not found")
    await db.delete(row)
    await db.commit()
    return {"message": "Deleted"}


# ── Messages ──────────────────────────────────────────────────────────────────

@router.get("/messages", response_model=List[MessageOut])
async def list_messages(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(Message).order_by(Message.created_at.desc()))).scalars().all()
    return [MessageOut.model_validate(r) for r in rows]


@router.patch("/messages/{mid}/read")
async def mark_read(mid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Message, mid)
    if not row:
        raise HTTPException(404, "Not found")
    row.is_read = True
    await db.commit()
    return {"message": "Marked as read"}


@router.delete("/messages/{mid}")
async def delete_message(mid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(Message, mid)
    if not row:
        raise HTTPException(404, "Not found")
    await db.delete(row)
    await db.commit()
    return {"message": "Deleted"}


# ── Theme ──────────────────────────────────────────────────────────────────────

@router.get("/theme", response_model=ThemeOut)
async def get_theme(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = (await db.execute(select(Theme))).scalars().first()
    if not row:
        row = Theme()
        db.add(row)
        await db.commit()
        await db.refresh(row)
    return ThemeOut.model_validate(row)


@router.patch("/theme", response_model=ThemeOut)
async def update_theme(body: ThemeUpdate, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = (await db.execute(select(Theme))).scalars().first()
    if not row:
        row = Theme()
        db.add(row)
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(row, field, value)
    await db.commit()
    await db.refresh(row)
    return ThemeOut.model_validate(row)


# ── Sections ───────────────────────────────────────────────────────────────────

@router.get("/sections", response_model=List[SectionConfigOut])
async def list_sections(db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    rows = (await db.execute(select(SectionConfig).order_by(SectionConfig.order))).scalars().all()
    return [SectionConfigOut.model_validate(r) for r in rows]


@router.patch("/sections/{sid}/toggle", response_model=SectionConfigOut)
async def toggle_section_visibility(sid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(SectionConfig, sid)
    if not row:
        raise HTTPException(404, "Section not found")
    row.visible = not row.visible
    await db.commit()
    await db.refresh(row)
    return SectionConfigOut.model_validate(row)


@router.patch("/sections/{sid}/delete")
async def soft_delete_section(sid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(SectionConfig, sid)
    if not row:
        raise HTTPException(404, "Section not found")
    if not row.deletable:
        raise HTTPException(400, "This section cannot be deleted")
    row.deleted = True
    row.visible = False
    await db.commit()
    return {"message": "Section removed from portfolio"}


@router.patch("/sections/{sid}/restore", response_model=SectionConfigOut)
async def restore_section(sid: int, db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    row = await db.get(SectionConfig, sid)
    if not row:
        raise HTTPException(404, "Section not found")
    row.deleted = False
    row.visible = True
    await db.commit()
    await db.refresh(row)
    return SectionConfigOut.model_validate(row)


@router.patch("/sections/reorder")
async def reorder_sections(body: List[SectionOrderItem], db: AsyncSession = Depends(get_db), _: dict = Depends(require_admin)):
    for item in body:
        row = await db.get(SectionConfig, item.id)
        if row:
            row.order = item.order
    await db.commit()
    return {"message": "Order saved"}
