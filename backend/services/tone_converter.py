from pathlib import Path
from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_upstage import ChatUpstage

from prompts.templates import PROMPTS

# 프로젝트 루트의 .env 로드
_ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(_ROOT_DIR / ".env")


def convert_tone(text: str, target_audience: str) -> str:
    """입력 텍스트를 수신 대상에 맞는 비즈니스 말투로 변환한다."""
    system_prompt = PROMPTS.get(target_audience)
    if system_prompt is None:
        raise ValueError(f"지원하지 않는 수신 대상입니다: {target_audience}")

    chat = ChatUpstage(model="solar-pro4")
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=text),
    ]
    response = chat.invoke(messages)

    content = response.content if isinstance(response.content, str) else str(response.content)
    return content.strip()
