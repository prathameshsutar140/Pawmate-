import React from 'react';
import ReactDOM from 'react-dom/client';
import '../app/globals.css';
import { PawMateWorkspace } from '../components/PawMateWorkspace';
import { PetWindowApp } from './PetWindowApp';

const params = new URLSearchParams(window.location.search);
const isPetWindow = params.get('window') === 'pet';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isPetWindow ? <PetWindowApp /> : <PawMateWorkspace />}
  </React.StrictMode>
);
