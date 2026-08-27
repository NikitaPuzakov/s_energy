/* Страница "404" - если по указанному пути ничего нет */
import React, { useState, useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { matchSorter } from 'match-sorter'; // Библиотека для фильтрации поиска
import Select, { components } from 'react-select'; // Библиотека для выпадающего списка с поиском
import api from "../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom'; // Компонент для перенаправления пользователя на другой адрес


const TransferEMRPage = () => {
  const { state } = useLocation(); // state - это данные, переданные с предыдущей страницы:
                                   // state.emr_num - id основного средства (ОС)

  // errors - объект, который содержит в себе все ошибки, возникшие при заполнении формы
  const [errors, setErrors] = useState(''); // errors получает начальное значение - пустая строка ('')
  const [isLoading, setIsLoading] = useState(true); // Переменная, которая нужна для заглушки в виде надписи "Загрузка" на время, пока рендерится страница
  const navigate = useNavigate(); // Создаем объект для перехода на другую страницу в случае успешного создания ОС

  // Создаем объект formData с полями с изначальным значением - пустая строка ('')
  // setFormData — функция для обновления состояния
  // В процессе работы приложения formData будет динамически обновляться при вводе данных в поля формы
  const [formData, setFormData] = useState({
    emr_num: '',
    emr_resp_user: '',
    });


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
  const targetOption = options.find(option => option.value === formData.emr_resp_user);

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
  /////////////// Блок для отправки данных из формы на бэкенд ///////////////
  ////////////////////// и обработки ответа с бэкенда ///////////////////////
  ///////////////////////////////////////////////////////////////////////////

    // Отправляем POST‑запрос на бэкенд на '/admin/add_emr/':
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/business_logic/transfer_emr/', formData);
      // Обрабатываем ответ от бэкенда:
      // При успешном создании новой EMR:
      console.log(response.data)
      if (response.data && response.data !== false) { // Если new_emr с бэкенда имеет значение отличное от false

        // Перенаправляем пользователя в "Личный кабинет"
        navigate('/personal_account', { 
          replace: true, // С этим параметром пользователь не сможет вернуться на страницу изменения пользователя EMR (во избежание путаницы) 
        });

      // При ошибке в создании EMR:
      } else { 
          console.log('Метка 1')
          const new_error = 'Ошибка на сервере. Изменения не сохранены'
          setErrors([new_error]); // Добавляем в массив ошибок сообщение об ошибке с бэкенда 
                                                // (если такое "Основное средство" уже зарегистрировано)
          return;
      }

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
        console.log('Метка 2')
      const new_error = 'Ошибка соединения с сервером. Изменения не сохранены'
      setErrors([new_error]);// Выводим пользователю сообщение 'Ошибка соединения с сервером'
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
    /* Форма ввода данных для смены пользователя ОС */
    <form onSubmit={handleSubmit}>
      <label className='header_text'>Передать основное средство № {state.emr_num} другому пользователю</label>
      <br />
      <label className='ordinary_text'>Выберите пользователя, которому хотите передать данное ОС, и нажмите "Сохранить"</label>
      <br />
      <br />
      
      <div style={{width: '100%', margin: '0 auto',}}>

      
        {/* Поле "Ответственный пользователь" */}
        <div style={{width: '700px', margin: '0 auto',}}>
          <label className='field_name'>Пользователь, которому будет передано ОС:</label>
          <br />

          <div>
            <Select options={filteredOptions} // options - это список ФИО пользователей, в которых ведется поиск
            onInputChange={setInputValueForSearch} // Значение для пользователя, введеное пользователем
            id="emr_resp_user" 
            name="emr_resp_user" 
            placeholder="Введите ФИО ответственного МОЛ" 
            onChange={(selectedOption) => handleSelectChange(selectedOption, 'emr_resp_user')}
            value={targetOption}
            required/>
          </div>
        </div>

    {/* Отображение ошибок */}
      {errors.length > 0 && (
        <div className="error-message">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
        </div>
      )}

    <div style={{display: 'flex', width: '600px', margin: '0 auto',}}>
      {/* Кнопка "Сохранить" */}
      <div className='button_block'>
        <button type="submit" className='btn_reg'>Сохранить</button>
      </div>
      {/* Конец кнопки "Сохранить" */}

      {/* Кнопка "Сбросить" */}
      <div className='button_block'>
        <Link to='/emr' state={{label: 'open', emr_num: state.emr_num}} type="button" className='btn_reg'>Отмена</Link>
      </div>
      {/* Конец кнопки "Сбросить" */}
    </div>

    </div>
    </form>
  );
};


export default TransferEMRPage;