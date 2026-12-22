import { sendPhoto } from './api.js';
import { showMessage } from './message.js';
import { loadPreview, resetPreview } from './image-preview.js';
import { resetScale } from './image-scale.js';
import { resetEffect } from './image-effect.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const fileError = uploadForm.querySelector('.img-upload__file-error');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');

const MAX_HASHTAGS = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_PATTERN = /^#[\p{L}\p{Nd}]{1,19}$/u;

let uploadController = null;

const pristine = new window.Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__field-wrapper--error',
  successClass: 'img-upload__field-wrapper--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'text__error',
});

const getHashtags = (value) => value.trim() ? value.trim().split(/\s+/) : [];

pristine.addValidator(
  hashtagsInput,
  (value) => getHashtags(value).every((hashtag) => HASHTAG_PATTERN.test(hashtag)),
  'Хэш-тег должен начинаться с # и содержать от 1 до 19 букв или цифр',
  3,
  true
);

pristine.addValidator(
  hashtagsInput,
  (value) => getHashtags(value).length <= MAX_HASHTAGS,
  `Можно указать не больше ${MAX_HASHTAGS} хэш-тегов`,
  2,
  true
);

pristine.addValidator(
  hashtagsInput,
  (value) => {
    const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());
    return new Set(hashtags).size === hashtags.length;
  },
  'Хэш-теги не должны повторяться',
  1,
  true
);

pristine.addValidator(
  descriptionInput,
  (value) => value.length <= MAX_COMMENT_LENGTH,
  `Комментарий не должен быть длиннее ${MAX_COMMENT_LENGTH} символов`
);

const onTextFieldKeydown = (event) => {
  if (event.key === 'Escape') {
    event.stopPropagation();
  }
};

const onDocumentKeydown = (event) => {
  if (event.key === 'Escape') {
    uploadForm.reset();
  }
};

const onUploadFormReset = () => {
  if (uploadController) {
    uploadController.abort();
    uploadController = null;
  }
  submitButton.disabled = false;
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  fileError.textContent = '';
  resetPreview();
  resetScale();
  resetEffect();
  pristine.reset();
};

const onUploadInputChange = async () => {
  const [file] = uploadInput.files;
  if (!file) {
    uploadForm.reset();
    return;
  }

  const isSupported = file.type
    ? uploadInput.accept.split(',').includes(file.type)
    : /\.(jpe?g|png)$/i.test(file.name);
  if (!isSupported) {
    uploadForm.reset();
    fileError.textContent = 'Выберите фотографию в формате JPEG или PNG.';
    return;
  }

  fileError.textContent = '';
  try {
    await loadPreview(file);
  } catch (error) {
    if (uploadInput.files[0] === file) {
      uploadForm.reset();
      fileError.textContent = 'Не удалось открыть фотографию. Выберите другой файл.';
    }
    return;
  }

  if (uploadInput.files[0] !== file) {
    return;
  }
  resetScale();
  resetEffect();
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
};

const onUploadFormSubmit = async (event) => {
  event.preventDefault();
  if (uploadController || !pristine.validate()) {
    return;
  }

  uploadController = new AbortController();
  const { signal } = uploadController;
  submitButton.disabled = true;
  try {
    await sendPhoto(new FormData(uploadForm), signal);
  } catch (error) {
    if (!signal.aborted) {
      showMessage('error');
    }
    return;
  } finally {
    if (!signal.aborted) {
      uploadController = null;
      submitButton.disabled = false;
    }
  }

  if (!signal.aborted) {
    uploadForm.reset();
    showMessage('success');
  }
};

uploadInput.addEventListener('change', onUploadInputChange);
uploadForm.addEventListener('reset', onUploadFormReset);
hashtagsInput.addEventListener('keydown', onTextFieldKeydown);
descriptionInput.addEventListener('keydown', onTextFieldKeydown);
uploadForm.addEventListener('submit', onUploadFormSubmit);
