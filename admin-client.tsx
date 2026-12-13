import {hydrateRoot} from 'react-dom/client';
import Admin from './components/Admin';

const {initial}=JSON.parse(document.getElementById('initial-data')!.textContent!);
hydrateRoot(document.getElementById('app')!,<Admin initial={initial}/>);
