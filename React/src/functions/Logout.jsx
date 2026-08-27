// Этот код содержит функцию для выхода из аккаунта:
// 1) Удаляет refresh-токен из cookies (через запрос на бэкенд)
// 2) Удаляет access_token из localStorage
// 3) Перенаправляет пользователя на страницу авторизации (/login)

import base_URL from "../config/Config" // Импортируем базовый URL, чтобы знать, где наш бэкенд


const Logout = async () => {
    try {
        // Отправляем GET-запрос на бэкенд для удаления cookies
        const response = await fetch(base_URL + '/users/logout/', {
          method: 'GET',
          credentials: 'include', //обязательная строчка, чтобы удалить refresh-токен из cookies
          headers: {
            'Content-Type': 'application/json',
          }
        });

        if (!response.ok) {
          throw new Error(`Ошибка выхода: ${response.status}`);
        }

      } catch (error) {
        console.error('Ошибка загрузки персональной страницы:', error);
      } finally {
        localStorage.removeItem('access_token'); // Удаляем access_token из localStorage
        window.location.href = '/login'; // Перенаправляем пользователя на страницу авторизации
      }
    };

export default Logout