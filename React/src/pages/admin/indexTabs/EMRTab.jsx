/* Страница "Главная страница администратора" - вкладка "Основные средства" */
import api from "../../../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import './styles/EMRTab.css'
import '../../styles/RegisterPage.css'
import React, { useState, useEffect } from 'react';
import EMRSelect from '../../../context/EMRSelect' // Импорт значений для выпадающих списков
import Select, { components } from 'react-select'; // Библиотека для выпадающего списка с поиском
import { matchSorter } from 'match-sorter'; // Библиотека для фильтрации поиска
import { Link } from 'react-router-dom';

const EMRTab = () => {

  const [firstRequest, setFirstRequest] = useState(false); // Переменная, которая показывает были ли уже запросы на бэкенд (true - были, false - не были)
  const [dataFromBackend, setDataFromBackend] = useState([]); // Состояние для хранения данных, полученных с бэкенда
  
  // Получаем значения для выпадающих списков через модуль EMRSelect (React/src/context/EMRSelect.jsx)
  const { EMRStatusOptions, WorkplacesOptions, CompaniesOptions, OSTypeOptions } = EMRSelect();

  // Состояние для хранения данных для комбинированного поиска
  const [formData, setFormData] = useState({
    emr_status: '',
    emr_location_num: '',
    emr_resp_user: '',
    emr_users_company: '',
    emr_resp_mol: '',
    emr_type: '', 
    });

  ///////////////////////////////////////////////////////////////////////////
  //////// Блок получения данных для поиска пользователей через ФИО /////////
  ///////////////////////////////////////////////////////////////////////////

  const [dataForSearchFromBackend, setDataForSearchFromBackend] = useState(''); // Состояние для хранения данных(ФИО и id пользователей из БД), полученных с бэкенда
  const [inputValueForSearch, setInputValueForSearch] = useState(''); // Состояние для хранения значения для поиска, введенного пользователем

  // Функция, которая выполняет запрос на бэкенд и получает ФИО и id пользователей из БД с бэкенда
  const getUsersDataFromBackend = async () => {
    setDataForSearchFromBackend(''); // Очищаем предыдущий результат (на всякий случай, во избежание ошибок)
    try {
      const response = await api.get('/business_logic/get_users_name/');
      setDataForSearchFromBackend(response.data); // Сохраняем результат в состояние
    } catch (error) {
      setDataForSearchFromBackend(`Произошла ошибка: ${error.message}`);
    }
  };

  // Выполняем запрос при монтировании компонента (это позволяет выполнять запрос на бэкенд один раз только при загрузке страницы)
  useEffect(() => {
    getUsersDataFromBackend();
  }, []);

  // Преобразуем данные, полученные с бэкенда, в удобочитаемый список данных, в которых выполняется поиск
  const options = Object.entries(dataForSearchFromBackend).map(([key, value]) => ({
    value: key,
    label: value
  }));

  // Создаем модуль для фильтрации поиска. По ключу 'label'
  const filteredOptions = matchSorter(options, inputValueForSearch, { keys: ['label'] });

  ///////////////////////////////////////////////////////////////////////////
  ///// Конец блока получения данных для поиска пользователей через ФИО /////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  //////////////////// Блок для комбинированного поиска /////////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Устанавливает значение из react-select в форму отправки данных
  const handleSelectChange = (selectedOption, fieldName) => {
  setFormData(prevState => ({
    ...prevState,
    [fieldName]: selectedOption ? selectedOption.value : ''
  }));
  };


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

    // Вызываем функцию emptyStrToNull и преобразуем пустые строки ('') в null
    const dataWithNull = emptyStrToNull(formData);

    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/search_emr_comb/', dataWithNull);
      setFirstRequest(true)
      setDataFromBackend(response.data)

      setEMRNum('')

      // При ошибке в получении записи из БД:
      //if (response.data.errors) { // Если new_emr с бэкенда имеет значение отличное от false
        //setErrors([...response.data.errors]); // Добавляем в массив ошибок сообщение об ошибке с бэкенда 
                                              // (если уникальное значение уже имеется в БД)
        //return;
      // При ошибке в создании EMR:
      //} else { 
        //setEMRNum(''); // Очищаем поле ввода после добавления категории
        //setDataFromBackend(response.data); // Обновляем состояние для хранения данных для вывода информации с бэкенда
      //}



    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors(['Ошибка соединения с сервером']);// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };
  ///////////////////////////////////////////////////////////////////////////
  //////////////// Конец блока для комбинированного поиска //////////////////
  ///////////////////////////////////////////////////////////////////////////



  ///////////////////////////////////////////////////////////////////////////
  ////////////// Блок для поиска по номеру основного средства ///////////////
  ///////////////////////////////////////////////////////////////////////////

  // errors - объект, который содержит в себе все ошибки, возникшие при заполнении формы
  const [errors, setErrors] = useState(''); // errors получает начальное значение - пустая строка ('')
  const [EMRNum, setEMRNum] = useState(''); // Значение из поля номера основного средства

  // Обработчик изменения ввода с фильтрацией цифр
  const handleEMRNumChange = (event) => {
    const value = event.target.value;
    // Оставляем только цифры
    const digitsOnly = value.replace(/\D/g, '');
    setEMRNum(digitsOnly);
  };


  const searchEMRNum = async () => { // Функция, при вызове которой выполняются указанные в ней действия действия
    const newErrors = []; // Временный массив для сбора ошибок
    // Проверяем, чтобы в номере основного средства было ровно 11 цифр
    if (EMRNum.length !== 11) {
      newErrors.push('Основное средство должно состоять из 11 цифр');
    }

    // Константа, которая содержит регулярное выражение для проверки написания EMRNum (должна начинаться с 3)
    const regex = /^3/;

    // Проверка написания номера основного средства
    if (!regex.test(EMRNum)) {
      newErrors.push('Основное средство должно начинаться с цифры "3"');
    }
    
    // Если есть ошибки валидации, обновляем состояние и прерываем выполнение
    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    } else {
    // Если ошибок нет - вызываем функцию для получения данных из БД
      await getDataFromBackend('emr_num', EMRNum);
    }
  };
  ///////////////////////////////////////////////////////////////////////////
  /////////// Конец блока для поиска по номеру основного средства ///////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ///////////////// Блок для получения информации с бэкенда /////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Отправляем данные из формы добавления категории на бэкенд
  const getDataFromBackend = async (category, data) => {
    setErrors(''); // Очищаем предыдущие ошибки
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/search_emr_cat/', {category: category, data: data});
      setFirstRequest(true)
      setDataFromBackend(response.data)

      setFormData({
        emr_status: '',
        emr_location_num: '',
        emr_resp_user: '',
        emr_users_company: '',
        emr_resp_mol: '',
        emr_type: '', 
      });

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  ///////////// Конец блока для получения информации с бэкенда //////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ////////// Блок заголовков для таблицы с данными ОС или заглушки //////////
  ///////////////////////////////////////////////////////////////////////////

  let ermUpperBar; // Объявляем переменную, которая будет либо блоком с заголовками, либо "заглушкой"
  if (firstRequest === false) {
    ermUpperBar = null;
  }
  else if (dataFromBackend.length > 0) {
    // Если за пользователем закреплено хотя бы одно ОС
    ermUpperBar = (
          /* Блок заголовков для таблицы с данными ОС */
          <div className="erm_bar" style={{ marginTop: '20px' }}>
            <div className="erm_bar_part_top" style={{ width: '85px', backgroundColor: '#C6DCFF' }}>EMR</div>
            <div className="erm_bar_part_top" style={{ width: '99px', backgroundColor: '#C6DCFF' }}>Состояние ОС</div>
            <div className="erm_bar_part_top" style={{ width: '200px', backgroundColor: '#C6DCFF' }}>Описание оборудования (рус.)</div>
            <div className="erm_bar_part_top" style={{ width: '200px', backgroundColor: '#C6DCFF' }}>Описание оборудования (англ.)</div>
            <div className="erm_bar_part_top" style={{ width: '120px', backgroundColor: '#C6DCFF' }}>Заводской (серийный)<br /> номер</div>
            <div className="erm_bar_part_top" style={{ width: '100px', backgroundColor: '#C6DCFF' }}>ММ номер</div>
            <div className="erm_bar_part_top" style={{ width: '200px', backgroundColor: '#C6DCFF' }}>Детальное описание расположения<br /> оборудования</div>
            <div className="erm_bar_part_top" style={{ width: '100px', backgroundColor: '#C6DCFF' }}>Номер последней<br /> ОС-2</div>
          </div>
          /* Конец блока заголовков для таблицы с данными ОС */
    );
  } else{
    // "Надпись - заглушка" на тот случай, если за пользователем не закреплено ни одного ОС
    ermUpperBar = (<h4 className="hello_text" style={{ marginTop: '20px' }}>Под заданные параметры не найдено ни одного ОС</h4>);
  }

  ///////////////////////////////////////////////////////////////////////////
  /////// Конец блока заголовков для таблицы с данными ОС или заглушки //////
  ///////////////////////////////////////////////////////////////////////////

    return (
    <div>
      {/* Кнопка "Добавления нового ОС" */}
      <div style={{ margin: '20px' }}>
        <h2><a href="/add_new_emr" type="button" className='btn_reg'>Добавить новое ОС</a></h2>
      </div>
      {/* Конец кнопки "Добавления нового ОС" */}

    
      {/* Блок комбинированного поиска ОС */}
      <div className="search_block_big">
        <label className='field_name'><h2>Комбинированный поиск</h2></label>
        <form onSubmit={handleSubmit}>
          <div className="main" >
            <div className="part_of_form">

              {/* Поле для выбора "Статус ОС" - получает варианты для выбора с бэкенда из БД */}
              <div className='block_of_field'>
                <label className='field_name'>Статус ОС</label>
                <br />
                <select
                  id="emr_status"
                  name="emr_status"
                  value={formData.emr_status}
                  onChange={handleChange}>
                  <option value="">Выберите статус ОС</option>
                  <EMRStatusOptions />
                </select>
              </div>
            
              {/* Поле для выбора "Тип ОС" - получает варианты для выбора с бэкенда из БД */}
              <div className='block_of_field'>
                <label className='field_name'>Тип ОС</label>
                <br />
                <select
                  id="emr_type"
                  name="emr_type"
                  value={formData.emr_type}
                  onChange={handleChange}>
                  <option value="">Выберите тип ОС</option>
                  <OSTypeOptions />
                </select>
              </div>

              {/* Поле "Ответственный пользователь ОС" */}
              <div className='block_of_field'>
                <label className='field_name'>Ответственный пользователь ОС</label>
                <br />
                <div>
                  <Select options={filteredOptions} // options - это список ФИО пользователей, в которых ведется поиск
                  onInputChange={setInputValueForSearch} // Значение для пользователя, введеное пользователем
                  id="emr_resp_user" 
                  name="emr_resp_user" 
                  placeholder="Введите ФИО ответственного пользователя ОС" 
                  isClearable
                  onChange={(selectedOption) => handleSelectChange(selectedOption, 'emr_resp_user')} />
                </div>
              </div>

            </div>

            <div className="part_of_form">

              {/* Поле для выбора "Название объекта нахождения ОС" - получает варианты для выбора с бэкенда из БД */}
              <div className='block_of_field'>
                <label className='field_name'>Объект нахождения ОС</label>
                <br />
                <select
                  id="emr_location_num"
                  name="emr_location_num"
                  value={formData.emr_location_num}
                  onChange={handleChange}>
                  <option value="">Выберите объект нахождения ОС</option>
                  <WorkplacesOptions />
                </select>
              </div>

              {/* Поле для выбора "Компания ответственного пользователя ОС" - получает варианты для выбора с бэкенда из БД */}
              <div className='block_of_field'>
                <label className='field_name'>Компания ответственного пользователя ОС</label>
                <br />
                <select
                  id="emr_users_company"
                  name="emr_users_company"
                  value={formData.emr_users_company}
                  isClearable
                  onChange={handleChange}>
                  <option value="">Выберите компанию ответственного пользователя ОС</option>
                  <CompaniesOptions />
                </select>
              </div>

              {/* Поле "Ответственный МОЛ" */}
              <div className='block_of_field'>
                <label className='field_name'>Ответственный МОЛ</label>
                <br />
                <div>
                  <Select options={filteredOptions} // options - это список ФИО пользователей, в которых ведется поиск
                  onInputChange={setInputValueForSearch} // Значение для пользователя, введеное пользователем
                  id="emr_resp_mol" 
                  name="emr_resp_mol" 
                  placeholder="Введите ФИО ответственного МОЛ" 
                  isClearable
                  onChange={(selectedOption) => handleSelectChange(selectedOption, 'emr_resp_mol')} />
                </div>
              </div>

              {/* Кнопка "Создать новое ОС" */}
              <div className='button_block'>
                <button type="submit" className='btn_search'>Загрузить</button>
              </div>

            </div>
          </div>
        </form>
      </div>
      {/* Конец блока комбинированного поиска ОС */}


      {/* Блок поиска по номеру ОС" */}
      <div className="search_block" style={{ marginTop: '20px' }}>
        <div style={{ width: '500px' }}>
          <label className='field_name'>Поиск по номеру основного средства</label>
        </div>
        <input type="text" minLength="11" maxLength="11" id="emr_num" name="emr_num" placeholder="Введите 11 цифр ОС. Напр. 31001334927" value={EMRNum} onChange={handleEMRNumChange}/>
        <div style={{ width: '500px', display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <button onClick={searchEMRNum} className="btn_search">
            Загрузить
          </button>
        </div>

        {/* Блок отображения ошибок при поиске по номеру ОС */}
        {errors.length > 0 && (
          <div className="error-message">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </div>
        )}
        {/* Конец блока отображения ошибок при поиске по номеру ОС */}

      </div>
      {/* Конец блока поиска по номеру ОС" */}

        { ermUpperBar }
        {/* Блок таблицы с данными ОС */}
         {/* Блок заголовков для таблицы с данными ОС или заглушка{ermUpperBar} */}
          {dataFromBackend.map(item => (
          <div>
            <div className="erm_bar">
              <div className="erm_bar_part" style={{ width: '85px' }}><Link className="emr_link" to="/emr" state={{ label: 'open', emr_num: item?.emr_num }}>{item?.emr_num}</Link></div>
              <div className="erm_bar_part" style={{ width: '99px', backgroundColor: item?.emr_type === 1 ? '#ADF0C7' : '#FFF6B6' }}> {item?.emr_condition}</div>
              <div className="erm_bar_part" style={{ width: '200px', backgroundColor: item?.emr_type === 1 ? '#ADF0C7' : '#FFF6B6' }}>{item?.emr_descr_rus}</div>
              <div className="erm_bar_part" style={{ width: '200px', backgroundColor: item?.emr_type === 1 ? '#ADF0C7' : '#FFF6B6' }}>{item?.emr_descr_eng}</div>
              <div className="erm_bar_part" style={{ width: '120px', backgroundColor: item?.emr_type === 1 ? '#ADF0C7' : '#FFF6B6' }}>{item?.emr_factory_num}</div>
              <div className="erm_bar_part" style={{ width: '100px', backgroundColor: item?.emr_type === 1 ? '#ADF0C7' : '#FFF6B6' }}>{item?.emr_mm_num}</div>
              <div className="erm_bar_part" style={{ width: '200px', backgroundColor: item?.emr_type === 1 ? '#ADF0C7' : '#FFF6B6' }}>{item?.emr_detailed_location}</div>
              <div className="erm_bar_part" style={{ width: '100px' }}>{item?.emr_latest_emr2_num}</div>
            </div>
          </div>
        ))}
      {/* Конец блока таблицы с данными ОС */}





    </div>
    )
}

export default EMRTab