from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.group import Group
from app.schemas.group import GroupDTO, GroupCreate, GroupUpdate

router = APIRouter()

@router.get("/", response_model=List[GroupDTO])
def get_groups(db: Session = Depends(get_db)):
    groups = db.query(Group).all()
    for g in groups:
        if g.music_genre:
            g.NameMusicGenre = g.music_genre.NameMusicGenre
        g.TotalRecords = len(g.records) if g.records else 0
    return groups

@router.post("/", response_model=GroupDTO)
def create_group(group_in: GroupCreate, db: Session = Depends(get_db)):
    group = Group(**group_in.model_dump())
    db.add(group)
    db.commit()
    db.refresh(group)
    return group

@router.get("/{id}", response_model=GroupDTO)
def get_group(id: int, db: Session = Depends(get_db)):
    g = db.query(Group).filter(Group.IdGroup == id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found")
        
    if g.music_genre:
        g.NameMusicGenre = g.music_genre.NameMusicGenre
    g.TotalRecords = len(g.records) if g.records else 0
        
    return g

@router.put("/{id}", response_model=GroupDTO)
def update_group(id: int, group_in: GroupUpdate, db: Session = Depends(get_db)):
    group = db.query(Group).filter(Group.IdGroup == id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
        
    update_data = group_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(group, field, value)
        
    db.commit()
    db.refresh(group)
    
    if group.music_genre:
        group.NameMusicGenre = group.music_genre.NameMusicGenre
    group.TotalRecords = len(group.records) if group.records else 0
    
    return group

@router.delete("/{id}")
def delete_group(id: int, db: Session = Depends(get_db)):
    group = db.query(Group).filter(Group.IdGroup == id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
        
    if group.records:
        raise HTTPException(status_code=400, detail="Cannot delete group because it has associated records")
        
    db.delete(group)
    db.commit()
    return {"message": "Group deleted successfully"}
