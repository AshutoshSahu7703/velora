import { createBrowserRouter } from 'react-router-dom';
import { GuestOnly, ProtectedRoute, Root } from './components/RouteGuards';
import StoreLayout from './layouts/StoreLayout';
import AdminLayout from './layouts/AdminLayout';
import AuthPage from './pages/AuthPage';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Assistant from './pages/Assistant';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import ProductForm from './pages/admin/ProductForm';
import AdminOrders from './pages/admin/AdminOrders';

const router = createBrowserRouter([
  { element: <Root />, children: [
    { element: <StoreLayout />, children: [
      { path: '/', element: <Home /> },
      { path: '/shop', element: <Shop /> },
      { path: '/product/:slug', element: <ProductDetail /> },
      { path: '/cart', element: <Cart /> },
      { path: '/wishlist', element: <Wishlist /> },
      { path: '/assistant', element: <Assistant /> },
      { element: <ProtectedRoute />, children: [
        { path: '/checkout', element: <Checkout /> },
        { path: '/orders', element: <Orders /> },
        { path: '/orders/:id', element: <OrderDetail /> },
      ] },
    ] },
    { element: <GuestOnly />, children: [
      { path: '/login', element: <AuthPage mode="login" /> },
      { path: '/register', element: <AuthPage mode="register" /> },
    ] },
    { element: <ProtectedRoute admin />, children: [
      { path: '/admin', element: <AdminLayout />, children: [
        { index: true, element: <AdminDashboard /> },
        { path: 'products', element: <AdminProducts /> },
        { path: 'products/new', element: <ProductForm /> },
        { path: 'products/:slug/edit', element: <ProductForm /> },
        { path: 'orders', element: <AdminOrders /> },
      ] },
    ] },
    { path: '*', element: <NotFound /> },
  ] },
]);
export default router;
