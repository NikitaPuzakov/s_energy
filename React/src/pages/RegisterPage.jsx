/* Страница "Регистрация" */
import { useState } from 'react';
import base_URL from "../config/Config"
import './styles/RegisterPage.css'
import UsersSelect from '../context/UsersSelect' // Импорт значений для выпадающих списков


// Создаём функциональный компонент RegisterPage
const RegisterPage = () => {
  // Создаем объект formData с полями (users_users_surname, users_users_name, users_users_patronymic, users_working_email, users_personal_email, users_phone, users_second_phone, users_transmitter, users_position, users_num_for_se, users_workplace, users_department, users_subject, users_company, users_password, users_confirm_password) с изначальным значением - пустая строка ('')
  // setFormData — функция для обновления состояния
  const [formData, setFormData] = useState({users_surname: '', 
    users_name: '', 
    users_patronymic: '', 
    users_working_email: '', 
    users_personal_email: '', 
    users_phone: '', 
    users_second_phone: '', 
    users_transmitter: '', 
    users_position: '', 
    users_employees_number: '', 
    users_workplace: '', 
    users_department: '', 
    users_subject: '', 
    users_company: '', 
    users_password: '', 
    users_confirm_password: '',});

  // В процессе работы приложения formData будет динамически обновляться при вводе данных в поля формы
  const { WorkplaceOptions, DepartmentOptions, SubjectOptions, CompanyOptions } = UsersSelect(); // Получаем значения для выпадающих списков через модуль UsersSelect (React/src/context/UsersSelect.jsx)
  const [errors, setErrors] = useState(''); // errors получает начальное значение - пустая строка ('')

  // 1) При вводе в поле формы срабатывает onChange, передавая событие form_change
  // 2) Из form_change.target извлекаются name (имя поля) и value (введённый текст)
  // 3) setFormData обновляет состояние:
  //    ...prevState — сохраняет все предыдущие поля без изменений
  //    [name]: value — динамически обновляет поле с именем name новым значением value
  const handleChange = (form_change) => {
    form_change.preventDefault();
    const { name, value } = form_change.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };


  const handleSubmit = async (form_change) => {
    form_change.preventDefault(); // Отменяет стандартную отправку формы (перезагрузку страницы)
    setErrors(''); // Очищаем предыдущие ошибки

    // Функция, которая принимает на вход все данные, введенные пользователем (formData)
    // и проверяет все поля. Если есть поля с пустой строкой (''), то она преобразует их в null
    function emptyStrToNull(formData) {
      const newData = {};
        for (const key in formData) {
          if (formData.hasOwnProperty(key)) {
            newData[key] = formData[key] === '' ? null : formData[key];
          }
        }
      return newData;
}

    // Функция, которая принимает на вход все данные, введенные пользователем (formData)
    // и убирает из всех телефонных номеров и рации (users_phone, users_second_phone и users_transmitter) все символы и пробелы, оставляя только цифры
    function cleanPhoneNumber(formData) {
      if (formData.users_phone !== '') {
        formData.users_phone = formData.users_phone.replace(/\D/g, '');
      }
      if (formData.users_second_phone !== '') {
        formData.users_second_phone = formData.users_second_phone.replace(/\D/g, '');
      }
      if (formData.users_transmitter !== '') {
        formData.users_transmitter = formData.users_transmitter.replace(/\D/g, '');
      }
      return formData;
    }
    // Вызываем функцию cleanPhoneNumber и оцищаем телефонные номера и номер рации
    setFormData(cleanPhoneNumber(formData));



    const newErrors = []; // Временный массив для сбора ошибок

    // Константа, которая содержит регулярное выражение для проверки написания email адреса
    const regex = /^[^@]+@[^@]+\.[^@]{2,}$/;

    // Проверка написания рабочего email адреса
    if (!regex.test(formData.users_working_email)) {
      newErrors.push('Ошибка в написании рабочего email адреса');
    }

    // Проверка написания личного email адреса
    // Если адрес email равен пустой строке - тогда не записываем ошибку в newErrors
    // Это сделано для того, чтобы поле было не обязательным для заполнения
    if (formData.users_personal_email !== '') {
      if (!regex.test(formData.users_personal_email)) {
        newErrors.push('Ошибка в написании личного email адреса');
      }
    }

    // Проверка количества цифр в телефоне для связи
    if (formData.users_phone.length !== 11) {
      newErrors.push('В номере телефона должно быть ровно 11 цифр');
    }

    // Проверка количества цифр в сотовом телефоне для связи
    // Если номер телефона равен пустой строке - тогда не записываем ошибку в newErrors
    // Это сделано для того, чтобы поле было не обязательным для заполнения
    if (formData.users_second_phone !== '') {
      if (formData.users_second_phone.length !== 11) {
        newErrors.push('В номере сотового телефона должно быть ровно 11 цифр');
      }
    }
  
    // Проверка количества цифр в номере рации
    // Если номер рации равен пустой строке - тогда не записываем ошибку в newErrors
    // Это сделано для того, чтобы поле было не обязательным для заполнения
    if (formData.users_transmitter !== '') {
      if (formData.users_transmitter.length !== 4) {
        newErrors.push('В номере рации должно быть ровно 4 цифры');
      }
    }

    // Проверка написания номера сотрудника (для СЭ)
    // Если номер равен пустой строке - тогда не записываем ошибку в newErrors
    // Это сделано для того, чтобы поле было не обязательным для заполнения
    if (formData.users_employees_number !== '') {
      if (formData.users_employees_number.length !== 10) {
        newErrors.push('Ошибка в написании номера сотрудника (для СЭ). В номере должно быть ровно 10 символов');
      }
    }

    // Проверка совпадения паролей
    if (formData.users_password !== formData.users_confirm_password) {
      newErrors.push('Пароли не совпадают');
    }

    // Если есть ошибки валидации, обновляем состояние и прерываем выполнение
    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }



    // fetch отправляет POST‑запрос на сервер:
    // URL: base_URL + '/register'
    // метод: POST
    // заголовок: Content-Type: application/json (указывает, что данные в формате JSON)
    // тело запроса: JSON.stringify(formData) — преобразует объект formData в строку JSON для отправки
    try {
      // Вызываем функцию emptyStrToNull и преобразуем пустые строки ('') в null
      const dataWithNull = emptyStrToNull(formData);
      // Отправляем запрос на бэкенд
      const response = await fetch(base_URL + '/users/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', //обязательная строчка, чтобы записывать refresh-токен в cookies
        body: JSON.stringify(dataWithNull)
      });
      
      const data = await response.json(); // Получаем ответ с бэкенда
      // Обрабатываем ответ от бэкенда:

      // При успешной регистрации:
      if (data.access_token && data.access_token !== false) { // Если access_token с бэкенда имеет значение отличное от false
        localStorage.setItem('access_token', data.access_token); // Сохраняем токен в localStorage
        window.location.href = '/personal_account'; // Перенаправляем пользователя в личный кабинет

      // При ошибке в авторизации:
      } else { 
          setErrors([...data.errors]); // Добавляем в массив ошибок сообщение об ошибке(ах) с бэкенда 
                                       // (если такой username и/или email уже зарегистрирован(ы))
          return;
      }

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  return (
    /* Форма ввода данных для регистрации */
    <form onSubmit={handleSubmit}>
      <label className='header_text'>Создать нового пользователя</label>
      <br />
      <label className='ordinary_text'>Заполните данные ниже для создания нового пользователя системы. Это займет всего несколько минут</label>
      <br />
      <label className='red_ordinary_text'>Возможно, Вы уже были ранее добавлены администратором, поэтому при заполнении система Вам на это укажет</label>
      <br />
      <label className='ordinary_text'>В случае отсутствия каких-либо данных в списках - свяжитесь с <a href="#" className='href_on_white'>администратором</a></label>
      <br />
      <br />
      
      <div className='main'>
      <div className='part_of_form'>
      {/* Поле "Фамилия" */}
      <div className='block_of_field'>
        <label className='field_name'>Фамилия*</label>
        <br />
        <input type="text" maxlength="40" id="users_surname" name="users_surname" placeholder="Введите Вашу фамилию" value={formData.users_surname} onChange={handleChange} required />
      </div>

      {/* Поле "Имя" */}
      <div className='block_of_field'>
        <label className='field_name'>Имя*</label>
        <br />
        <input type="text" maxlength="40" id="users_name" name="users_name" placeholder="Введите Ваше имя" value={formData.users_name} onChange={handleChange} required />
      </div>

      {/* Поле "Отчество" */}
      <div className='block_of_field'>
        <label className='field_name'>Отчество</label>
        <br />
        <input type="text" maxlength="40" id="users_patronymic" name="users_patronymic" placeholder="Введите Ваше отчество (при наличии)" value={formData.users_patronymic} onChange={handleChange} />
      </div>

      {/* Поле "Рабочая электронная почта" */}
      <div className='block_of_field'>
        <label className='field_name'>Рабочая электронная почта (используется в качестве логина)*</label>
        <br />
        <input type="email" maxlength="40" id="users_working_email" name="users_working_email" placeholder="Введите адрес Вашей рабочей электронной почты" value={formData.users_working_email} onChange={handleChange} required />
      </div>

      {/* Поле "Личная электронная почта" */}
      <div className='block_of_field'>
        <label className='field_name'>Личная электронная почта</label>
        <br />
        <input type="email" maxlength="40" id="users_personal_email" name="users_personal_email" placeholder="Введите адрес Вашей личной электронной почты" value={formData.users_personal_email} onChange={handleChange} />
      </div>

      {/* Поле "Номер телефона для связи" */}
      <div className='block_of_field'>
        <label className='field_name'>Номер телефона для связи*</label>
        <br />
        <input type="text" id="users_phone" name="users_phone" placeholder="Введите Ваш номер телефона (напр. +7 4242 123456)" value={formData.users_phone} onChange={handleChange} required />
      </div>

      {/* Поле "Запасной номер телефона для связи" */}
      <div className='block_of_field'>
        <label className='field_name'>Номер сотового телефона для связи</label>
        <br />
        <input type="text" id="users_second_phone" name="users_second_phone" placeholder="Введите Ваш номер сотового телефона (напр. +7 952 1234567)" value={formData.users_second_phone} onChange={handleChange} />
      </div>

      {/* Поле "Рация" */}
      <div className='block_of_field'>
        <label className='field_name'>Рация для связи</label>
        <br />
        <input type="number" id="users_transmitter" name="users_transmitter" placeholder="Введите 4 цифры номера Вашей рации (при наличии)" value={formData.users_transmitter} onChange={handleChange} />
      </div>
      

      <div className='block_of_checkbox'>
        <label className='field_name'>Я согласен с:</label>
      <br />
      <div className='block_of_checkbox_1'>
      <input type="checkbox" name="subscribe" required />

      <label className='field_name'><a href="/user_agreement" className='href_on_white'>Пользовательским соглашением</a></label>
      <br />
      </div>

      <div className='block_of_checkbox_1'>
      <input type="checkbox" name="subscribe" required />

      <label className='field_name'><a href="/conf_info" className='href_on_white'>Политикой конфиденциальности личной информации и данных</a></label>
      <br />
      </div>
      </div>
      </div>

      
      <div className='part_of_form'>
      {/* Поле "Должность" */}
      <div className='block_of_field'>
        <label className='field_name'>Должность*</label>
        <br />
        <input type="text" maxlength="40" id="users_position" name="users_position" placeholder="Введите Вашу должность" value={formData.users_position} onChange={handleChange} required />
      </div>

      {/* Поле "Номер сотрудника" */}
      <div className='block_of_field'>
        <label className='field_name'>Номер сотрудника (для сотрудников СЭ)</label>
        <br />
        <input type="text" maxlength="10" id="users_employees_number" name="users_employees_number" placeholder="Введите Ваш номер сотрудника" value={formData.users_employees_number} onChange={handleChange} />
      </div>

      {/* Поле для выбора "Место работы (Объект)" - получает варианты для выбора с бэкенда из БД */}
      <div className='block_of_field'>
        <label className='field_name'>Место работы (Объект)*</label>
        <br />
        <select
          id="users_workplace"
          name="users_workplace"
          value={formData.users_workplace}
          onChange={handleChange}
          required
        >
          <option value="">Выберите из списка место Вашей работы (напр. ОБТК)</option>
          <WorkplaceOptions />
        </select>
      </div>

      {/* Поле для выбора "Отдел / Служба" - получает варианты для выбора с бэкенда из БД */}
      <div className='block_of_field'>
        <label className='field_name'>Отдел / Служба*</label>
        <br />
        <select
          id="users_department"
          name="users_department"
          value={formData.users_department}
          onChange={handleChange}
          required
        >
          <option value="">Выберите из списка Ваш отдел (напр. ТОиР)</option>
          <DepartmentOptions />
        </select>
      </div>

      {/* Поле для выбора "Дисциплина" - получает варианты для выбора с бэкенда из БД */}
      <div className='block_of_field'>
        <label className='field_name'>Дисциплина*</label>
        <br />
        <select
          id="users_subject"
          name="users_subject"
          value={formData.users_subject}
          onChange={handleChange}
          required
        >
          <option value="">Выберите из списка свою дисциплину</option>
          <SubjectOptions />
        </select>
      </div>

      {/* Поле для выбора "Компания" - получает варианты для выбора с бэкенда из БД */}
      <div className='block_of_field'>
        <label className='field_name'>Компания*</label>
        <br />
        <select
          id="users_company"
          name="users_company"
          value={formData.users_company}
          onChange={handleChange}
          required
        >
          <option value="">Выберите из списка свою компанию</option>
          <CompanyOptions />
        </select>
      </div>

      {/* Поле "Пароль" */}
      <div className='block_of_field'>
        <label className='field_name'>Пароль*</label>
        <br />
        <input type="password" id="users_password" name="users_password" placeholder="Введите пароль" value={formData.users_password} onChange={handleChange} required />
      </div>

            {/* Поле "Повторите пароль" */}
      <div className='block_of_field'>
        <label className='field_name'>Повторите пароль*</label>
        <br />
        <input type="password" id="users_confirm_password" name="users_confirm_password" placeholder="Повторите пароль" value={formData.users_confirm_password} onChange={handleChange} required />
      </div>

      {/* Отображение ошибок */}
      {errors.length > 0 && (
        <div className="error-message">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
        </div>
      )}


      {/* Кнопка "Зарегистрироваться" */}
    <div className='button_block'>
      <button type="submit" className='btn_reg'>Создать нового пользователя</button>
    </div>
    </div>
    </div>
    </form>
  );
};

export default RegisterPage;