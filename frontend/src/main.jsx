import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './app/providers/AuthProvider.jsx';
import { CartProvider } from './app/providers/CartProvider.jsx';
import { NotificationProvider } from './app/providers/NotificationProvider.jsx';
import { SocketProvider } from './app/providers/SocketProvider.jsx';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><AuthProvider><CartProvider><NotificationProvider><SocketProvider><App /></SocketProvider></NotificationProvider></CartProvider></AuthProvider></BrowserRouter></React.StrictMode>,
);