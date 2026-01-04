from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image
import io
from app.services.ocr_service import OCRService
from app.services.jsx_generator import JSXGenerator

router = APIRouter()
ocr_service = OCRService()
jsx_generator = JSXGenerator()


@router.post("/convert")
async def convert_image_to_jsx(file: UploadFile = File(...)):
    """
    接收图片，识别文字并生成JSX脚本

    输入: 图片文件
    输出: JSX脚本内容
    """
    try:
        # 验证文件类型
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="只支持图片文件")

        # 读取图片
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data))

        # OCR识别
        ocr_results = ocr_service.recognize_text(image)

        # 生成JSX脚本
        jsx_content = jsx_generator.generate_jsx(ocr_results)

        return {
            "success": True,
            "jsx": jsx_content,
            "text_count": len(ocr_results),
            "texts": [result["text"] for result in ocr_results]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"处理失败: {str(e)}")


@router.get("/health")
async def health_check():
    return {"status": "ok"}
