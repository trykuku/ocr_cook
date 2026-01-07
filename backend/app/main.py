import logging
from app.logging_config import setup_logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import router as api_router

setup_logging()
logger = logging.getLogger(__name__)

app = FastAPI(
    title="OCR Photoshop Automation API",
    description="Convert images to Photoshop JSX scripts",
    version="1.0.0"
)

logger.info("FastAPI应用启动中...")

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境需要限制
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(api_router, prefix="/api/v1")


@app.get("/health")
async def health_check():
    return {"status": "healthy"}

def main():
    """
    Entry point for PyInstaller executable
    """
    logger.info("Starting Uvicorn server...")
    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info",
    )


if __name__ == "__main__":
    main()