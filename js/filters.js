import { createUniqueRandomIntegerGenerator, debounce } from './util.js';

const RANDOM_COUNT = 10;
const RENDER_DELAY = 500;
const filters = document.querySelector('.img-filters');
const buttons = filters.querySelectorAll('.img-filters__button');

const getRandomPhotos = (photos) => {
  const getIndex = createUniqueRandomIntegerGenerator(0, photos.length - 1);
  const count = Math.min(RANDOM_COUNT, photos.length);
  return Array.from({ length: count }, () => photos[getIndex()]);
};

const filterPhotos = (photos, filterId) => {
  switch (filterId) {
    case 'filter-random':
      return getRandomPhotos(photos);
    case 'filter-discussed':
      return photos.slice().sort((a, b) => b.comments.length - a.comments.length);
    default:
      return photos;
  }
};

const setActiveFilter = (selectedButton) => {
  buttons.forEach((button) => {
    const isActive = button === selectedButton;
    button.classList.toggle('img-filters__button--active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
};

const initFilters = (photos, onChange) => {
  const applyFilter = debounce((filterId) => {
    onChange(filterPhotos(photos, filterId));
  }, RENDER_DELAY);

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      setActiveFilter(button);
      applyFilter(button.id);
    });
  });

  setActiveFilter(filters.querySelector('#filter-default'));
  filters.classList.remove('img-filters--inactive');
};

export { initFilters };
