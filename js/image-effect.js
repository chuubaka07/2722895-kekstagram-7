const effectLevel = document.querySelector('.img-upload__effect-level');
const effectSlider = effectLevel.querySelector('.effect-level__slider');
const effectValue = effectLevel.querySelector('.effect-level__value');
const effectInputs = document.querySelectorAll('.effects__radio');
const originalEffect = document.querySelector('#effect-none');
const previewImage = document.querySelector('.img-upload__preview img');

const EFFECTS = {
  chrome: { filter: 'grayscale', min: 0, max: 1, step: 0.1, unit: '' },
  sepia: { filter: 'sepia', min: 0, max: 1, step: 0.1, unit: '' },
  marvin: { filter: 'invert', min: 0, max: 100, step: 1, unit: '%' },
  phobos: { filter: 'blur', min: 0, max: 3, step: 0.1, unit: 'px' },
  heat: { filter: 'brightness', min: 1, max: 3, step: 0.1, unit: '' },
};

let currentEffect = 'none';

window.noUiSlider.create(effectSlider, {
  range: { min: 0, max: 1 },
  start: 1,
  step: 0.1,
  connect: 'lower',
});

const applyEffect = (value) => {
  const effect = EFFECTS[currentEffect];
  effectValue.value = value;
  previewImage.style.filter = `${effect.filter}(${value}${effect.unit})`;
};

effectSlider.noUiSlider.on('update', (values) => {
  if (currentEffect !== 'none') {
    applyEffect(Number(values[0]));
  }
});

const setEffect = (effectName) => {
  currentEffect = effectName;

  if (effectName === 'none') {
    effectLevel.classList.add('hidden');
    effectValue.value = '';
    previewImage.style.filter = '';
    return;
  }

  const effect = EFFECTS[effectName];
  effectLevel.classList.remove('hidden');
  effectSlider.noUiSlider.updateOptions({
    range: { min: effect.min, max: effect.max },
    start: effect.max,
    step: effect.step,
  });
  applyEffect(effect.max);
};

effectInputs.forEach((effectInput) => {
  effectInput.addEventListener('change', () => setEffect(effectInput.value));
});

const resetEffect = () => {
  originalEffect.checked = true;
  setEffect(originalEffect.value);
};
resetEffect();

export { resetEffect };
