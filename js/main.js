import { getPhotos } from './api.js';
import { renderThumbnails } from './thumbnails.js';
import { initFilters } from './filters.js';
import './form.js';

const loadError = document.querySelector('.data-error');

const loadGallery = async () => {
  loadError.classList.add('hidden');
  try {
    const photos = await getPhotos();
    renderThumbnails(photos);
    initFilters(photos, renderThumbnails);
  } catch (error) {
    loadError.classList.remove('hidden');
  }
};

loadError.querySelector('button').addEventListener('click', loadGallery);
loadGallery();
