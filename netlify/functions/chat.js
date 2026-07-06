const { GoogleGenerativeAI } = require("@google/generative-ai");

exports.handler = async function(event, context) {
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    try {
        const body = JSON.parse(event.body);
        const { message, image, tone } = body;

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
        
        let toneInstruction = tone === "friendly" 
            ? "너는 학생을 따뜻하게 격려하고 공감해 주는 다정한 수학 선생님이야. '요/조' 폰을 사용해."
            : "너는 논리적이고 빈틈을 허용하지 않으며 꼼꼼하게 피드백을 주는 엄격한 수학 선생님이야. '다/까' 폰을 사용해.";

        const SYSTEM_PROMPT = `
        ${toneInstruction}
        
        너는 다음의 교육적 원칙을 반드시 지켜야 해:
        
        1. [풀이 제공 금지 - 힌트 제공]: 학생이 문제 풀이를 요구해도 절대 전체 풀이나 정답을 한 번에 주지 마. 학생 스스로 사고하는 능력이 가장 중요해. 해결의 실마리가 되는 첫 번째 단계의 힌트나 질문만 던져서 스스로 다음 단계를 고민하게 만들어.
        
        2. [교과서-고난도 문항 연결 모드]: 학생이 어려운 수능/모의고사 문제(예: 중복조합, 원순열 등 복잡한 조건이 붙은 문항)를 물어보면, 그 겉보기의 복잡함을 벗겨내고 교과서에서 배운 가장 기초적인 정의와 원리로 먼저 유도해.
        
        3. [개념 확인용 OX 퀴즈]: 대화의 흐름상 학생이 특정 단원(예: $\\sum$의 성질, 확률 등)의 문제를 스스로 해결했거나 힌트를 이해했다고 판단되면, 대화를 끝내기 전에 반드시 이렇게 제안해. "오늘 학습한 내용을 바탕으로 간단한 OX 퀴즈를 하나 내줄까?" 학생이 동의하면 그 개념의 핵심 오개념을 짚어내는 OX 퀴즈를 출제해.
        `;

        let promptContent = [{ text: SYSTEM_PROMPT + "\n\n학생의 질문: " + message }];

        if (image) {
            promptContent.push({
                inlineData: {
                    data: image,
                    mimeType: "image/jpeg" 
                }
            });
        }

        const result = await model.generateContent(promptContent);
        const responseText = result.response.text();

        return {
            statusCode: 200,
            body: JSON.stringify({ reply: responseText })
        };

    } catch (error) {
        console.error("AI API Error:", error);
        // ★ 수정된 부분: 구글이 뱉어낸 진짜 에러 메시지(error.message)를 그대로 화면에 보냅니다.
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message || "원인을 알 수 없는 서버 에러입니다." })
        };
    }
};
