import './styles/main.scss';

import {
  isCoarsePointer,
  isHoverUnavailable,
  isSliding,
  lockScroll,
  pluralize,
  slideToggle,
  unlockScroll,
} from './lib/dom';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) throw new Error('Application root #app was not found.');

app.innerHTML = `
  <main class="demo container" id="main">
    <header class="demo__header">
      <div class="demo__section">
        <p class="demo__eyebrow">Frontend Kit</p>
        <h1>Компактная основа с чёткими границами.</h1>
        <p class="demo__intro">
          Runtime-токены управляют темами, типографикой и состояниями. Sass API содержит только инструменты времени сборки, а низкоуровневая библиотека не зависит от фреймворков.
        </p>
      </div>
      <button class="button button--secondary" id="theme-toggle" type="button" aria-pressed="false">
        Включить тёмную тему
      </button>
    </header>

    <div class="demo__grid">
      <section class="demo__surface" aria-labelledby="actions-title">
        <h2 id="actions-title">Действия и фокус</h2>
        <p>Перемещайтесь по элементам клавишей Tab, чтобы увидеть общее оформление фокуса.</p>
        <div class="demo__actions">
          <button class="button" type="button">Основное действие</button>
          <button class="button button--secondary" id="panel-toggle" type="button" aria-expanded="false" aria-controls="slide-panel">Показать подробности</button>
          <button class="button" type="button" disabled>Недоступно</button>
        </div>
        <div class="slide-panel" id="slide-panel" hidden>
          Этот переход использует независимую от фреймворков slide-утилиту и учитывает системную настройку уменьшения движения.
        </div>
      </section>

      <section class="demo__surface" aria-labelledby="tokens-title">
        <h2 id="tokens-title">Семантические токены состояний</h2>
        <ul class="status-list">
          <li class="status-list__success">Успех: всё готово</li>
          <li class="status-list__warning">Предупреждение: требуется внимание</li>
          <li class="status-list__danger">Ошибка: требуется действие</li>
        </ul>
        <p id="plural-demo"></p>
      </section>

      <section class="demo__surface" aria-labelledby="platform-title">
        <h2 id="platform-title">Возможности устройства</h2>
        <p class="capabilities" id="capabilities"></p>
        <div class="demo__actions">
          <button class="button button--secondary" id="open-dialog" type="button">Открыть модальное окно</button>
        </div>
      </section>
    </div>
  </main>

  <div class="demo-dialog" id="demo-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" hidden>
    <div class="demo-dialog__surface">
      <h2 id="dialog-title">Управляемая блокировка прокрутки</h2>
      <p>Фоновая страница не прокручивается, пока открыто это окно. Закройте его кнопкой, клавишей Escape или нажатием на затемнённую область.</p>
      <div class="demo__actions">
        <button class="button" id="close-dialog" type="button">Закрыть окно</button>
      </div>
    </div>
  </div>
`;

const themeToggle = document.querySelector<HTMLButtonElement>('#theme-toggle');
const panelToggle = document.querySelector<HTMLButtonElement>('#panel-toggle');
const panel = document.querySelector<HTMLElement>('#slide-panel');
const dialogTrigger = document.querySelector<HTMLButtonElement>('#open-dialog');
const dialog = document.querySelector<HTMLElement>('#demo-dialog');
const dialogClose = document.querySelector<HTMLButtonElement>('#close-dialog');
const pageContent = document.querySelector<HTMLElement>('#main');
const capabilities = document.querySelector<HTMLElement>('#capabilities');
const pluralDemo = document.querySelector<HTMLElement>('#plural-demo');

themeToggle?.addEventListener('click', () => {
  const isNight = document.documentElement.dataset.theme !== 'night';
  document.documentElement.dataset.theme = isNight ? 'night' : '';
  themeToggle.setAttribute('aria-pressed', String(isNight));
  themeToggle.textContent = isNight ? 'Включить светлую тему' : 'Включить тёмную тему';
});

panelToggle?.addEventListener('click', () => {
  if (isSliding(panel)) return;

  const willOpen = panel?.hidden ?? false;
  slideToggle(panel);
  panelToggle.setAttribute('aria-expanded', String(willOpen));
  panelToggle.textContent = willOpen ? 'Скрыть подробности' : 'Показать подробности';
});

function openDialog(): void {
  if (!dialog || !dialogTrigger || !dialogClose) return;

  dialog.hidden = false;
  if (pageContent) pageContent.inert = true;
  lockScroll();
  dialogTrigger.setAttribute('aria-expanded', 'true');
  dialogClose.focus();
}

function closeDialog(): void {
  if (!dialog || !dialogTrigger || dialog.hidden) return;

  dialog.hidden = true;
  if (pageContent) pageContent.inert = false;
  unlockScroll();
  dialogTrigger.setAttribute('aria-expanded', 'false');
  dialogTrigger.focus();
}

dialogTrigger?.setAttribute('aria-haspopup', 'dialog');
dialogTrigger?.setAttribute('aria-expanded', 'false');
dialogTrigger?.addEventListener('click', openDialog);
dialogClose?.addEventListener('click', closeDialog);
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && dialog && !dialog.hidden) closeDialog();
});

if (capabilities) {
  capabilities.textContent = `Указатель: ${isCoarsePointer() ? 'сенсорный' : 'точный или не определён'}; наведение: ${isHoverUnavailable() ? 'недоступно' : 'доступно или не определено'}.`;
}

if (pluralDemo) {
  const count = 24;
  pluralDemo.textContent = `${count} ${pluralize(count, { one: 'токен', few: 'токена', many: 'токенов' })}`;
}
