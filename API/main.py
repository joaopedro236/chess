
from fastapi import FastAPI,Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from Routers.stockFish import router as stockfish
from collections import defaultdict
import time
import os

from dotenv import load_dotenv

load_dotenv()
app = FastAPI(
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

raw_urls = os.getenv("FRONTEND_URLS", "")
origins = [u.strip() for u in raw_urls.split(",") if u.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


requests_by_ip = defaultdict(list)


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    ip = request.client.host if request.client else "unknown"

    now = time.time()

    requests_by_ip[ip] = [
        t for t in requests_by_ip[ip]
        if now - t < 1
    ]

    if len(requests_by_ip[ip]) >= 30:
        return JSONResponse(
            status_code=429,
            content={"message": "Limit of 30 requests/second exceeded"}
        )

    requests_by_ip[ip].append(now)

    return await call_next(request)

app.include_router(stockfish, prefix="/api")