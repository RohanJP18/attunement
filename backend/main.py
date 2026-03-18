from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api.routes import router as api_router
from backend.storage.database import init_db


def create_app() -> FastAPI:
    app = FastAPI(
        title="Attunement Clinical AI Evaluation API",
        version="0.1.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router, prefix="/api")

    return app


app = create_app()


@app.on_event("startup")
def startup_event() -> None:
    init_db()


@app.get("/health")
async def health_check() -> dict:
    return {"status": "ok"}

