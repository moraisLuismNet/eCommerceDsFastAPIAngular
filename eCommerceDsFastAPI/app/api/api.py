from fastapi import APIRouter

from app.api.endpoints import auth, users, records, groups, music_genres, carts, cart_details, orders, payment, email_queue

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(cart_details.router, prefix="/cart-details", tags=["CartDetails"])
api_router.include_router(carts.router, prefix="/carts", tags=["Carts"])
api_router.include_router(email_queue.router, prefix="/EmailQueue", tags=["EmailQueue"])
api_router.include_router(groups.router, prefix="/groups", tags=["Groups"])
api_router.include_router(music_genres.router, prefix="/music-genres", tags=["MusicGenres"])
api_router.include_router(orders.router, prefix="/orders", tags=["Orders"])
api_router.include_router(payment.router, prefix="/Payment", tags=["Payment"])
api_router.include_router(records.router, prefix="/records", tags=["Records"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
