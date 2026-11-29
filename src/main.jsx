import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// Styling imports
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';
import './styles/adult.css';
import './styles/kids.css';
import './styles/animations.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
