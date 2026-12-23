from fastapi import APIRouter, HTTPException

from models.schemas import ConvertRequest, ConvertResponse
from services.tone_converter import convert_tone

router = APIRouter(tags=["Convert"])


@router.post("/convert", response_model=ConvertResponse)
async def convert_message(request: ConvertRequest) -> ConvertResponse:
    """일상 문장을 수신 대상에 맞는 업무 말투로 변환한다."""
    try:
        converted = convert_tone(request.text, request.target_audience)
        return ConvertResponse(
            converted_text=converted,
            target_audience=request.target_audience,
            original_text=request.text,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="LLM API 호출 중 오류가 발생했습니다.",
        ) from exc
