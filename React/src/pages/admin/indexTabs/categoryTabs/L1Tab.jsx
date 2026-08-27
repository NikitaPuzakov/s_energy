/* Вкладка "Категориальные данные" - "Объекты нахождения ОС - L1" */
import api from "../../../../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import React, { useState, useEffect } from 'react';
import './styles/CategoryTabs.css'
import Modal from "../../../../components/Modal" // Шаблон модального окна

const L1Tab = () => {

  // Переменные формы создания новой категории
  const [isAddVisible, setIsAddVisible] = useState(false); // Переменная, которая определяет, показывается ли поле ввода для новой категории
  const [formData, setFormData] = useState({ // Переменная с данными из формы создания новой категории
    location_id: '',
    location_name: '',
    });
  const handleAddShow = () => {setIsAddVisible(true);}; // Функция для открытия формы добавления новой категории
  const handleAddClose = () => { // Функция для закрытия формы добавления новой категории
    setIsAddVisible(false);
    setErrors(''); // Очищаем предыдущие ошибки
  };
  // Конец переменных формы создания новой категории


  // Переменные модального окна для удаления категории
  const [isModalDelOpen, setIsModalDelOpen] = useState(false); // Переменная, которая определяет, показывается ли модальное окно для подтверждения удаления категории
  const [modalDelData, setModalDelData] = useState(''); // Переменная, в которой обрабатываются данные из модального окна для подтверждения удаления категории
  const openModalDel = (data) => { // Переменная (функция), при вызове которой выполняются указанные в ней действия действия
    setModalDelData(data);
    setIsModalDelOpen(true);
  };
  const closeModalDel = () => setIsModalDelOpen(false); // Функция для закрытия модального окна для подтверждения удаления категории
  // Конец переменных модального окна для удаления категории


  // Переменные модального окна для редактирования категории
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);  // Переменная, которая определяет, показывается ли модальное окно для редактирования категории
  const [modalEditData, setModalEditData] = useState(''); // Переменная, в которой обрабатываются данные из модального окна для редактирования категории
  const [editData, setEditData] = useState({ // Переменная с данными из формы редактирования категории
    location_id: '',
    location_name: '',
  });
  const openModalEdit = (data) => { // Переменная (функция), при вызове которой выполняются указанные в ней действия действия
    setEditData(prev => ({
    ...prev,
      location_id: data.location_id,
      location_name: data.location_name
    }));
    setModalEditData(data);
    setIsModalEditOpen(true);
  };
  const closeModalEdit = () => setIsModalEditOpen(false);  // Функция для закрытия модального окна для редактирования категории
  // Конец переменных модального окна для редактирования категории


  const [isLoading, setIsLoading] = useState(true); // Переменная, которая нужна для заглушки в виде надписи "Загрузка" на время, пока рендерится страница
  const [dataFromBackend, setDataFromBackend] = useState(''); // Состояние для хранения данных, полученных с бэкенда

    // errors - объект, который содержит в себе все ошибки, возникшие при заполнении формы
    const [errors, setErrors] = useState(''); // errors получает начальное значение - пустая строка ('')

  ///////////////////////////////////////////////////////////////////////////
  ///////////////// Блок для получения информации с бэкенда /////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Функция, которая выполняет запрос на бэкенд и получает данные из БД с бэкенда
  const getDataFromBackend = async () => {
    try {
      const response = await api.get('/admin/get_data_from_l1/');
      setDataFromBackend(response.data); // Сохраняем результат в состояние

    } catch (error) {
      setDataFromBackend(`Произошла ошибка: ${error.message}`);
    } finally {
      setIsLoading(false); // Завершаем загрузку
    }
  };

  // Выполняем запрос при монтировании компонента (это позволяет выполнять запрос на бэкенд один раз только при загрузке страницы)
  useEffect(() => {
    getDataFromBackend(); // Выполняем функцию с запросом на бэкенд
  }, []);

  ///////////////////////////////////////////////////////////////////////////
  ////////////// Конец блока для получения информации с бэкенда /////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ////////////////////// Блок для добавления категории //////////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Отслеживаем изменения в форме добавления категории
  const handleAddChange = (form_change) => {
    form_change.preventDefault();
    const { name, value } = form_change.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  // Отправляем данные из формы добавления категории на бэкенд
  const handleAddCategory = async (form_change) => {
    form_change.preventDefault(); // Отменяет стандартную отправку формы (перезагрузку страницы)
    setErrors(''); // Очищаем предыдущие ошибки
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/add_l1/', formData);

      // При ошибке в создании записи в БД:
      if (response.data.errors) { // Если new_emr с бэкенда имеет значение отличное от false
        setErrors([...response.data.errors]); // Добавляем в массив ошибок сообщение об ошибке с бэкенда 
                                              // (если уникальное значение уже имеется в БД)
        return;
      // При ошибке в создании EMR:
      } else { 
        setIsAddVisible(false); // Закрываем форму для добавления новой категории
        setFormData(prevState => ({...prevState, location_id: '', location_name: ''})); // Очищаем поле ввода после добавления категории
        setDataFromBackend(response.data); // Обновляем состояние для хранения данных для вывода информации с бэкенда
      }

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  ////////////////// Конец блока для добавления категории ///////////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  //////,//////////////// Блок для удаления категории ///////////////////////
  ///////////////////////////////////////////////////////////////////////////
  
  // Обработчик отправки формы
  const handleCategoryDelete = (categoryId) => async (event) => {
    event.preventDefault(); // Предотвращаем стандартную отправку формы
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/delete_l1/', {
        location_id: categoryId});
        closeModalDel(); // Закрываем модальное окно подтверждения удаления категории
      // Обрабатываем ответ от бэкенда:
      setDataFromBackend(response.data); // Обновляем состояние для хранения данных для вывода информации с бэкенда
    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  //////////////////// Конец блока для удаления категории ///////////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  /////////////////// Блок для редактирования категории /////////////////////
  ///////////////////////////////////////////////////////////////////////////

  // Отслеживаем изменения в форме редактирования категории
  const handleEditChange = (form_change) => {
    form_change.preventDefault();
    const { name, value } = form_change.target;
    setEditData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  // Отправляем данные из формы редактирования категории на бэкенд
  const handleCategoryEdit = async (event) => {
    event.preventDefault(); // Предотвращаем стандартную отправку формы
    setErrors(''); // Очищаем предыдущие ошибки
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/edit_l1/', {
        location_id: editData.location_id,
        location_name: editData.location_name });

        // При ошибке в создании записи в БД:
        if (response.data.errors) { // Если new_emr с бэкенда имеет значение отличное от false
          setErrors([...response.data.errors]); // Добавляем в массив ошибок сообщение об ошибке с бэкенда 
                                                // (если уникальное значение уже имеется в БД)
          return;
        // При ошибке в создании EMR:
        } else { 
          closeModalEdit(); // Закрываем модальное окно редактирования категории
          setDataFromBackend(response.data); // Обновляем состояние для хранения данных для вывода информации с бэкенда
        }
    
      // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  //////////////// Конец блока для редактирования категории /////////////////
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


  ///////////////////////////////////////////////////////////////////////////
  /////// Блок заголовков для таблицы с данными категории или заглушки //////
  ///////////////////////////////////////////////////////////////////////////

  let ermUpperBar; // Объявляем переменную, которая будет либо блоком с заголовками, либо "заглушкой"
  if (dataFromBackend.length > 0) {
    // Если имеется хотя бы одна запись категории
    ermUpperBar = (
          /* Блок заголовков для таблицы с данными категории */
          <div className="erm_bar" style={{ margin: '0.3px' }}>
            <div className="erm_bar_part_top" style={{ width: '100px', backgroundColor: '#C6DCFF'}}>
              ID
            </div>
            <div className="erm_bar_part" style={{ width: '100%', backgroundColor: '#C6DCFF', justifyContent: 'center' }}>
              <div style={{ display: 'flex', flexGrow: '1', justifyContent: 'center' }}>
                Название объекта нахождения ОС
              </div>
              <div style={{ width: '140px', display: 'flex'}}></div>
            </div>
          </div>
          /* Конец блока заголовков для таблицы с данными категории */
    );
  } else {
    // "Надпись - заглушка" на тот случай, если нет ни одной записи категории
    ermUpperBar = (<h4 className="hello_text">На данный момент не добавлено ни одного объекта нахождения ОС</h4>);
  }

  ///////////////////////////////////////////////////////////////////////////
  /// Конец блока заголовков для таблицы с данными категории или заглушки ///
  ///////////////////////////////////////////////////////////////////////////


    return (
    <div>

      {/* Блок модального окна для удаления категории */}
      <Modal
        isOpen={isModalDelOpen}
        onClose={closeModalDel}
        data={modalDelData} // передаём данные в модальное окно
      >
        <div style={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
          <label className='ordinary_text'>Вы действительно хотите удалить "{modalDelData?.location_name}?"</label>
        </div>
        <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: '25px' }}>
          <button className='btn_reg' style={{ height: '35px' }} onClick={handleCategoryDelete(modalDelData?.location_id)}>Удалить</button>
          <button className='btn_reg' style={{ height: '35px' }} onClick={closeModalDel}>Отменить</button>
        </div>
      </Modal>
      {/* Конец блока модального окна для удаления категории */}


      {/* Блок модального окна для редактирования категории */}
      <Modal
        isOpen={isModalEditOpen}
        onClose={closeModalEdit}
        data={modalEditData} // передаём данные в модальное окно
      >
        <form onSubmit={handleCategoryEdit} style={{ marginTop: '25px', marginBottom: '25px' }}>
          <input
            id="location_name" name="location_name"
            style={{ width: '100%' }}
            type="text" maxLength="40"
            value={editData.location_name}
            onChange={handleEditChange}
            placeholder="Введите название объекта нахождения ОС"
            required
          />
          <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: '25px' }}>
            <button type="submit" className='btn_reg' style={{ height: '35px' }} >Сохранить</button>
            <button className='btn_reg' style={{ height: '35px' }} onClick={closeModalEdit}>Отменить</button>
          </div>
        </ form>
      </Modal>
      {/* Конец блока модального окна для редактирования категории */}
      

      {/* Блок для добавления категории */}
      {!isAddVisible ? (
        <div style={{ marginTop: '25px', marginBottom: '25px' }}>
          <button onClick={handleAddShow} className='btn_reg'>Добавить новый <br/> объект нахождения ОС</button>
        </div>
      ) : (
        <form onSubmit={handleAddCategory} style={{ marginTop: '25px', marginBottom: '25px' }}>
          <div>
            <input
              id="location_name" name="location_id"
              type="text" maxLength="4"
              value={formData.location_id}
              onChange={handleAddChange}
              placeholder="Введите id нового объекта нахождения ОС (4 знака)"
              required
            />
          </div>
          <div>
            <input
              id="location_name" name="location_name"
              type="text" maxLength="40"
              value={formData.location_name}
              onChange={handleAddChange}
              placeholder="Введите название нового объекта нахождения ОС"
              required
            />
          </div>
          <div style={{ display: 'flex', gap: '20px', marginTop: '10px', justifyContent: 'flex-end', width: '500px' }}>
            <button className="btn_mini" type="submit">Создать</button>
            <button onClick={handleAddClose} className="btn_mini">Отмена</button>
          </div>
        </form>
      )}
      {/* Конец блока для добавления категории */}


      {/* Блок отображения ошибок */}
      {errors.length > 0 && (
        <div className="error-message" style={{ marginTop: '25px', marginBottom: '25px' }}>
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
        </div>
      )}
      {/* Конец блока отображения ошибок */}


      {/* Блок таблицы с данными категории */}
      {ermUpperBar} {/* Блок заголовков для таблицы с данными категории или заглушка */}

      {dataFromBackend.map(item => (
        <div>
          <div className="erm_bar">
            <div className="erm_bar_part_top" style={{ width: '100px', backgroundColor: '#FFF6B6' }}>
              {item?.location_id}
            </div>
            <div className="erm_bar_part" style={{ width: '100%', backgroundColor: '#FFF6B6', display: 'flex', justifyContent: 'space-between' }}>
              {item?.location_name}
              <div style={{ width: '140px', display: 'flex', gap: '20px' }}>
                <a href="#" className="link_category_del" onClick={() => openModalEdit({location_id: item?.location_id, location_name: item?.location_name})}>Редактировать</a>
                <a href="#" className="link_category_del" onClick={() => openModalDel({location_id: item?.location_id, location_name: item?.location_name})}>Удалить</a>
              </div>
            </div>
          </div>
        </div>
      ))}
      {/* Конец блока таблицы с данными категории */}

    </div>
    )
}

export default L1Tab