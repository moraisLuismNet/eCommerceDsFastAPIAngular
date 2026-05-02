import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from passlib.context import CryptContext
from app.db.database import SessionLocal, engine, Base
from app.models import User, MusicGenre, Group, Record

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def seed_database():
    print("Starting database seeding...")
    
    db = SessionLocal()
    
    try:
        # 1. Seed User (Admin)
        admin_email = "luis@mail.com"
        existing_user = db.query(User).filter(User.Email == admin_email).first()
        
        if not existing_user:
            salt = os.urandom(16)
            hashed_password = pwd_context.hash("123456")
            admin_user = User(
                Email=admin_email,
                Password=hashed_password,
                Role="Admin",
                Salt=salt,
                CartId=None
            )
            db.add(admin_user)
            db.commit()
            print("Seeded Admin User")
        else:
            print("Admin User already exists")
        
        # 2. Seed Music Genres
        genre_names = ["MUSIC_GENRE_01", "MUSIC_GENRE_02", "MUSIC_GENRE_03"]
        genre_map = {}
        
        for name in genre_names:
            genre = db.query(MusicGenre).filter(MusicGenre.NameMusicGenre == name).first()
            if not genre:
                genre = MusicGenre(NameMusicGenre=name)
                db.add(genre)
                db.commit()
                db.refresh(genre)
                print(f"Created MusicGenre: {name}")
            genre_map[name] = genre.IdMusicGenre
        
        print("Seeded Music Genres")
        
        # 3. Seed Groups
        group_data = [
            {
                "NameGroup": "GROUP_01",
                "ImageGroup": "https://imgur.com/5fNR0ZC.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_01"],
            },
            {
                "NameGroup": "GROUP_02",
                "ImageGroup": "https://imgur.com/hcl7a4H.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_01"],
            },
            {
                "NameGroup": "GROUP_03",
                "ImageGroup": "https://imgur.com/ndxB3cM.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_01"],
            },
            {
                "NameGroup": "GROUP_04",
                "ImageGroup": "https://imgur.com/nlRoR3i.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_02"],
            },
            {
                "NameGroup": "GROUP_05",
                "ImageGroup": "https://imgur.com/XZ5hGg2.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_02"],
            },
            {
                "NameGroup": "GROUP_06",
                "ImageGroup": "https://imgur.com/JTwJcVb.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_02"],
            },
            {
                "NameGroup": "GROUP_07",
                "ImageGroup": "https://imgur.com/so0OEA2.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_03"],
            },
            {
                "NameGroup": "GROUP_08",
                "ImageGroup": "https://imgur.com/A4bzYqT.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_03"],
            },
            {
                "NameGroup": "GROUP_09",
                "ImageGroup": "https://imgur.com/1HaWyOC.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_03"],
            },
            {
                "NameGroup": "GROUP_10",
                "ImageGroup": "https://imgur.com/5u0hI4i.png",
                "MusicGenreId": genre_map["MUSIC_GENRE_03"],
            },
        ]
        
        group_map = {}
        for data in group_data:
            group = db.query(Group).filter(Group.NameGroup == data["NameGroup"]).first()
            if not group:
                group = Group(**data)
                db.add(group)
                db.commit()
                db.refresh(group)
                print(f"Created Group: {data['NameGroup']}")
            group_map[data["NameGroup"]] = group.IdGroup
        
        print("Seeded Groups")
        
        # 4. Seed Records
        record_data = [
            {
                "TitleRecord": "RECORD_01",
                "YearOfPublication": 2026,
                "ImageRecord": "https://imgur.com/httwRAh.png",
                "Price": 9.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_01"],
            },
            {
                "TitleRecord": "RECORD_02",
                "YearOfPublication": 2025,
                "ImageRecord": "https://imgur.com/VOdqZx6.png",
                "Price": 8.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_01"],
            },
            {
                "TitleRecord": "RECORD_03",
                "YearOfPublication": 2024,
                "ImageRecord": "https://imgur.com/143j93g.png",
                "Price": 7.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_01"],
            },
            {
                "TitleRecord": "RECORD_04",
                "YearOfPublication": 2023,
                "ImageRecord": "https://imgur.com/3B9G6u9.png",
                "Price": 6.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_01"],
            },
            {
                "TitleRecord": "RECORD_05",
                "YearOfPublication": 2022,
                "ImageRecord": "https://imgur.com/gIIHbxt.png",
                "Price": 9.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_01"],
            },
            {
                "TitleRecord": "RECORD_06",
                "YearOfPublication": 2021,
                "ImageRecord": "https://imgur.com/c1bH2vS.png",
                "Price": 8.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_01"],
            },
            {
                "TitleRecord": "RECORD_07",
                "YearOfPublication": 2020,
                "ImageRecord": "https://imgur.com/AXWUt8m.png",
                "Price": 8.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_01"],
            },
            {
                "TitleRecord": "RECORD_08",
                "YearOfPublication": 2026,
                "ImageRecord": "https://imgur.com/lYHZSLE.png",
                "Price": 9.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_02"],
            },
            {
                "TitleRecord": "RECORD_09",
                "YearOfPublication": 2025,
                "ImageRecord": "https://imgur.com/obWvsMo.png",
                "Price": 6.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_02"],
            },
            {
                "TitleRecord": "RECORD_10",
                "YearOfPublication": 2024,
                "ImageRecord": "https://imgur.com/utEdDTh.png",
                "Price": 6.99,
                "Stock": 10,
                "GroupId": group_map["GROUP_03"],
            },
        ]
        
        for data in record_data:
            record = db.query(Record).filter(Record.TitleRecord == data["TitleRecord"]).first()
            if not record:
                record = Record(**data)
                db.add(record)
                db.commit()
                print(f"Created Record: {data['TitleRecord']}")
        
        print("Seeded Records")
        print("Database seeding completed successfully.")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
