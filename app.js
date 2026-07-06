const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const imageUpload = document.getElementById('image-upload');
const fileNameDisplay = document.getElementById('file-name');

let base64Image = null; 

imageUpload.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        fileNameDisplay.textContent = file.name;
        const reader = new FileReader();
        reader.onloadend = function() {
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

    const selectedTone = document.querySelector('input[name="tone"]:checked').value;

    appendMessage(text, 'user', base64Image);
    userInput.value = '';
    
    const imageToSend = base64Image; 
    base64Image = null;
    imageUpload.value = '';
    fileNameDisplay.textContent = '';

    const loadingId = appendMessage("생각하는 중...", 'bot');

    try {
        const response = await fetch('/.netlify/functions/chat', {
            method: 'POST',
            body: JSON.stringify({
                message: text,
                image: imageToSend,
                tone: selectedTone
            })
        });

        const data = await response.json();
        
        // 로딩 메시지 지우기
        document.getElementById(loadingId).remove();
        
        // AI 답변이 있으면 출력, 서버 에러가 전달되면 화면에 에러 표시
        if (data.reply) {
            appendMessage(data.reply, 'bot');
        } else if (data.error) {
            appendMessage(`⚠️ AI 엔진 오류: ${data.error}`, 'bot');
        }

    } catch (error) {
        document.getElementById(loadingId).innerText = "🚨 시스템 연결 오류가 발생했습니다. (Netlify 설정 확인 필요)";
    }
}

function appendMessage(text, sender, imageBase64 = null) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);
    msgDiv.id = 'msg-' + Date.now(); 
    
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
