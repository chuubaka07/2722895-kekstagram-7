import { getPhotos } from './api.js';
import { renderThumbnails } from './thumbnails.js';
import { initFilters } from './filters.js';
import './form.js';

const pictures = document.querySelector('.pictures');
const loadError = document.querySelector('#data-error').content.querySelector('.data-error').cloneNode(true);

const loadGallery = async () => {
  loadError.remove();
  try {
    const photos = await getPhotos();
    renderThumbnails(photos);
    initFilters(photos, renderThumbnails);
  } catch (error) {
    pictures.before(loadError);
  }
};

loadError.querySelector('button').addEventListener('click', loadGallery);
loadGallery();
