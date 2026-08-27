/* Страница "Войти" */
import { useState, useContext } from 'react';
import base_URL from "../config/Config"
import './styles/LoginPage.css'


// Создаём функциональный компонент LoginPage
const LoginPage = () => {
  // Создаем объект formData с двумя полями (email и password) с изначальным значением '' (пустая строка) 
  // setFormData — функция для обновления состояния
  const [formData, setFormData] = useState({username: '', password: ''});
  // В процессе работы приложения formData будет динамически обновляться при вводе данных в поля формы
  const [error, setError] = useState(''); // error получает начальное значение '' (пустая строка)

  // 1) При вводе в поле формы срабатывает onChange, передавая событие form_change
  // 2) Из form_change.target извлекаются name (имя поля) и value (введённый текст)
  // 3) setFormData обновляет состояние:
  //    ...prevState — сохраняет все предыдущие поля без изменений
  //    [name]: value — динамически обновляет поле с именем name новым значением value
  const handleChange = (form_change) => {
    const { name, value } = form_change.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };


  const handleSubmit = async (form_change) => {
    form_change.preventDefault(); // Отменяет стандартную отправку формы (перезагрузку страницы)
    setError(''); // Очищаем предыдущие ошибки


    // Создаём объект FormData для отправки данных в формате формы
    const formDataToSend = new FormData();
    formDataToSend.append('username', formData.username);
    formDataToSend.append('password', formData.password);


    // fetch отправляет POST‑запрос на сервер:
    // URL: base_URL + '/login'
    // метод: POST
    // заголовок: Content-Type: application/json (указывает, что данные в формате JSON)
    // тело запроса: JSON.stringify(formData) — преобразует объект formData в строку JSON для отправки
    try {
      const response = await fetch(base_URL + '/users/login/', {
        method: 'POST',
        // Не указываем заголовок Content-Type — браузер установит его автоматически
        // (будет multipart/form-data или application/x-www-form-urlencoded)
        credentials: 'include', //обязательная строчка, чтобы записывать refresh-токен в cookies
        body: formDataToSend
      });
      
      const data = await response.json(); // Получаем ответ с бэкенда
      // Обрабатываем ответ от бэкенда:

      // При успешной авторизации:
      if (data.access_token && data.access_token !== false) { // Если access_token с бэкенда имеет значение отличное от false
        localStorage.setItem('access_token', data.access_token); // Сохраняем токен в localStorage
        window.location.href = '/personal_account'; // Перенаправляем пользователя в личный кабинет

      // При ошибке в авторизации:
      } else { 
          setError('Неправильный email-адрес или пароль'); // Выводим пользователю сообщение 'Неправильный email-адрес или пароль'
      }

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setError('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  return (
    /* Форма ввода email и пароля */
    <form className='parent' onSubmit={handleSubmit}>
      {/* Поле "email" */}
      <div>
        <label className='field_name'>Email</label>
        <br />
        <input type="email" className='text_field' id="username" name="username" value={formData.username} onChange={handleChange} required />
      </div>
      <br />
      {/* Поле "Пароль" */}
      <div>
        <label className='field_name'>Пароль</label>
        <br />
        <input type="password" className='text_field' id="password" name="password" value={formData.password} onChange={handleChange} required />      </div>

      {/* Отображение ошибок */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <br />
      {/* Кнопка "Войти" */}
      <button
        type="submit"
        className='btn'
      >
        Войти
      </button>
    </form>
  );
};

export default LoginPage;