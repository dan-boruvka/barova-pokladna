import '@fontsource/barlow-semi-condensed/latin-500.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource/barlow-semi-condensed/latin-ext-500.css';
import '@fontsource/barlow-semi-condensed/latin-ext-600.css';
import '@fontsource/barlow-semi-condensed/latin-ext-700.css';
import { render } from 'preact';
import './obrazovky/pixely';
import { App } from './App';
import { zapniRychleTukani } from './obrazovky/tuknuti';
import './obrazovky/styl.css';

// Posluchač dotyku zároveň zařídí, že iPad ukáže stisk tlačítka (:active).
zapniRychleTukani();

render(<App />, document.getElementById('app')!);
