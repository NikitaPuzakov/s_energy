/***********************************************/
/* Api - перехватчик запросов с помощью Axios: */
/* 1) Он перехватывает запросы от фронтенда к  */
/*    бэкенду                                  */
/* 2) Извлекает из localstorage токен (access) */
/* 3) Добавляет токен (access) в запрос к      */
/*    бэкенду в Authorization:Bearer           */
/*                                             */
/* При 401 ошибке:                             */
/* 1) Фронтенд отправляет запрос с устаревшим  */
/*    access‑токеном                           */
/* 2) Бэкенд возвращает 401 Unauthorized       */
/* 3) Перехватчик перехватывает ошибку         */
/* 4) Отправляется запрос на обновление токена */
/* 5) Все последующие запросы ставятся в       */
/*    очередь                                  */
/* 6) При получении нового токена:             */
/*    - он сохраняется в localStorage          */
/*    - очередь запросов выполняется с новым   */
/*      токеном                                */
/*                                             */
/* 7) При ошибке получения нового токена:      */
/*    - очистка localStorage                   */
/*    - очистка cookies                        */
/*    - редирект на форму ввода                */
/*      логина и пароля                        */
/***********************************************/

import axios from "axios" // Импортирует библиотеку Axios
import base_URL from "../config/Config" // Импортирует адрес бэкенда из конфигурации
import Logout from '../functions/Logout'; // Функция выхода из аккаунта
// Создаёт экземпляр Axios: axiosApi
// axiosApi - основной экземпляр с перехватчиками (interceptors) для обычных запросов
// axiosApi используется для всех обычных запросов к API
const axiosApi = axios.create({
  baseURL: base_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, //обязательная строчка, чтобы записывать refresh-токен в cookies
});


/***********************************************/
/* Перехватчик запросов (Request Interceptor) */
/***********************************************/

// Извлекает из localStorage объект "access_token", содержащий access-токен
axiosApi.interceptors.request.use(
  (config) => {
    const access_token = localStorage.getItem("access_token");
    // Если в localStorage есть объект "access_token", 
    // то к запросу автоматически добавляется 
    // заголовок Authorization: Bearer <token>
    if (access_token) {
      config.headers.Authorization = `Bearer ${access_token}`;
    }
    // Если данные запроса — объект FormData, то удаляет заголовок Content-Type
    // Это нужно, потому что браузер автоматически устанавливает 
    // правильный Content-Type для FormData (с boundary), 
    // и ручное указание может вызвать ошибки
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    // Возвращает изменённую конфигурацию запроса
    return config;
  },
  (error) => Promise.reject(error)
);

/***********************************************/
/*  Обработка запросов от фронтенда к бэкенду  */
/***********************************************/

// isRefreshing — флаг, показывающий, идёт ли сейчас процесс обновления access токена
// Предотвращает множественные одновременные запросы на обновление
let isRefreshing = false;
// failedQueue — массив промисов, представляющих запросы, 
// которые получили 401 во время обновления токена
// То есть:
// 1) Мы отправили запрос на сервер, для которого нужна авторизация
// 2) Этот запрос не выполняется, т.к. у access-токена вышел срок годности
// 3) Мы изначальный вопрос ставим в очередь (failedQueue), а в это время обновляем access-токен
// 4) После получения нового access-токена запросы из очереди (failedQueue) будут выполнены
let failedQueue = [];
// processQueue — функция, которая для каждого промиса в очереди (failedQueue): 
// - либо выполняет его (resolve с новым токеном)
// - либо отклоняет (reject с ошибкой)
// очищает (failedQueue) очередь после обработки
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    error ? prom.reject(error) : prom.resolve(token);
  });
  failedQueue = [];
};

/***********************************************/
/* Перехватчик ответов (Response Interceptor)  */
/***********************************************/

// Перехватчик пропускает успешные ответы (response => response) 
// и обрабатывает ошибки (error)

axiosApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // Если бэкенд вернул 401 Unauthorized и запрос ещё не помечен как повторный (!_retry), 
    // то начинается процесс обновления токена
    if (error.response?.status === 401 && !originalRequest._retry) {
      const access_token = localStorage.getItem("access_token");

      // Если уже идёт обновление токена (isRefreshing === true), то: 
      // 1) Новый запрос ставится в очередь (failedQueue)
      // 2) После обновления все запросы из очереди (failedQueue) выполняются 
      //    с новым access-токеном
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(axiosApi(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      // Устанавливается флаг isRefreshing = true (т.е. сейчас идёт процесс обновления access токена)
      isRefreshing = true;

      // Создаёт экземпляр Axios: refreshAxios
      // refreshAxios - отдельный экземпляр без перехватчиков для запросов обновления токена
      // Это предотвращает рекурсию: если бы использовался только axiosApi, перехватчик мог бы снова и снова пытаться обновить токен
      // refreshAxios используется только для запроса "/users/refresh/" — чтобы не срабатывали перехватчики основного экземпляра
      const refreshAxios = axios.create({
        baseURL: base_URL,
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${access_token}`
        },
        withCredentials: true, //обязательная строчка, чтобы записывать refresh-токен в cookies
      });
      
      // Отправляется запрос на "/users/refresh/" через refreshAxios
      try {
        const res = await refreshAxios.post("/users/refresh/");
        // При успехе:
        // 1) Новый access‑токен сохраняется в localStorage
        // 2) processQueue выполняет все запросы из очереди
        // 3) Исходный запрос повторяется с новым токеном
        const newAccessToken = res.data;

        localStorage.setItem("access_token", newAccessToken);

        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosApi(originalRequest);

        // При ошибке:
        // 1) Очищается localStorage (удаляем объект "access_token")
        // 2) Очищается Cookies (удаляем объект "refresh_token")
        // 3) Пользователь перенаправляется на страницу входа ("/login")
        // 4) Отклоняется промис с ошибкой
      } catch (err) {
        processQueue(err, null);
        Logout(); // Вызываем функцию Logout, которая удаляет access_token и refresh_token и перенаправляет пользователя на страницу входа ("/login")
        return Promise.reject(err);
        // В конце выполнения кода устанавливается флаг isRefreshing = false, 
        // чтобы разрешить новые попытки обновления
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosApi;