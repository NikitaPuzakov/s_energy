// Этот код проверяет, действителен ли access-токен пользователя, то есть является ли пользователь авторизованным.
// Срабатывает этот код каждый раз, когда пользователь переходит на новую страницу.
// Это делается для того, чтобы показывать пользователю в верхнем правом углу либо ссылку "Зарегистрироваться", либо ссылку "Личный кабинет", 
// а также для того, чтобы определять права доступа пользователя к тому или иному пути

// Чтобы понять, авторизован ли пользователь, данный код отправляет POST-запрос с вложенным access-токеном на бэкенд по адресу: '/users/status'.
// По этому адресу данный access-токен проверяется и с бэкенда возвращается: 
// 1) Если access-токен просто прошел проверку, то с бэкенда возвращается: 
//    {*тот же самый access-токен*}  
// 2) Если срок годности access-токена истек, то на бэкенде запрашивается refresh-токен, 
//    выполняется проверка refresh-токена и, если refresh-токен прошел проверку, 
//    то выдаются новые refresh и access - токены, refresh-токен обновляется в cookies,
//    а с бэкенда возвращается: 
//    {*новый access-токен*}  
// 3) Если access-токен не прошел проверку и его не удалось обновить, то с бэкенда возвращается: 
//    {None} 

// Как реагирует данный код на получение разных ответов с бэкенда:
// 1) Если бэкенд вернул: {*новый или старый access-токен*}
//    - записываем полученный с бэкенда access-токен в локальное хранилище
//    - возвращаем из лоадера access-токен
// 2) Если бэкенд вернул: {None}
//    - удаляем access - токен из локального хранилища
//    - удаляем refresh - токен из cookies
//    - возвращаем из лоадера null
import axios from "axios" // Импортирует библиотеку Axios
import base_URL from "../config/Config" // Импортируем базовый URL, чтобы знать, где наш бэкенд

// Функция AccessTokenFromBackend берет access-токен из локального хранилища, 
// проверяет этот access-токен на бэкенде, получает с бэкенда новый access-токен и 
// обновляет токен в локальном хранилище. Возвращает из функции полученный с бэкенда access-токен
export async function AccessTokenLoader() {

  const access_token = localStorage.getItem('access_token'); // Получаем access - токен из локального хранилища
  if (access_token) { // Если в локальном хранилище есть в наличии access - токен
    // Создаём экземпляр Axios: refreshAxios для запроса на бэкенд для проверки access-токена (и, при необходимости, замене access и refresh токенов)
    const refreshAxios = axios.create({
        baseURL: base_URL,
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${access_token}`
        },
        withCredentials: true, //обязательная строчка, чтобы записывать refresh-токен в cookies
      });

    try {
      const response = await refreshAxios.post("/users/refresh/"); // Делаем запрос на бэкенд

      const newAccessToken = response.data; // Расшифровываем ответ с бэкенда
      // Если получаем новый access - токен
      if (newAccessToken) {
        localStorage.setItem('access_token', newAccessToken); // Сохраняем access - токен в localStorage
        return newAccessToken; // Возвращаем из лоадера новый access - токен
        
        // Если новый access - токен не получен
      } else {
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
        }
          return null; // Возвращаем из лоадера null
        }
    } catch (error) {
      console.error('Ошибка проверки статуса:', error);
      }
  } else { // Если в локальном хранилище нет в наличии access - токена
    return null; // Возвращаем из лоадера null
    }
  };

