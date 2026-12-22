import { sendPhoto } from './api.js';
import { showMessage } from './message.js';
import { resetScale } from './image-scale.js';
import { resetEffect } from './image-effect.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const preview = uploadForm.querySelector('.img-upload__preview img');
const effectPreviews = uploadForm.querySelectorAll('.effects__preview');
const defaultPreview = preview.src;
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');

const MAX_HASHTAGS = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_PATTERN = /^#[\p{L}\p{Nd}]{1,19}$/u;

let uploadController = null;
let previewUrl = null;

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
  preview.src = defaultPreview;
  effectPreviews.forEach((element) => {
    element.style.backgroundImage = '';
  });
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }
  resetScale();
  resetEffect();
  pristine.reset();
};

const onUploadInputChange = () => {
  const [file] = uploadInput.files;
  if (!file) {
    return;
  }

  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  effectPreviews.forEach((element) => {
    element.style.backgroundImage = `url("${previewUrl}")`;
  });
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
