// Этот код проверяет, можно ли допускать пользователя на защищенную страницу. 
// Если роль пользователя имеется среди ролей, допущенных к адресу, то пропускаем его на страницу
// Если роль пользователя отсутствует среди ролей, допущенных к адресу, 
// - при этом пользователь не авторизован (userRole равен 0), то перенаправляем его на /login
// - при этом пользователь авторизован (userRole больше 0), то перенаправляем его на /personal_account

import { Navigate, useLocation } from 'react-router-dom';
import { Outlet, useOutletContext } from 'react-router-dom';

const ProtectedRoute = ({ children, roles }) => { // roles - это роли, которые требуются для доступа к адресу
  const location = useLocation();
  const dataFromToken = useOutletContext(); // Получаем данные access-токена из родительского элемента
  const userRole = dataFromToken['users_role']; // Получаем роль пользователя из данных access-токена
  // Проверяем, есть ли роль пользователя среди ролей, допущенных к адресу
  if (roles && !roles.includes(userRole)) { // Если роль пользователя отсутствует среди ролей, допущенных к адресу
    // Если пользователь не зарегистрирован (userRole равно 0), то перенаправляем в "/login"
    if (userRole === 0) {
      // Перенаправляем на страницу входа, сохраняя текущий URL для возврата
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    // Если пользователь авторизован (userRole больше 0), то перенаправляем в "/personal_account"
    if (userRole > 0) {
      // Перенаправляем на страницу входа, сохраняя текущий URL для возврата
      return <Navigate to="/personal_account" state={{ from: location }} replace />;
    }
  }
  
  return <Outlet context={dataFromToken} />; // Передаем данные access-токена дочернему элементу
};

export default ProtectedRoute;
