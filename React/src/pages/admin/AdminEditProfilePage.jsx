/* Страница "Регистрация" */
import { useState, useEffect } from 'react';
import '../styles/RegisterPage.css'
import UsersSelect from '../../context/UsersSelect' // Импорт значений для выпадающих списков
import { useLocation, useOutletContext } from 'react-router-dom';
import api from "../../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import Modal from "../../components/Modal" // Шаблон модального окна
import { Link } from 'react-router-dom';


// Создаём функциональный компонент EditProfilePage
const AdminEditProfilePage = () => {



      // Переменные модального окна для удаления пользователя
      const [isModalSuccessProfileDelete, setIsModalSuccessProfileDelete] = useState(false); // Переменная, которая определяет, показывается ли модальное окно для подтверждения удаления пользователя
      const openModalSuccessProfileDelete = (data) => { // Переменная (функция), при вызове которой выполняются указанные в ней действия действия
        setIsModalSuccessProfileDelete(true);
      };


      // Переменные модального окна для удаления пользователя
      const [isModalDelOpen, setIsModalDelOpen] = useState(false); // Переменная, которая определяет, показывается ли модальное окно для подтверждения удаления пользователя
      const openModalDel = (data) => { // Переменная (функция), при вызове которой выполняются указанные в ней действия действия
        setIsModalDelOpen(true);
      };
      const closeModalDel = () => setIsModalDelOpen(false); // Функция для закрытия модального окна для подтверждения удаления пользователя
      // Конец переменных модального окна для удаления пользователя


    // Переменные модального окна с сообщением об изменении пароля
    const [isModalPasswordOpen, setIsModalPasswordOpen] = useState(false); // Переменная, которая определяет, показывается ли модальное окно с сообщением об изменении пароля
    const openModalPassword = () => { // Переменная (функция), при вызове которой выполняются указанные в ней действия действия
      setIsModalPasswordOpen(true);
    };
    const closeModalPassword = () => setIsModalPasswordOpen(false); // Функция для закрытия модального окна с сообщением об изменении пароля
    // Конец переменных модального окна с сообщением об изменении пароля




  const { state } = useLocation(); // state - это данные, переданные с предыдущей страницы:
                                   // state.users_id - id пользователя, данные которого редактируются
  const userId = state.users_id; // Получаем ID пользователя из данных state
  const [isLoading, setIsLoading] = useState(true); // Переменная, которая нужна для заглушки в виде надписи "Загрузка" на время, пока рендерится страница

  // Создаем объект formData с полями (users_users_surname, users_users_name, users_users_patronymic, users_working_email, users_personal_email, users_phone, users_second_phone, users_transmitter, users_position, users_num_for_se, users_workplace, users_department, users_subject, users_company, users_password, users_confirm_password) с изначальным значением - пустая строка ('')
  // setFormData — функция для обновления состояния
  const [formData, setFormData] = useState({
    users_id: '',
    users_surname: '', 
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
    users_role: '',
  });

  const [usersPassword, setUsersPassword] = useState(''); // Состояние для хранения нового пароля пользователя




  // В процессе работы приложения formData будет динамически обновляться при вводе данных в поля формы
  const { WorkplaceOptions, DepartmentOptions, SubjectOptions, CompanyOptions } = UsersSelect(); // Получаем значения для выпадающих списков через модуль UsersSelect (React/src/context/UsersSelect.jsx)
  const [errors, setErrors] = useState(''); // errors получает начальное значение - пустая строка ('')


  ///////////////////////////////////////////////////////////////////////////
  /////////////////// Блок для получения данных с бэкенда ///////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Функция, которая выполняет запрос на бэкенд и получает данные из БД с бэкенда
  const getDataFromBackend = async () => {
    try {
      const response = await api.post('/users/get_usres_data/', {users_id: userId});
      setFormData(response.data) // Сохраняем полученные с бэкенда данные в состояние данных формы

    } catch (error) {
      return (`Произошла ошибка: ${error.message}`);

    } finally {
      setIsLoading(false); // Завершаем загрузку
    }
  };

  // Выполняем запрос при монтировании компонента (это позволяет выполнять запрос на бэкенд один раз только при загрузке страницы)
    useEffect(() => {
      getDataFromBackend(); // Выполняем функцию с запросом на бэкенд
    }, []);

  ///////////////////////////////////////////////////////////////////////////
  /////////////// Конец блока для получения данных с бэкенда ////////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ///////////////// Блок для "онлайн" изменения полей формы /////////////////
  ///////////////////////////////////////////////////////////////////////////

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

  ///////////////////////////////////////////////////////////////////////////
  ////////////// Конец блока для "онлайн" изменения полей формы /////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ////////////////// Блок для очистки числовых полей формы //////////////////
  ///////////////////////////////////////////////////////////////////////////

    // Функция, которая принимает на вход все данные, введенные пользователем (formData)
    // и убирает из всех телефонных номеров и рации (users_phone, users_second_phone и users_transmitter) все символы и пробелы, оставляя только цифры
    function cleanPhoneNumber(formData) {
      if (formData.users_phone !== '') {
        if (typeof formData.users_phone === 'string') {

          formData.users_phone = formData.users_phone.replace(/\D/g, '');
        }
      }
      if (formData.users_second_phone !== '') {
        if (typeof formData.users_second_phone === 'string') {
          formData.users_second_phone = formData.users_second_phone.replace(/\D/g, '');
        }
      }
      if (formData.users_transmitter !== '') {
        if (typeof formData.users_transmitter === 'string') {
          formData.users_transmitter = formData.users_transmitter.replace(/\D/g, '');
        }
      }

      return formData;
    }
    // Вызываем функцию cleanPhoneNumber и оцищаем телефонные номера и номер рации
    setFormData(cleanPhoneNumber(formData));

  ///////////////////////////////////////////////////////////////////////////
  /////////////// Конец блока для очистки числовых полей формы //////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ////////////////////// Блок для проверки полей формы //////////////////////
  ///////////////////////////////////////////////////////////////////////////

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
      if (formData.users_personal_email !== null) {
        if (!regex.test(formData.users_personal_email)) {
          newErrors.push('Ошибка в написании личного email адреса');
        }
      }
    }

    // Проверка количества цифр в телефоне для связи
    if (String(formData.users_phone).length !== 11) {
      newErrors.push('В номере телефона должно быть ровно 11 цифр');
    }

    // Проверка количества цифр в сотовом телефоне для связи
    // Если номер телефона равен пустой строке - тогда не записываем ошибку в newErrors
    // Это сделано для того, чтобы поле было не обязательным для заполнения
    if (formData.users_second_phone !== '') {
      if (formData.users_second_phone !== null) {
        if (String(formData.users_second_phone).length !== 11) {
          newErrors.push('В номере сотового телефона должно быть ровно 11 цифр');
        }
      }
    }
  
    // Проверка количества цифр в номере рации
    // Если номер рации равен пустой строке - тогда не записываем ошибку в newErrors
    // Это сделано для того, чтобы поле было не обязательным для заполнения
    if (formData.users_transmitter !== '') {
      if (formData.users_transmitter !== null) {
        if (String(formData.users_transmitter).length !== 4) {
          newErrors.push('В номере рации должно быть ровно 4 цифры');
        }
      }
    }

    // Проверка написания номера сотрудника (для СЭ)
    // Если номер равен пустой строке - тогда не записываем ошибку в newErrors
    // Это сделано для того, чтобы поле было не обязательным для заполнения
    if (formData.users_employees_number !== '') {
      if (formData.users_employees_number !== null) {
        if (String(formData.users_employees_number).length !== 10) {
          newErrors.push('Ошибка в написании номера сотрудника (для СЭ). В номере должно быть ровно 10 символов');
        }
      }
    }

    // Если есть ошибки валидации, обновляем состояние и прерываем выполнение
    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }
    
  ///////////////////////////////////////////////////////////////////////////
  ////////////////// Конец блока для проверки полей формы ///////////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  /////////////// Блок для отправки данных из формы на бэкенд ///////////////
  ////////////////////// и обработки ответа с бэкенда ///////////////////////
  ///////////////////////////////////////////////////////////////////////////
    // отправляем POST‑запрос на сервер:
    try {
      // Вызываем функцию emptyStrToNull и преобразуем пустые строки ('') в null
      const dataWithNull = emptyStrToNull(formData);
      // Отправляем запрос на бэкенд
      const response = await api.post('/users/edit_profile/', dataWithNull);
      const data = response.data; // Получаем ответ с бэкенда
      // Обрабатываем ответ от бэкенда:
      // При успешном обоновлении данных:
      if (data.access_token && data.access_token !== false) { // Если access_token с бэкенда имеет значение отличное от false
        window.location.reload(); // Перезагружаем страницу

      // При ошибке в обоновлении данных:
      } else { 
          setErrors([...data.errors]); // Добавляем в массив ошибок сообщение об ошибке(ах) с бэкенда 
                                       // (если такой username и/или email уже зарегистрирован(ы))
          return;
      }

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors(['Ошибка соединения с сервером']);// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };
  ///////////////////////////////////////////////////////////////////////////
  /////////// Конец блока для отправки данных из формы на бэкенд ////////////
  ////////////////////// и обработки ответа с бэкенда ///////////////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  /////////////////// Блок для изменения роли пользователя //////////////////
  ///////////////////////////////////////////////////////////////////////////

  const handleSubmitEditRole = async () => {

        // отправляем POST‑запрос на сервер:
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/edit_users_role/', {users_id: formData.users_id, users_role: formData.users_role});
      const data = response.data; // Получаем ответ с бэкенда
      // Обрабатываем ответ от бэкенда:
      // При успешном обоновлении данных:
      if (data && data !== false) { // Если access_token с бэкенда имеет значение отличное от false
        window.location.reload(); // Перезагружаем страницу
      }
    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors(['Ошибка соединения с сервером']);// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  /////////////// Конец блока для изменения роли пользователя ///////////////
  ///////////////////////////////////////////////////////////////////////////



  ///////////////////////////////////////////////////////////////////////////
  ////////////////// Блок для изменения пароля пользователя /////////////////
  ///////////////////////////////////////////////////////////////////////////
  const handleChangePassword = (password_form_change) => {
    setUsersPassword(password_form_change.target.value)
  };

  const handleSubmitEditPassword = async (e) => {
    e.preventDefault(); // Отменяем стандартную отправку формы
    setErrors(''); // Очищаем предыдущие ошибки
        // отправляем POST‑запрос на сервер:
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/edit_users_password/', {users_id: formData.users_id, users_password: usersPassword});
      const data = response.data; // Получаем ответ с бэкенда
      // Обрабатываем ответ от бэкенда:
      // При успешном обоновлении данных:
      if (data && data !== false) { // Если access_token с бэкенда имеет значение отличное от false
        openModalPassword(); // Открываем модальное окно с сообщением об изменении пароля
      }
    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors(['Ошибка соединения с сервером']);// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  ////////////// Конец блока для изменения пароля пользователя //////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ////////////////// Блок для удаления аккаунта пользователя ////////////////
  ///////////////////////////////////////////////////////////////////////////

  const handleProfileDelete = async (e) => {
    e.preventDefault(); // Отменяем стандартную отправку формы
    setErrors(''); // Очищаем предыдущие ошибки
        // отправляем POST‑запрос на сервер:
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/delete_user/', {users_id: formData.users_id});
      const data = response.data; // Получаем ответ с бэкенда
      // Обрабатываем ответ от бэкенда:
      // При успешном обоновлении данных:
      if (data && data !== false) { // Если access_token с бэкенда имеет значение отличное от false
        closeModalDel(); // Закрываем модальное окно с подтверждением удаления аккаунта
        openModalSuccessProfileDelete(); // Открываем модальное окно с сообщением об успешном удалении пользователя
      }
    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors(['Ошибка соединения с сервером']);// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  ////////////// Конец блока для удаления аккаунта пользователя /////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ////// Заглушка "Загрузка" - показывается, пока рендерится страница ///////
  ///////////////////////////////////////////////////////////////////////////
  
  if (isLoading) { // Если переменная isLoading = true
    return <div>Загрузка...</div>;
  }

  ///////////////////////////////////////////////////////////////////////////
  /////////////////////// Конец заглушки "Загрузка" /////////////////////////
  ///////////////////////////////////////////////////////////////////////////

  return (
    <div>

      {/* Блок модального окна об сообщении об успешном удалении аккаунта пользователя */}
      <Modal
        isOpen={isModalSuccessProfileDelete}
      >
        <div style={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
          <label className='ordinary_text'>Аккаунт пользователя удален</label>
        </div>
        <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: '25px' }}>
          <Link className='btn_reg' to='/admin' style={{ height: '35px' }} >Ок</Link>
        </div>
      </Modal>
      {/* Конец блока модального окна об сообщении об успешном удалении аккаунта пользователя */}



      {/* Блок модального окна об изменении пароля */}
      <Modal
        isOpen={isModalPasswordOpen}
        onClose={closeModalPassword}
      >
        <div style={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
          <label className='ordinary_text'>Пароль изменен</label>
        </div>
        <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: '25px' }}>
          <button className='btn_reg' style={{ height: '35px' }} onClick={closeModalPassword}>Ок</button>
        </div>
      </Modal>
      {/* Конец блока модального окна об изменении пароля */}



      {/* Блок модального окна для удаления пользователя */}
      <Modal
        isOpen={isModalDelOpen}
        onClose={closeModalDel}
      >
        <div style={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
          <label className='ordinary_text'>Вы действительно хотите удалить аккаунт пользователя"{formData?.users_surname} {formData?.users_name} {formData?.users_patronymic}?"</label>
        </div>
        <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: '25px' }}>
          <button className='btn_reg' style={{ height: '35px' }} onClick={handleProfileDelete}>Удалить</button>
          <button className='btn_reg' style={{ height: '35px' }} onClick={closeModalDel}>Отменить</button>
        </div>
      </Modal>
      {/* Конец блока модального окна для удаления пользователя */}



      {/* Форма для редактирования данных пользователя */}
      <form onSubmit={handleSubmit}>
        <label className='header_text'>Редактировать данные пользователя</label>
        <br />
        <label className='ordinary_text'>Внесите правки в нужные поля и нажмите "Сохранить", чтобы данные обновились</label>
        <br />
        <label className='ordinary_text'>Если Вы внесли данные, <label className='red_ordinary_text'>но еще не нажали кнопку "Сохранить"</label>, то Вы можете обнулить внесенные Вами изменения кнопкой "Сбросить"</label>
        <br />
        <br />
        
        <div className='main'>
          <div className='part_of_form'>
            {/* Поле "Фамилия" */}
            <div className='block_of_field'>
              <label className='field_name'>Фамилия*</label>
              <br />
              <input type="text" maxLength="40" id="users_surname" name="users_surname" placeholder="Введите Вашу фамилию" value={formData.users_surname} onChange={handleChange} required />
            </div>

            {/* Поле "Имя" */}
            <div className='block_of_field'>
              <label className='field_name'>Имя*</label>
              <br />
              <input type="text" maxLength="40" id="users_name" name="users_name" placeholder="Введите Ваше имя" value={formData.users_name} onChange={handleChange} required />
            </div>

            {/* Поле "Отчество" */}
            <div className='block_of_field'>
              <label className='field_name'>Отчество</label>
              <br />
              <input type="text" maxLength="40" id="users_patronymic" name="users_patronymic" placeholder="Введите Ваше отчество (при наличии)" value={formData.users_patronymic} onChange={handleChange} />
            </div>

            {/* Поле "Рабочая электронная почта" */}
            <div className='block_of_field'>
              <label className='field_name'>Рабочая электронная почта (используется в качестве логина)*</label>
              <br />
              <input type="email" maxLength="40" id="users_working_email" name="users_working_email" placeholder="Введите адрес Вашей рабочей электронной почты" value={formData.users_working_email} onChange={handleChange} required />
            </div>

            {/* Поле "Личная электронная почта" */}
            <div className='block_of_field'>
              <label className='field_name'>Личная электронная почта</label>
              <br />
              <input type="email" maxLength="40" id="users_personal_email" name="users_personal_email" placeholder="Введите адрес Вашей личной электронной почты" value={formData.users_personal_email} onChange={handleChange} />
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

          </div>

        
          <div className='part_of_form'>

            {/* Поле "Рация" */}
            <div className='block_of_field'>
              <label className='field_name'>Рация для связи</label>
              <br />
              <input type="number" id="users_transmitter" name="users_transmitter" placeholder="Введите 4 цифры номера Вашей рации (при наличии)" value={formData.users_transmitter} onChange={handleChange} />
            </div>
            
            {/* Поле "Должность" */}
            <div className='block_of_field'>
              <label className='field_name'>Должность*</label>
              <br />
              <input type="text" maxLength="40" id="users_position" name="users_position" placeholder="Введите Вашу должность" value={formData.users_position} onChange={handleChange} required />
            </div>

            {/* Поле "Номер сотрудника" */}
            <div className='block_of_field'>
              <label className='field_name'>Номер сотрудника (для сотрудников СЭ)</label>
              <br />
              <input type="text" maxLength="10" id="users_employees_number" name="users_employees_number" placeholder="Введите Ваш номер сотрудника" value={formData.users_employees_number} onChange={handleChange} />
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

            {/* Отображение ошибок */}
            {errors.length > 0 && (
              <div className="error-message">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
              </div>
            )}

            <div style={{display: 'flex', width: '90%'}}>
              {/* Кнопка "Сохранить" */}
              <div className='button_block'>
                <button type="submit" className='btn_reg'>Сохранить</button>
              </div>
              {/* Конец кнопки "Сохранить" */}

              {/* Кнопка "Сбросить" */}
              <div className='button_block'>
                <button type="button" className='btn_reg' onClick={() => window.location.reload()}>Сбросить</button>
              </div>
              {/* Конец кнопки "Сбросить" */}
            </div>

          </div>
        </div>
      </form>
      {/* Конец формы для редактирования данных пользователя */}



      {/* Полоса, отделяющая поля друг от друга */}
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', marginBottom: '20px' }}>
        <hr style={{border: 'none', background: '#D8D8D8', height: '1.5px', width: '97%'}} />
      </div>
      {/* Конец полосы, отделяющей поля друг от друга */}



      {/* Блок изменения роли пользователя */}
      <div className='main'>
        <div className='part_of_form' >
          <div className='block_of_field'>
            <label className='field_name'>Роль пользователя</label>
            <select
              id="users_role"
              name="users_role"
              value={formData.users_role}
              onChange={handleChange}
              required>
              <option value="">Выберите из списка роль пользователя</option>
              <option value='1'>Неподтвержденный пользователь (1)</option>
              <option value='2'>Подтвержденный пользователь (2)</option>
              <option value='3'>Администратор (3)</option>
            </select>
          </div>
        </div>
        <div className='part_of_form'>
          {/* Кнопка "Сохранить" */}
          <div className='button_block'>
            <button onClick={() => handleSubmitEditRole()} className='btn_reg'>Сохранить</button>
          </div>
          {/* Конец кнопки "Сохранить" */}
        </div>
      </div>
      {/* Конец блока изменения роли пользователя */}



      {/* Полоса, отделяющая поля друг от друга */}
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', marginBottom: '20px' }}>
        <hr style={{border: 'none', background: '#D8D8D8', height: '1.5px', width: '97%'}} />
      </div>
      {/* Конец полосы, отделяющей поля друг от друга */}



      {/* Блок изменения пароля пользователя */}
      <form className='main' onSubmit={handleSubmitEditPassword}>
        <div className='part_of_form' >
          <div className='block_of_field'>
            <label className='field_name'>Новый пароль пользователя</label>
            <input type="text" maxLength="40" id="users_password" name="users_password" placeholder="Введите новый пароль пользователя" 
            value={usersPassword}
            onChange={handleChangePassword} required/>
          </div>
        </div>
        <div className='part_of_form'>
          {/* Кнопка "Сохранить" */}
          <div className='button_block'>
            <button type='submit' className='btn_reg'>Изменить пароль</button>
          </div>
          {/* Конец кнопки "Сохранить" */}
        </div>
      </form>
      {/* Конец блока изменения пароля пользователя */}



      {/* Полоса, отделяющая поля друг от друга */}
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', marginBottom: '20px' }}>
        <hr style={{border: 'none', background: '#D8D8D8', height: '1.5px', width: '97%'}} />
      </div>
      {/* Конец полосы, отделяющей поля друг от друга */}



      {/* Блок удаления пользователя */}
      <div className='main'>
        <div className='part_of_form' >
            <label className='field_name'><h2>Удалить аккаунт пользователя?</h2></label>

          {/* Кнопка "Сохранить" */}
          <div className='button_block'>
            <button className='btn_reg' onClick={() => openModalDel()}>Удалить</button>
          </div>
          </div>
          {/* Конец кнопки "Сохранить" */}
      </div>
      {/* Конец блока удаления пользователя */}



    </div>
  );
};

export default AdminEditProfilePage;