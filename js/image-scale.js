const smallerButton = document.querySelector('.scale__control--smaller');
const biggerButton = document.querySelector('.scale__control--bigger');
const scaleValue = document.querySelector('.scale__control--value');
const previewImage = document.querySelector('.img-upload__preview img');

const MIN_SCALE = 25;
const MAX_SCALE = 100;
const SCALE_STEP = 25;

const setScale = (value) => {
  scaleValue.value = `${value}%`;
  previewImage.style.transform = `scale(${value / 100})`;
};

const changeScale = (step) => {
  const currentScale = parseInt(scaleValue.value, 10);
  const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, currentScale + step));
  setScale(nextScale);
};

smallerButton.addEventListener('click', () => changeScale(-SCALE_STEP));
biggerButton.addEventListener('click', () => changeScale(SCALE_STEP));

const resetScale = () => setScale(MAX_SCALE);

export { resetScale };
