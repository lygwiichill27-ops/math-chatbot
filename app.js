const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const imageUpload = document.getElementById('image-upload');
const fileNameDisplay = document.getElementById('file-name');

let base64Image = null; // 이미지를 텍스트(base64)로 변환하여 저장할 변수

// 이미지 파일이 선택되었을 때의 처리
imageUpload.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        fileNameDisplay.textContent = file.name;
        const reader = new FileReader();
        reader.onloadend = function() {
            // "data:image/jpeg;base64," 부분을 제외하고 순수 데이터만 추출
            base64Image = reader.result.split(',')[1]; 
        }
        reader.readAsDataURL(file);
    }
});

function handleEnter(e) {
    if (e.key === 'Enter') sendMessage();
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text && !base64Image) return;

    // 1. 학생이 선택한 어투 가져오기
    const selectedTone = document.querySelector('input[name="tone"]:checked').value;

    // 2. 사용자 메시지 화면에 표시
    appendMessage(text, 'user', base64Image);
    userInput.value = '';
    
    // 데이터 복사 후 초기화 (다음 질문을 위해)
    const imageToSend = base64Image; 
    base64Image = null;
    imageUpload.value = '';
    fileNameDisplay.textContent = '';

    // 로딩 표시
    const loadingId = appendMessage("생각하는 중...", 'bot');

    try {
        // 3. Netlify Function으로 데이터 전송
        const response = await fetch('/.netlify/functions/chat', {
            method: 'POST',
            body: JSON.stringify({
                message: text,
                image: imageToSend,
                tone: selectedTone
            })
        });

        const data = await response.json();
        
        // 4. 로딩 메시지 지우고 AI 답변 표시
        document.getElementById(loadingId).remove();
        appendMessage(data.reply, 'bot');

    } catch (error) {
        document.getElementById(loadingId).innerText = "오류가 발생했습니다. 다시 시도해주세요.";
    }
}

function appendMessage(text, sender, imageBase64 = null) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);
    msgDiv.id = 'msg-' + Date.now(); // 임시 ID 부여 (로딩 삭제용)
    
    if (imageBase64) {
        const img = document.createElement('img');
        img.src = 'data:image/jpeg;base64,' + imageBase64;
        img.style.maxWidth = '200px';
        img.style.display = 'block';
        msgDiv.appendChild(img);
    }
    
    if (text) {
        const textSpan = document.createElement('span');
        textSpan.innerText = text;
        msgDiv.appendChild(textSpan);
    }
    
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msgDiv.id;
}