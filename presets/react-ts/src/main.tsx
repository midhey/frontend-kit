import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import '../../../src/styles/main.scss';

function App() {
  const [isNight, setIsNight] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isNight) document.documentElement.dataset.theme = 'night';
    else delete document.documentElement.dataset.theme;

    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [isNight]);

  return (
    <main className="demo container" id="main">
      <header className="demo__header">
        <div className="demo__section">
          <p className="demo__eyebrow">React TypeScript</p>
          <h1>Тонкий React-пресет поверх общего foundation.</h1>
          <p className="demo__intro">
            Компоненты используют те же runtime-токены, Sass preset и asset pipeline, что и
            Vanilla-версия.
          </p>
        </div>
        <button
          className="button button--secondary"
          type="button"
          aria-pressed={isNight}
          onClick={() => setIsNight((value) => !value)}
        >
          {isNight ? 'Включить светлую тему' : 'Включить тёмную тему'}
        </button>
      </header>

      <div className="demo__grid">
        <section className="demo__surface" aria-labelledby="react-foundation-title">
          <h2 id="react-foundation-title">Общий style foundation</h2>
          <ul className="status-list">
            <li className="status-list__success">Семантические токены подключены</li>
            <li className="status-list__warning">Framework-код изолирован в пресете</li>
            <li className="status-list__danger">Raw-цвета по-прежнему запрещены</li>
          </ul>
        </section>

        <section className="demo__surface" aria-labelledby="react-state-title">
          <h2 id="react-state-title">Состояние React</h2>
          <p>Счётчик: {count}</p>
          <div className="demo__actions">
            <button className="button" type="button" onClick={() => setCount((value) => value + 1)}>
              Увеличить
            </button>
            <button
              className="button button--secondary"
              type="button"
              disabled={count === 0}
              onClick={() => setCount(0)}
            >
              Сбросить
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

const root = document.querySelector<HTMLDivElement>('#root');
if (!root) throw new Error('Корневой элемент #root не найден.');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
