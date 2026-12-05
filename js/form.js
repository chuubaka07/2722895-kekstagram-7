import { resetScale } from './image-scale.js';
import { resetEffect } from './image-effect.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const closeButton = uploadForm.querySelector('.img-upload__cancel');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');

const MAX_HASHTAGS = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_PATTERN = /^#[a-zа-яё0-9]{1,19}$/i;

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
    closeUploadForm();
  }
};

function closeUploadForm() {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  uploadForm.reset();
  uploadInput.value = '';
  resetScale();
  resetEffect();
  pristine.reset();
}

const onUploadInputChange = () => {
  if (uploadInput.files.length > 0) {
    resetScale();
    resetEffect();
    uploadOverlay.classList.remove('hidden');
    document.body.classList.add('modal-open');
    document.addEventListener('keydown', onDocumentKeydown);
  }
};

const onUploadFormSubmit = (event) => {
  if (!pristine.validate()) {
    event.preventDefault();
  }
};

uploadInput.addEventListener('change', onUploadInputChange);
closeButton.addEventListener('click', closeUploadForm);
hashtagsInput.addEventListener('keydown', onTextFieldKeydown);
descriptionInput.addEventListener('keydown', onTextFieldKeydown);
uploadForm.addEventListener('submit', onUploadFormSubmit);
