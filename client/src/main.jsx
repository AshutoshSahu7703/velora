import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import { store } from './app/store';
import router from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <MotionConfig reducedMotion="user"><RouterProvider router={router} /></MotionConfig>
    <Toaster position="top-center" toastOptions={{ style: { fontSize: 14 } }} />
  </Provider>
);
