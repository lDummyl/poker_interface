interface UploadResponse {
  filename: string;
  path: string;
  size: number;
}

const dropZone = document.getElementById('dropZone') as HTMLDivElement;
const fileInput = document.getElementById('fileInput') as HTMLInputElement;
const toast = document.getElementById('toast') as HTMLDivElement;

let toastTimer: number | undefined;

function showToast(message: string, isError: boolean = false): void {
  toast.textContent = message;
  toast.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

async function uploadFile(file: File): Promise<void> {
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

    const data: UploadResponse = await response.json();
    showToast(`\u2714 Сохранено: ${data.filename} (${Math.round(data.size / 1024)} KB)`);
  } catch {
    showToast('\u2718 Ошибка загрузки', true);
  } finally {
    dropZone.classList.remove('loading');
  }
}

function handleFiles(files: FileList): void {
  Array.from(files).forEach((file) => {
    if (!file.type.startsWith('image/')) {
      showToast('\u2718 Только изображения', true);
      return;
    }
    uploadFile(file);
  });
}

dropZone.addEventListener('dragover', (e: DragEvent) => {
  e.preventDefault();
  e.stopPropagation();
  dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', (e: DragEvent) => {
  e.preventDefault();
  e.stopPropagation();
  dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e: DragEvent) => {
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
