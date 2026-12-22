const showMessage = (type) => {
  const template = document.querySelector(`#${type}`);
  const message = template.content.firstElementChild.cloneNode(true);
  const button = message.querySelector('button');
  const previousFocus = document.activeElement;
  const main = document.querySelector('main');

  function closeMessage() {
    document.removeEventListener('keydown', onMessageKeydown, true);
    message.remove();
    main.inert = false;
    previousFocus.focus();
  }

  function onMessageKeydown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeMessage();
    }
  }

  button.addEventListener('click', closeMessage);
  message.addEventListener('click', (event) => {
    if (event.target === message) {
      closeMessage();
    }
  });
  document.addEventListener('keydown', onMessageKeydown, true);
  document.body.append(message);
  main.inert = true;
  button.focus();
};

export { showMessage };
