from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.music_genre import MusicGenre
from app.schemas.music_genre import MusicGenreDTO, MusicGenreCreate, MusicGenreUpdate

router = APIRouter()

@router.get("/", response_model=List[MusicGenreDTO])
def get_music_genres(db: Session = Depends(get_db)):
    genres = db.query(MusicGenre).all()
    for g in genres:
        g.TotalGroups = len(g.groups) if g.groups else 0
    return genres

@router.get("/withTotalGroups", response_model=List[MusicGenreDTO])
def get_music_genres_with_total_groups(db: Session = Depends(get_db)):
    genres = db.query(MusicGenre).all()
    for g in genres:
        g.TotalGroups = len(g.groups) if g.groups else 0
    return genres

@router.get("/searchByName/{text}", response_model=List[MusicGenreDTO])
def search_music_genres_by_name(text: str, db: Session = Depends(get_db)):
    genres = db.query(MusicGenre).filter(MusicGenre.NameMusicGenre.ilike(f"%{text}%")).all()
    for g in genres:
        g.TotalGroups = len(g.groups) if g.groups else 0
    return genres

@router.get("/sortedByName/{ascen}", response_model=List[MusicGenreDTO])
def sort_music_genres_by_name(ascen: str, db: Session = Depends(get_db)):
    is_asc = ascen.lower() not in ["false", "0", "no", "desc", "descending"]
    if is_asc:
        genres = db.query(MusicGenre).order_by(MusicGenre.NameMusicGenre.asc()).all()
    else:
        genres = db.query(MusicGenre).order_by(MusicGenre.NameMusicGenre.desc()).all()
        
    for g in genres:
        g.TotalGroups = len(g.groups) if g.groups else 0
    return genres

@router.post("/", response_model=MusicGenreDTO)
def create_music_genre(genre_in: MusicGenreCreate, db: Session = Depends(get_db)):
    genre = MusicGenre(**genre_in.model_dump())
    db.add(genre)
    db.commit()
    db.refresh(genre)
    return genre

@router.get("/{id}", response_model=MusicGenreDTO)
def get_music_genre(id: int, db: Session = Depends(get_db)):
    genre = db.query(MusicGenre).filter(MusicGenre.IdMusicGenre == id).first()
    if not genre:
        raise HTTPException(status_code=404, detail="Music genre not found")
        
    genre.TotalGroups = len(genre.groups) if genre.groups else 0
    return genre

@router.put("/{id}", response_model=MusicGenreDTO)
def update_music_genre(id: int, genre_in: MusicGenreUpdate, db: Session = Depends(get_db)):
    genre = db.query(MusicGenre).filter(MusicGenre.IdMusicGenre == id).first()
    if not genre:
        raise HTTPException(status_code=404, detail="Music genre not found")
        
    update_data = genre_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(genre, field, value)
        
    db.commit()
    db.refresh(genre)
    
    genre.TotalGroups = len(genre.groups) if genre.groups else 0
    return genre

@router.delete("/{id}")
def delete_music_genre(id: int, db: Session = Depends(get_db)):
    genre = db.query(MusicGenre).filter(MusicGenre.IdMusicGenre == id).first()
    if not genre:
        raise HTTPException(status_code=404, detail="Music genre not found")
        
    if genre.groups:
        raise HTTPException(status_code=400, detail="Cannot delete music genre because it has associated groups")
        
    db.delete(genre)
    db.commit()
    return {"message": "Music genre deleted successfully"}
