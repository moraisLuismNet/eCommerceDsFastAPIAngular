import pytest

def test_music_genres_crud(client, admin_headers):
    # Create
    response = client.post("/api/music-genres/", json={"NameMusicGenre": "Rock"}, headers=admin_headers)
    assert response.status_code == 200
    genre_id = response.json()["IdMusicGenre"]
    
    # Get all
    response = client.get("/api/music-genres/")
    assert response.status_code == 200
    assert len(response.json()) > 0
    
    # Update
    response = client.put(f"/api/music-genres/{genre_id}", json={"NameMusicGenre": "Classic Rock"}, headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["NameMusicGenre"] == "Classic Rock"
    
    # Get by ID
    response = client.get(f"/api/music-genres/{genre_id}")
    assert response.status_code == 200
    
    # Delete
    response = client.delete(f"/api/music-genres/{genre_id}", headers=admin_headers)
    assert response.status_code == 200

def test_groups_crud(client, admin_headers):
    # Setup genre
    g_res = client.post("/api/music-genres/", json={"NameMusicGenre": "Pop"}, headers=admin_headers)
    genre_id = g_res.json()["IdMusicGenre"]
    
    # Create group
    response = client.post("/api/groups/", json={
        "NameGroup": "The Beatles",
        "MusicGenreId": genre_id
    }, headers=admin_headers)
    assert response.status_code == 200
    group_id = response.json()["IdGroup"]
    
    # Update group
    response = client.put(f"/api/groups/{group_id}", json={"NameGroup": "The Beatles!"}, headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["NameGroup"] == "The Beatles!"
    
    # Delete group
    response = client.delete(f"/api/groups/{group_id}", headers=admin_headers)
    assert response.status_code == 200

def test_records_crud(client, admin_headers):
    # Setup genre and group
    g_res = client.post("/api/music-genres/", json={"NameMusicGenre": "Jazz"}, headers=admin_headers)
    genre_id = g_res.json()["IdMusicGenre"]
    gr_res = client.post("/api/groups/", json={"NameGroup": "Miles Davis Group", "MusicGenreId": genre_id}, headers=admin_headers)
    group_id = gr_res.json()["IdGroup"]
    
    # Create record
    response = client.post("/api/records/", json={
        "TitleRecord": "Kind of Blue",
        "YearOfPublication": 1959,
        "Price": 19.99,
        "Stock": 10,
        "GroupId": group_id
    }, headers=admin_headers)
    assert response.status_code == 200
    record_id = response.json()["IdRecord"]
    
    # Update stock
    response = client.put(f"/api/records/{record_id}/updateStock/5", headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["newStock"] == 15
    
    # Delete record
    response = client.delete(f"/api/records/{record_id}", headers=admin_headers)
    assert response.status_code == 200
