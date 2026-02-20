import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.db_models import Portfolio, Project, Certificate, Education, Skill, Service, Photo, Message, Theme, SectionConfig
from app.schemas.schemas import ContactForm, PublicData, PortfolioOut, ProjectOut, CertificateOut, EducationOut, SkillOut, ServiceOut, PhotoOut, ThemeOut, SectionConfigOut

router = APIRouter()


@router.get("/api/data", response_model=PublicData)
async def get_public_data(db: AsyncSession = Depends(get_db)):
    from sqlalchemy import and_
    portfolio_row = (await db.execute(select(Portfolio))).scalars().first()
    projects = (await db.execute(select(Project).order_by(Project.order))).scalars().all()
    certificates = (await db.execute(select(Certificate))).scalars().all()
    education = (await db.execute(select(Education).order_by(Education.year_start.desc()))).scalars().all()
    skills = (await db.execute(select(Skill))).scalars().all()
    services = (await db.execute(select(Service))).scalars().all()
    photos = (await db.execute(select(Photo))).scalars().all()
    sections = (await db.execute(
        select(SectionConfig).order_by(SectionConfig.order)
    )).scalars().all()

    return PublicData(
        portfolio=PortfolioOut.model_validate(portfolio_row) if portfolio_row else None,
        projects=[ProjectOut.model_validate(p) for p in projects],
        certificates=[CertificateOut.model_validate(c) for c in certificates],
        education=[EducationOut.model_validate(e) for e in education],
        skills=[SkillOut.model_validate(s) for s in skills],
        services=[ServiceOut.model_validate(s) for s in services],
        photos=[PhotoOut.model_validate(p) for p in photos],
        sections=[SectionConfigOut.model_validate(s) for s in sections],
    )


@router.post("/api/contact")
async def submit_contact(form: ContactForm, db: AsyncSession = Depends(get_db)):
    msg = Message(
        name=form.name,
        email=form.email,
        subject=form.subject,
        body=form.body,
    )
    db.add(msg)
    await db.commit()
    return {"message": "Message sent successfully!"}


@router.get("/api/theme", response_model=ThemeOut)
async def get_theme(db: AsyncSession = Depends(get_db)):
    row = (await db.execute(select(Theme))).scalars().first()
    if not row:
        row = Theme()
        db.add(row)
        await db.commit()
        await db.refresh(row)
    return ThemeOut.model_validate(row)


@router.get("/api/resume")
async def download_resume(db: AsyncSession = Depends(get_db)):
    portfolio_row = (await db.execute(select(Portfolio))).scalars().first()
    if not portfolio_row or not portfolio_row.resume_path:
        raise HTTPException(status_code=404, detail="Resume not uploaded yet")
    path = portfolio_row.resume_path
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Resume file not found")
    return FileResponse(path, media_type="application/pdf", filename="resume.pdf")


