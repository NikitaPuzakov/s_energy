/* Страница "Добавление нового ОС" */

import React, { useState, useEffect } from 'react';
import api from "../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import EMRSelect from '../context/EMRSelect' // Импорт значений для выпадающих списков
import Select, { components } from 'react-select'; // Библиотека для выпадающего списка с поиском
import { matchSorter } from 'match-sorter'; // Библиотека для фильтрации поиска
import { useNavigate } from 'react-router-dom'; // Компонент для перенаправления пользователя на другой адрес
import { useLocation, useOutletContext } from 'react-router-dom';

// Создаём функциональный компонент EditEMRPage
const EditEMRPage = () => {
  const { state } = useLocation(); // state - это данные, переданные с предыдущей страницы:
                                   // state.emr_num - id основного средства (ОС)

  const [isLoading, setIsLoading] = useState(true); // Переменная, которая нужна для заглушки в виде надписи "Загрузка" на время, пока рендерится страница
  const navigate = useNavigate(); // Создаем объект для перехода на другую страницу в случае успешного создания ОС
  
  // Создаем объект formData с полями с изначальным значением - пустая строка ('')
  // setFormData — функция для обновления состояния
  // В процессе работы приложения formData будет динамически обновляться при вводе данных в поля формы
  const [formData, setFormData] = useState({
    emr_num: '',
    emr_status: '',
    emr_descr_rus: '',
    emr_descr_eng: '',
    emr_obj_num: '',
    emr_addit_num: '',
    emr_date_expl: '',
    emr_condition: '',
    emr_serial_num: '',
    emr_part_num: '',
    emr_factory_num: '',
    emr_model: '',
    emr_mm_num: '',
    emr_x_coord: '',
    emr_y_coord: '',
    emr_location_num: '',
    emr_detailed_location: '',
    emr_num_last_invent: '',
    emr_users_company: '',
    emr_latest_emr2_num: '',
    emr_resp_mol: '',
    emr_type: '', 
    });

  // errors - объект, который содержит в себе все ошибки, возникшие при заполнении формы
  const [errors, setErrors] = useState(''); // errors получает начальное значение - пустая строка ('')
  
  // Получаем значения для выпадающих списков через модуль EMRSelect (React/src/context/EMRSelect.jsx)
  const { EMRStatusOptions, WorkplacesOptions, CompaniesOptions, OSTypeOptions } = EMRSelect();

  ///////////////////////////////////////////////////////////////////////////
  /////////////////// Блок для получения данных с бэкенда ///////////////////
  ///////////////////////////////////////////////////////////////////////////

  const [dataForSearchFromBackend, setDataForSearchFromBackend] = useState(''); // Состояние для хранения данных(ФИО и id пользователей из БД), полученных с бэкенда
  const [inputValueForSearch, setInputValueForSearch] = useState(''); // Состояние для хранения значения для поиска, введенного пользователем

  // Функция, которая выполняет запрос на бэкенд и получает данные (данные ОС, ФИО и id пользователей) из БД с бэкенда
  const getDataFromBackend = async () => {
    setDataForSearchFromBackend(''); // Очищаем предыдущий результат (на всякий случай, во избежание ошибок)
    try {
      const response = await api.post('/business_logic/get_emr_data_for_edit/', {emr_num: state.emr_num});
      setFormData(response.data.emr_data) // Сохраняем полученные с бэкенда данные (данные ОС) в состояние данных формы
      setDataForSearchFromBackend(response.data.list_users_name); // Сохраняем полученные с бэкенда данные (ФИО и id пользователей) в состояние данных поиска по ФИО
    } catch (error) {
      setDataForSearchFromBackend(`Произошла ошибка: ${error.message}`);
    } finally {
      setIsLoading(false); // Завершаем загрузку
    }
  };

  // Выполняем запрос при монтировании компонента (это позволяет выполнять запрос на бэкенд один раз только при загрузке страницы)
  useEffect(() => {
    getDataFromBackend();
  }, []);

  ///////////////////////////////////////////////////////////////////////////
  /////////////// Конец блока для получения данных с бэкенда ////////////////
  ///////////////////////////////////////////////////////////////////////////
  

  ///////////////////////////////////////////////////////////////////////////
  ///////////////// Блок для поиска пользователей через ФИО /////////////////
  ///////////////////// для поля "Ответственный МОЛ" ////////////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Преобразуем данные, полученные с бэкенда, в удобочитаемый список данных, в которых выполняется поиск
  const options = Object.entries(dataForSearchFromBackend).map(([key, value]) => ({
  value: Number(key),
  label: value
  }));

  // Создаем модуль для фильтрации поиска. По ключу 'label'
  const filteredOptions = matchSorter(options, inputValueForSearch, { keys: ['label'] });

  // Устанавливает значение из react-select в форму отправки данных
  const handleSelectChange = (selectedOption, fieldName) => {
  setFormData(prevState => ({
    ...prevState,
    [fieldName]: selectedOption ? selectedOption.value : ''
  }));
  };
  
  // Определяем начальное значение для поля "Ответственный МОЛ"
  const targetOption = options.find(option => option.value === formData.emr_resp_mol);

  ///////////////////////////////////////////////////////////////////////////
  ///////////// Конец блока для поиска пользователей через ФИО //////////////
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
  ///////// Блок для преобразования данных полей, в которых должны //////////
  //////////////// быть только цифры, в чисто цифровые данные ///////////////
  ///////////////////////////////////////////////////////////////////////////

    // Функция, которая принимает на вход все данные, введенные пользователем (formData)
    // и убирает из всех телефонных номеров и рации (users_phone, users_second_phone и users_transmitter) все символы и пробелы, оставляя только цифры
    function cleanNumData(formData) {

      if (formData.emr_status !== '') {
        if (typeof formData.emr_status === 'string') {
            formData.emr_status = formData.emr_status.replace(/\D/g, '');
        }
      }
      if (formData.emr_obj_num !== '') {
        if (typeof formData.emr_obj_num === 'string') {
            formData.emr_obj_num = formData.emr_obj_num.replace(/\D/g, '');
        }
      }
      if (formData.emr_addit_num !== '') {
        if (typeof formData.emr_addit_num === 'string') {
            formData.emr_addit_num = formData.emr_addit_num.replace(/\D/g, '');
        }
      }
      if (formData.emr_mm_num !== '') {
        if (typeof formData.emr_mm_num === 'string') {
            formData.emr_mm_num = formData.emr_mm_num.replace(/\D/g, '');
        }
      }
      if (formData.emr_x_coord !== '') {
        if (typeof formData.emr_x_coord === 'string') {
        formData.emr_x_coord = formData.emr_x_coord.replace(/\D/g, '');
        }
      }
      if (formData.emr_y_coord !== '') {
        if (typeof formData.emr_y_coord === 'string') {
        formData.emr_y_coord = formData.emr_y_coord.replace(/\D/g, '');
        }
      }
      if (formData.emr_users_company !== '') {
        if (typeof formData.emr_users_company === 'string') {
        formData.emr_users_company = formData.emr_users_company.replace(/\D/g, '');
        }
      }
      if (formData.emr_resp_mol !== '') {
        if (typeof formData.emr_resp_mol === 'string') {
        formData.emr_resp_mol = formData.emr_resp_mol.replace(/\D/g, '');
        }
      }
      if (formData.emr_type !== '') {
        if (typeof formData.emr_type === 'string') {
        formData.emr_type = formData.emr_type.replace(/\D/g, '');
        }
      }
      
      return formData;
    }
    
    // Вызываем функцию cleanNumData и оцищаем числовые поля
    setFormData(cleanNumData(formData));

  ///////////////////////////////////////////////////////////////////////////
  ////// Конец блока для преобразования данных полей, в которых должны //////
  //////////////// быть только цифры, в чисто цифровые данные ///////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ///////////////// Блок для валидации данных из полей формы ////////////////
  ///////////////////////////////////////////////////////////////////////////

    const newErrors = []; // Временный массив для сбора ошибок

    // Проверка количества цифр в дополнительном номере ОС
    if (formData.emr_addit_num !== '') {
      if (formData.emr_addit_num !== null) {
        if (String(formData.emr_addit_num).length !== 4) {
            newErrors.push('Дополнительный номер ОС должен состоять из 4 цифр');
        }
      }
    }

    // Проверка количества цифр в ММ номере
    if (String(formData.emr_mm_num).length !== 10) {
      newErrors.push('ММ номер должен состоять из 10 цифр');
    }

    // ОБЯЗАТЕЛЬНО: в таблице S3 «Тип ОС» тип "Движимое" должен иметь индекс "1"
    if (formData.emr_type === '1') {
      if (formData.emr_factory_num === '' || formData.emr_factory_num === null) {
        newErrors.push('Для движимых ОС "Заводской (серийный номер)" обязателен к заполнению');
      }
    }
    // Если есть ошибки валидации, обновляем состояние и прерываем выполнение
    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

  ///////////////////////////////////////////////////////////////////////////
  ////////////// Конец блока для валидации данных из полей формы ////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  /////////////// Блок для отправки данных из формы на бэкенд ///////////////
  ////////////////////// и обработки ответа с бэкенда ///////////////////////
  ///////////////////////////////////////////////////////////////////////////

    // Отправляем POST‑запрос на бэкенд на '/admin/add_emr/':
    try {
      // Вызываем функцию emptyStrToNull и преобразуем пустые строки ('') в null
      const dataWithNull = emptyStrToNull(formData);
      // Отправляем запрос на бэкенд
      const response = await api.post('/business_logic/edit_emr/', dataWithNull);
      // Обрабатываем ответ от бэкенда:
      // При успешном создании новой EMR:
      console.log(response.data)
      if (response.data && response.data !== false) { // Если new_emr с бэкенда имеет значение отличное от false

        // Перенаправляем пользователя на страницу с информацией о том, что EMR создан
        navigate('/emr', { 
          replace: true, // С этим параметром пользователь не сможет вернуться на страницу редактирования новой EMR (во избежание путаницы) 
          state: {label: 'upd', emr_num: state.emr_num} // label - параметр, означающий, что мы отредактировали EMR (нужно для переиспользования страницы /emr)
                                                                // response.data.emr_num - id отредактированной EMR, полученный с бэкенда
        });

      // При ошибке в создании EMR:
      } else { 
          setErrors([...response.data.errors]); // Добавляем в массив ошибок сообщение об ошибке с бэкенда 
                                                // (если такое "Основное средство" уже зарегистрировано)
          return;
      }

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  /////////// Конец блока для отправки данных из формы на бэкенд ////////////
  ////////////////////// и обработки ответа с бэкенда ///////////////////////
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
    /* Форма ввода данных для создания ОС */
    <form onSubmit={handleSubmit}>
      <label className='header_text'>Редактировать данные основного средства № {state.emr_num}</label>
      <br />
      <label className='ordinary_text'>Внесите правки в нужные поля и нажмите "Сохранить", чтобы данные обновились</label>
      <br />
      <label className='ordinary_text'>Если Вы внесли данные, <label className='red_ordinary_text'>но еще не нажали кнопку "Сохранить"</label>, то Вы можете обнулить внесенные Вами изменения кнопкой "Сбросить"</label>
      <br />
      <br />
      
      <div className='main'>

      <div className='part_of_form'>


        {/* Поле для выбора "Статус ОС" - получает варианты для выбора с бэкенда из БД */}
        <div className='block_of_field'>
          <label className='field_name'>Статус основного средства*</label>
          <br />
          <select
            id="emr_status"
            name="emr_status"
            value={formData.emr_status}
            onChange={handleChange}
            required
          >
            <option value="">Выберите статус ОС</option>
            <EMRStatusOptions />
          </select>
        </div>

        {/* Поле "Описание оборудования (рус.)" */}
        <div className='block_of_field'>
          <label className='field_name'>Описание оборудования (рус.)*</label>
          <br />
        <textarea
          id="emr_descr_rus"
          name="emr_descr_rus"
          value={formData.emr_descr_rus}
          onChange={handleChange}
          maxLength={40} // Максимум 40 символов
          rows={4}
          cols={50}
          placeholder="Напр. Газодетектор, INDSCI.MX6-0123S211"
          required
        />
        </div>

        {/* Поле "Описание оборудования (англ.)" */}
        <div className='block_of_field'>
          <label className='field_name'>Описание оборудования (англ.)*</label>
          <br />
          <textarea
            id="emr_descr_eng"
            name="emr_descr_eng"
            value={formData.emr_descr_eng}
            onChange={handleChange}
            maxLength={40} // Максимум 40 символов
            rows={4}
            cols={50}
            placeholder="Напр. MonitorGas, INDSCI.MX6-0123S211"
            required
          />
        </div>

        {/* Поле "Номер объекта ОС" */}
        <div className='block_of_field'>
          <label className='field_name'>Номер объекта ОС</label>
          <br />
          <input type="text" minLength="7" maxLength="7" id="emr_obj_num" name="emr_obj_num" placeholder="Введите 7 цифр номера объекта ОС. Напр. 1234567" value={formData.emr_obj_num} onChange={handleChange} />
        </div>

        {/* Поле "Дополнительный номер ОС" */}
        <div className='block_of_field'>
          <label className='field_name'>Дополнительный номер ОС</label>
          <br />
          <input type="text" minLength="4" maxLength="4" id="emr_addit_num" name="emr_addit_num" placeholder="Введите 4 цифры дополнительного номера ОС. Напр. 1234" value={formData.emr_addit_num} onChange={handleChange} />
        </div>

        {/* Поле "Дата ввода ОС в эксплуатацию" */}
        <div className='block_of_field'>
          <label className='field_name'>Дата ввода ОС в эксплуатацию</label>
          <br />
          <input type="date" id="emr_date_expl" name="emr_date_expl" value={formData.emr_date_expl} onChange={handleChange} />
        </div>

        {/* Поле "Состояние ОС" */}
        <div className='block_of_field'>
          <label className='field_name'>Состояние ОС*</label>
          <br />
          <textarea
            id="emr_condition"
            name="emr_condition"
            value={formData.emr_condition}
            onChange={handleChange}
            rows={4}
            cols={50}
            placeholder="Опишите состояние ОС (работоспособность, проблемы, потертости и т.п.)"
            required
          />
        </div>

        {/* Поле "Серийный номер" */}
        <div className='block_of_field'>
          <label className='field_name'>Серийный номер</label>
          <br />
          <input type="text" maxLength="40" id="emr_serial_num" name="emr_serial_num" placeholder="Введите серийный номер оборудования (при наличии)" value={formData.emr_serial_num} onChange={handleChange} />
        </div>

        {/* Поле "Парт номер" */}
        <div className='block_of_field'>
          <label className='field_name'>Парт номер</label>
          <br />
          <input type="text" maxLength="40" id="emr_part_num" name="emr_part_num" placeholder="Введите парт номер оборудования (при наличии)" value={formData.emr_part_num} onChange={handleChange} />
        </div>

        {/* Поле "Заводской (серийный номер)" */}
        <div className='block_of_field'>
          <label className='field_name'>Заводской (серийный номер)</label>
          <br />
          <input type="text" maxLength="40" id="emr_factory_num" name="emr_factory_num" placeholder="Введите заводской номер (обязательно для движимого ОС)" value={formData.emr_factory_num} onChange={handleChange} />
        </div>
      </div>



      <div className='part_of_form'>

        {/* Поле "Модель" */}
        <div className='block_of_field'>
          <label className='field_name'>Модель*</label>
          <br />
          <input type="text" maxLength="40" id="emr_model" name="emr_model" placeholder="Введите модель" value={formData.emr_model} onChange={handleChange} required />
        </div>

        {/* Поле "ММ номер" */}
        <div className='block_of_field'>
          <label className='field_name'>ММ номер*</label>
          <br />
          <input type="text" minLength="10" maxLength="10" id="emr_mm_num" name="emr_mm_num" placeholder="Введите 10 цифр ММ номера. Напр. 1234567890" value={formData.emr_mm_num} onChange={handleChange} required />
        </div>

        {/* Поле "Координата Х" */}
        <div className='block_of_field'>
          <label className='field_name'>Координата Х</label>
          <br />
          <input type="number" id="emr_x_coord" name="emr_x_coord" placeholder="Введите цифры координаты Х" value={formData.emr_x_coord} onChange={handleChange} />
        </div>

        {/* Поле "Координата Y" */}
        <div className='block_of_field'>
          <label className='field_name'>Координата Y</label>
          <br />
          <input type="number" id="emr_y_coord" name="emr_y_coord" placeholder="Введите цифры координаты Y" value={formData.emr_y_coord} onChange={handleChange} />
        </div>

        {/* Поле для выбора "Название объекта нахождения ОС" - получает варианты для выбора с бэкенда из БД */}
        <div className='block_of_field'>
          <label className='field_name'>Объект нахождения ОС*</label>
          <br />
          <select
            id="emr_location_num"
            name="emr_location_num"
            value={formData.emr_location_num}
            onChange={handleChange}
            required
          >
            <option value="">Выберите объект нахождения ОС</option>
            <WorkplacesOptions />
          </select>
        </div>

        {/* Поле "Детальное описание расположения оборудования" */}
        <div className='block_of_field'>
          <label className='field_name'>Детальное описание расположения оборудования*</label>
          <br />
          <textarea
            id="emr_detailed_location"
            name="emr_detailed_location"
            value={formData.emr_detailed_location}
            onChange={handleChange}
            maxLength={120} // Максимум 120 символов
            rows={4}
            cols={50}
            placeholder="Опишите расположение оборудования"
          />
        </div>

        {/* Поле "Номер последней инвентаризации ОС" */}
        <div className='block_of_field'>
          <label className='field_name'>Номер последней инвентаризации ОС*</label>
          <br />
          <input type="text" maxLength="40" id="emr_num_last_invent" name="emr_num_last_invent" placeholder="Введите номер последней инвентаризации ОС" value={formData.emr_num_last_invent} onChange={handleChange} required />
        </div>

        {/* Поле для выбора "Компания ответственного пользователя ОС" - получает варианты для выбора с бэкенда из БД */}
        <div className='block_of_field'>
          <label className='field_name'>Компания ответственного пользователя ОС*</label>
          <br />
          <select
            id="emr_users_company"
            name="emr_users_company"
            value={formData.emr_users_company}
            onChange={handleChange}
            required
          >
            <option value="">Выберите компанию ответственного пользователя ОС</option>
            <CompaniesOptions />
          </select>
        </div>

        {/* Поле "Номер последней ОС-2" */}
        <div className='block_of_field'>
          <label className='field_name'>Номер последней ОС-2</label>
          <br />
          <input type="text" maxLength="40" id="emr_latest_emr2_num" name="emr_latest_emr2_num" placeholder="Введите номер последней ОС-2" value={formData.emr_latest_emr2_num} onChange={handleChange} />
        </div>

        {/* Поле "Ответственный МОЛ" */}
        <div className='block_of_field'>
          <label className='field_name'>Ответственный МОЛ*</label>
          <br />

          <div>
            <Select options={filteredOptions} // options - это список ФИО пользователей, в которых ведется поиск
            onInputChange={setInputValueForSearch} // Значение для пользователя, введеное пользователем
            id="emr_resp_mol" 
            name="emr_resp_mol" 
            placeholder="Введите ФИО ответственного МОЛ" 
            onChange={(selectedOption) => handleSelectChange(selectedOption, 'emr_resp_mol')}
            value={targetOption}
            required/>
          </div>
        </div>
        
        {/* Поле для выбора "Тип ОС" - получает варианты для выбора с бэкенда из БД */}
        <div className='block_of_field'>
          <label className='field_name'>Тип ОС*</label>
          <br />
          <select
            id="emr_type"
            name="emr_type"
            value={formData.emr_type}
            onChange={handleChange}
            required
          >
            <option value="">Выберите тип ОС</option>
            <OSTypeOptions />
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
  );
};


export default EditEMRPage;