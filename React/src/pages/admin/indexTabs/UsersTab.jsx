/* Страница "Главная страница администратора" */
import api from "../../../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import React, { useState, useEffect } from 'react';
import Select, { components } from 'react-select'; // Библиотека для выпадающего списка с поиском
import { matchSorter } from 'match-sorter'; // Библиотека для фильтрации поиска
import { Link } from 'react-router-dom';


const UsersTab = () => {
  const [firstRequest, setFirstRequest] = useState(false); // Переменная, которая показывает были ли уже запросы на бэкенд (true - были, false - не были)
  const [dataFromBackend, setDataFromBackend] = useState([]); // Состояние для хранения данных, полученных с бэкенда

  const usersWithRole1 = async () => { // Функция, при вызове которой выполняются указанные в ней действия действия
    await getDataFromBackend('users_role', 1);
  }



    // Состояние для хранения данных для комбинированного поиска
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

  // Устанавливает значение из react-select в форму отправки данных
  const handleSelectChange = (selectedOption, fieldName) => {
  setFormData(prevState => ({
    ...prevState,
    [fieldName]: selectedOption ? selectedOption.value : ''
  }));
  };


  const handleSubmit = async (form_change) => {
    form_change.preventDefault(); // Отменяет стандартную отправку формы (перезагрузку страницы)

    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/search_users/', {category: 'users_id', data: formData.users_id});
      setFirstRequest(true);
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
  ///////////////// Блок для получения информации с бэкенда /////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Отправляем данные из формы добавления категории на бэкенд
  const getDataFromBackend = async (category, data) => {
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/search_users/', {category: category, data: data});
      setFirstRequest(true);
      setDataFromBackend(response.data)
    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  ///////////// Конец блока для получения информации с бэкенда //////////////
  ///////////////////////////////////////////////////////////////////////////





  ///////////////////////////////////////////////////////////////////////////
  //////// Блок заголовков для таблицы с пользователями или заглушки ////////
  ///////////////////////////////////////////////////////////////////////////

  let ermUpperBar; // Объявляем переменную, которая будет либо блоком с заголовками, либо "заглушкой"

  if (dataFromBackend.length > 0) {
    // Если за пользователем закреплено хотя бы одно ОС
    ermUpperBar = (
          /* Блок заголовков для таблицы с данными ОС */
          <div className="erm_bar" style={{ marginTop: '20px' }}>
            <div className="erm_bar_part_top" style={{ width: '250px', backgroundColor: '#C6DCFF' }}>Фамилия Имя Отчество</div>
            <div className="erm_bar_part_top" style={{ width: '180px', backgroundColor: '#C6DCFF' }}>Рабочий email</div>
            <div className="erm_bar_part_top" style={{ width: '100px', backgroundColor: '#C6DCFF' }}>Номер телефона</div>
            <div className="erm_bar_part_top" style={{ width: '180px', backgroundColor: '#C6DCFF' }}>Компания пользователя</div>
            <div className="erm_bar_part_top" style={{ width: '180px', backgroundColor: '#C6DCFF' }}>Место работы пользователя</div>
            <div className="erm_bar_part_top" style={{ width: '180px', backgroundColor: '#C6DCFF' }}>Должность пользователя</div>
            <div className="erm_bar_part_top" style={{ width: '50px', backgroundColor: '#C6DCFF' }}>Роль</div>
          </div>
          /* Конец блока заголовков для таблицы с данными ОС */
    );
  } else{
    // "Надпись - заглушка" на тот случай, если за пользователем не закреплено ни одного ОС
    ermUpperBar = (<h4 className="hello_text" style={{ marginTop: '20px' }}>Под заданные параметры не найдено ни одного пользователя</h4>);
  }

  ///////////////////////////////////////////////////////////////////////////
  ///// Конец блока заголовков для таблицы с пользователями или заглушки ////
  ///////////////////////////////////////////////////////////////////////////
    return (
    <div>
      <a type="button" className='btn_reg' style={{width: '180px', height: '65px' }} onClick={() => usersWithRole1()}><center>Пользователи с<br/> неподтвержденным<br/> аккаунтом</center></a>


      {/* Блок поиска по номеру ОС" */}
      <form className="search_block" style={{ marginTop: '20px' }} onSubmit={handleSubmit}>
        <div style={{ width: '500px' }}>
          <label className='field_name'>Поиск по номеру основного средства</label>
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
                  onChange={(selectedOption) => handleSelectChange(selectedOption, 'users_id')} />
                </div>
              </div>


        <div style={{ width: '500px', display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <button type='submit' className="btn_search">
            Загрузить
          </button>
        </div>
      </form>
      {/* Конец блока поиска по номеру ОС" */}

      {firstRequest === false ? null : ermUpperBar}
      


        {/* Блок таблицы с данными ОС */}
         {/* Блок заголовков для таблицы с данными ОС или заглушка{ermUpperBar} */}
          {dataFromBackend.map(item => (
          <div>
            <div className="erm_bar">
              <div className="erm_bar_part" style={{ width: '250px' }}><Link className="emr_link" to="/edit_profile_by_admin" state={{ users_id: item?.users_id }}>{item?.users_surname} {item?.users_name} {item?.users_patronymic}</Link></div>
              <div className="erm_bar_part" style={{ width: '180px' }}>{item?.users_working_email}</div>
              <div className="erm_bar_part" style={{ width: '100px' }}>{item?.users_phone}</div>
              <div className="erm_bar_part" style={{ width: '180px' }}>{item?.company.company_name}</div>
              <div className="erm_bar_part" style={{ width: '180px' }}>{item?.workplace.location_name}</div>
              <div className="erm_bar_part" style={{ width: '180px' }}>{item?.users_position}</div>
              <div className="erm_bar_part" style={{ width: '50px' }}>{item?.users_role}</div>
            </div>
          </div>
        ))}
      {/* Конец блока таблицы с данными ОС */}

    </div>
    )
}

export default UsersTab