const preview = document.querySelector('.img-upload__preview img');
const effectPreviews = document.querySelectorAll('.effects__preview');
const defaultPreview = preview.getAttribute('src');

let previewUrl = null;

const resetPreview = () => {
  if (!previewUrl) {
    return;
  }
  URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  preview.src = defaultPreview;
  effectPreviews.forEach((element) => {
    element.style.backgroundImage = '';
  });
};

const loadPreview = async (file) => {
  resetPreview();
  const url = URL.createObjectURL(file);
  previewUrl = url;
  preview.src = url;
  await preview.decode();

  if (previewUrl === url) {
    effectPreviews.forEach((element) => {
      element.style.backgroundImage = `url("${url}")`;
    });
  }
};

export { loadPreview, resetPreview };
