"use strict";
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const toast = document.getElementById('toast');
let toastTimer;
function showToast(message, isError = false) {
    toast.textContent = message;
    toast.className = 'toast show' + (isError ? ' error' : '');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}
async function uploadFile(file) {
    dropZone.classList.add('loading');
    showToast('Сохраняю...');
    const formData = new FormData();
    formData.append('image', file);
    try {
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData,
        });
        if (!response.ok) {
            throw new Error('Upload failed');
        }
        const data = await response.json();
        showToast(`\u2714 Сохранено: ${data.filename} (${Math.round(data.size / 1024)} KB)`);
    }
    catch {
        showToast('\u2718 Ошибка загрузки', true);
    }
    finally {
        dropZone.classList.remove('loading');
    }
}
function handleFiles(files) {
    Array.from(files).forEach((file) => {
        if (!file.type.startsWith('image/')) {
            showToast('\u2718 Только изображения', true);
            return;
        }
        uploadFile(file);
    });
}
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('dragover');
});
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer?.files) {
        handleFiles(e.dataTransfer.files);
    }
});
dropZone.addEventListener('click', () => {
    fileInput.click();
});
fileInput.addEventListener('change', () => {
    if (fileInput.files) {
        handleFiles(fileInput.files);
        fileInput.value = '';
    }
});
