// Этот код получает access-токен из лоадера:
// - если access-токен получен - расшифровывает его и отправляет данные дальше
// - если access-токен не получен (токена нет) - приписывает пользователю роль = 0

import { jwtDecode } from 'jwt-decode'; // Библиотека для получения информации из access-токена
import { useLoaderData, Outlet } from 'react-router-dom';

const AccessTokenData = ({ children }) => {
  const access_token = useLoaderData(); // Извлекаем данные access-токена из лоадера

    if (access_token != null) { // Если токен из лоадера получен
      const decodedPayload = jwtDecode(access_token); // Расшифровываем этот токен
      const result = decodedPayload; // Возвращаем данные из токена
      return <Outlet context={result} />;
    } else { // Если токен, полученный из лоадера равен null (то есть, нет никакого токена)
      const result = {users_role: 0}; // Записываем, что роль пользователя = 0
      return <Outlet context={result} />;
      }
};

export default AccessTokenData;