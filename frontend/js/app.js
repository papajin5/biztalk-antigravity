const API_BASE =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
        window.location.port !== "8000")
        ? "http://localhost:8000"
        : "";

const targetButtons = document.querySelectorAll(".target-btn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const errorMessage = document.getElementById("errorMessage");

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

function clearError() {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
}

function setLoading(isLoading) {
    convertBtn.disabled = isLoading;
    loadingIndicator.hidden = !isLoading;
}

targetButtons.forEach((button) => {
    button.addEventListener("click", () => {
        targetButtons.forEach((btn) => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
    });
});

async function convertTone() {
    clearError();

    const text = inputText.value.trim();
    const activeBtn = document.querySelector(".target-btn.active");
    const targetAudience = activeBtn?.dataset.target;

    if (!text) {
        showError("변환할 내용을 입력해주세요.");
        inputText.focus();
        return;
    }

    if (!targetAudience) {
        showError("받는 사람을 선택해주세요.");
        return;
    }

    setLoading(true);

    try {
        const response = await fetch(`${API_BASE}/api/convert`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                text,
                target_audience: targetAudience,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            const detail = typeof data.detail === "string" ? data.detail : "변환 요청 처리에 실패했습니다.";
            throw new Error(detail);
        }

        outputText.value = data.converted_text;
    } catch (error) {
        showError(error.message || "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
        setLoading(false);
    }
}

async function copyResult() {
    const result = outputText.value.trim();
    if (!result) {
        showError("복사할 변환 결과가 없습니다.");
        return;
    }

    clearError();

    try {
        await navigator.clipboard.writeText(result);
    } catch {
        outputText.select();
        document.execCommand("copy");
    }

    const originalLabel = copyBtn.textContent;
    copyBtn.textContent = "복사됨";
    setTimeout(() => {
        copyBtn.textContent = originalLabel;
    }, 1500);
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
