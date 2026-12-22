import { createUniqueRandomIntegerGenerator } from './util.js';
import { renderThumbnails } from './thumbnails.js';

const RANDOM_COUNT = 10;
const RENDER_DELAY = 500;
const filters = document.querySelector('.img-filters');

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

const initFilters = (photos) => {
  let timeoutId;
  filters.classList.remove('img-filters--inactive');
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('.img-filters__button');
    if (!button) {
      return;
    }

    filters.querySelector('.img-filters__button--active').classList.remove('img-filters__button--active');
    button.classList.add('img-filters__button--active');
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => renderThumbnails(filterPhotos(photos, button.id)), RENDER_DELAY);
  });
};

export { initFilters };
