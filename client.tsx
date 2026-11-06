import {hydrateRoot} from 'react-dom/client';
import App from './App';
hydrateRoot(document.getElementById('app')!,<App {...JSON.parse(document.getElementById('initial-data')!.textContent!)}/>);
