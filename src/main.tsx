import '@fontsource/barlow-semi-condensed/latin-500.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource/barlow-semi-condensed/latin-ext-500.css';
import '@fontsource/barlow-semi-condensed/latin-ext-600.css';
import '@fontsource/barlow-semi-condensed/latin-ext-700.css';
import { render } from 'preact';
import './obrazovky/pixely';
import { App } from './App';
import './obrazovky/styl.css';

// Bez toho iPad neukáže stisk tlačítka (:active).
document.addEventListener('touchstart', () => {}, { passive: true });

render(<App />, document.getElementById('app')!);
