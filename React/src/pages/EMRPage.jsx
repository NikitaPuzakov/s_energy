import { useLocation, useOutletContext } from 'react-router-dom';
import './styles/EMRPage.css'
import React, { useState, useEffect } from 'react';
import api from "../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import { Link } from 'react-router-dom';
import Modal from "../components/Modal" // Шаблон модального окна
import { useNavigate } from 'react-router-dom'; // Компонент для перенаправления пользователя на другой адрес


const NewEMR = () => {
  const navigate = useNavigate(); // Создаем объект для перехода на другую страницу в случае успешного удаления ОС

  const { state } = useLocation(); // state - это данные, переданные с предыдущей страницы:
                                   // state.label - метка, отмечающая статус изменений для вывода информационного сообщения (new)
                                      // label = 'new' - когда пользователь создавал новое основное средство (ОС)
                                      // label = 'upd' - когда пользователь менял информацию в основном средстве (ОС)
                                      // label = 'open' - когда пользователь просто открыл основное средство (ОС)
                                   // state.emr_num - id основного средства (ОС)
  
  const dataFromToken = useOutletContext(); // Получаем данные access-токена из родительского элемента
  const userRole = dataFromToken['users_role']; // Получаем роль пользователя из данных access-токена
  const userId = dataFromToken['users_id']; // Получаем ID пользователя из данных access-токена
  const [isLoading, setIsLoading] = useState(true); // Переменная, которая нужна для заглушки в виде надписи "Загрузка" на время, пока рендерится страница
  const [commentsFromBackend, setCommentsFromBackend] = useState(); // Переменная, которая нужна для отображения комментариев


    // Переменные модального окна для удаления категории
    const [isModalDelOpen, setIsModalDelOpen] = useState(false); // Переменная, которая определяет, показывается ли модальное окно для подтверждения удаления категории
    const [modalDelData, setModalDelData] = useState(''); // Переменная, в которой обрабатываются данные из модального окна для подтверждения удаления категории
    const openModalDel = (data) => { // Переменная (функция), при вызове которой выполняются указанные в ней действия действия
      setModalDelData(data);
      setIsModalDelOpen(true);
    };
    const closeModalDel = () => setIsModalDelOpen(false); // Функция для закрытия модального окна для подтверждения удаления категории
    // Конец переменных модального окна для удаления категории
  
    

    // Переменные модального окна для удаления категории
    const [isModalCommentDelOpen, setIsModalCommentDelOpen] = useState(false); // Переменная, которая определяет, показывается ли модальное окно для подтверждения удаления категории
    const [modalCommentDelData, setModalCommentDelData] = useState(''); // Переменная, в которой обрабатываются данные из модального окна для подтверждения удаления категории
    const openModalCommentDel = (data) => { // Переменная (функция), при вызове которой выполняются указанные в ней действия действия
      setModalCommentDelData(data);
      setIsModalCommentDelOpen(true);
    };
    const closeModalCommentDel = () => setIsModalCommentDelOpen(false); // Функция для закрытия модального окна для подтверждения удаления категории
    // Конец переменных модального окна для удаления категории

  ///////////////////////////////////////////////////////////////////////////
  //////////////// Блок для вывода информационного сообщения ////////////////
  ///////////////////////////////////////////////////////////////////////////

  let heading; // Переменная, в которой содержится информационное сообщение
  if (state.label === 'new') { // Если пользователь создавал новое основное средство (ОС)
    heading = <div className="label">Новое основное средство (ОС) создано</div>;
  } else if (state.label === 'upd') { // Если пользователь менял информацию в основном средстве (ОС)
    heading = <div className="label">Внесены изменения в данные основного средства (ОС)</div>;
  } else { // Если пользователь просто открыл основное средство (ОС)
    heading = null;
  }

  ///////////////////////////////////////////////////////////////////////////
  ///////////// Конец блока для вывода информационного сообщения ////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ///////////////// Блок для получения информации с бэкенда /////////////////
  ///////////////////////////////////////////////////////////////////////////

  const [dataFromBackend, setDataFromBackend] = useState(''); // Состояние для хранения данных(основное средство (ОС), пользователя, комментариев), полученных с бэкенда

  // Функция, которая выполняет запрос на бэкенд и получает данные из БД с бэкенда
  const getDataFromBackend = async () => {
    try {
      const response = await api.post('/business_logic/get_emr_data/', {
      emr_num: state.emr_num});
      setDataFromBackend(response.data); // Сохраняем результат в состояние
      setCommentsFromBackend(response.data.comments_data); // Сохраняем комменты в состояние

    } catch (error) {
      setDataFromBackend(`Произошла ошибка: ${error.message}`);
    } finally {
      setIsLoading(false); // Завершаем загрузку
    }
  };

  // Выполняем запрос при монтировании компонента (это позволяет выполнять запрос на бэкенд один раз только при загрузке страницы)
  useEffect(() => {
    getDataFromBackend();
  }, []);

  ///////////////////////////////////////////////////////////////////////////
  ////////////// Конец блока для получения информации с бэкенда /////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ////////////////////////// Блок для удаления ОС ///////////////////////////
  ///////////////////////////////////////////////////////////////////////////
  
  // Обработчик отправки формы
  const handleEMRDelete = (EMRId) => async (event) => {
    event.preventDefault(); // Предотвращаем стандартную отправку формы
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/delete_emr/', {
        emr_num: EMRId});
        closeModalDel(); // Закрываем модальное окно подтверждения удаления категории
      // Обрабатываем ответ от бэкенда:
      // При успешном удалении EMR:
      console.log(response.data)
      if (response.data && response.data !== false) { // Если ответ с бэкенда имеет значение отличное от false

        // Перенаправляем пользователя на личну страницу
        navigate('/personal_account', { 
          replace: true, // С этим параметром пользователь не сможет вернуться на страницу редактирования новой EMR (во избежание путаницы) 
        });
            // При ошибке в удалении EMR:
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
  /////////////////////// Конец блока для удаления ОС ///////////////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ///////////////// Блок для добавления новых комментариев //////////////////
  ///////////////////////////////////////////////////////////////////////////
  
  // Состояние для хранения данных формы
  const [formData, setFormData] = useState('');

  // Обработчик изменения полей формы
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  // Обработчик отправки формы
  const handleCommentAdd = async (form_change) => {
    event.preventDefault(); // Предотвращаем стандартную отправку формы

    // Отправляем POST‑запрос на бэкенд на '/admin/add_emr/':
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/business_logic/add_new_comment/', 
        {new_comment_text: formData.new_comment_text,
         emr_num: state.emr_num
        });

      // Обрабатываем ответ от бэкенда:
      // При успешном создании новой EMR:
      setCommentsFromBackend(response.data.comments_data); // Обновляем блок с комментариями, добавив комменты, полученные с бэкенда

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }

    // Сброс текста формы после отправки коммента
    setFormData({ new_comment_text: '' });
  };

  ///////////////////////////////////////////////////////////////////////////
  ////////////// Конец блока для добавления новых комментариев //////////////
  ///////////////////////////////////////////////////////////////////////////


  ///////////////////////////////////////////////////////////////////////////
  ///////////////////// Блок для удаления комментариев //////////////////////
  ///////////////////////////////////////////////////////////////////////////
  
  // Обработчик отправки формы
  const handleCommentDelete = (commentId) => async (event) => {
  event.preventDefault(); // Предотвращаем стандартную отправку формы

    // Отправляем POST‑запрос на бэкенд на '/admin/add_emr/':
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/business_logic/delete_comment/', {
        comment_id: commentId,
        emr_num: state.emr_num});

      // Обрабатываем ответ от бэкенда:
      // При успешном удалени комментария:
      closeModalCommentDel()
      setCommentsFromBackend(response.data.comments_data); // Обновляем блок с комментариями, добавив комменты, полученные с бэкенда

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

  ///////////////////////////////////////////////////////////////////////////
  ////////////////// Конец блока для удаления комментариев //////////////////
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

  let upperBand; // Объявляем переменную, которая определяет отображение кнопки "Удалить ОС"
  if (userRole === 3) { // Если пользователь админ (userRole = 3), то отображаем кнопку
    upperBand = <a type="button" className='btn' onClick={() => openModalDel()}>Удалить ОС</a>
  } else {
    upperBand = null;
  }

  return (
    
    <div>

      {/* Блок модального окна для удаления комментария ОС */}
      <Modal
        isOpen={isModalCommentDelOpen}
        onClose={closeModalCommentDel}
        data={modalCommentDelData} // передаём данные в модальное окно
      >
        <div style={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
          <label className='ordinary_text'>Вы действительно хотите удалить комментарий?</label>
        </div>
        <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: '25px' }}>
          <button className='btn_reg' style={{ height: '35px' }} onClick={handleCommentDelete(modalCommentDelData)}>Удалить</button>
          <button className='btn_reg' style={{ height: '35px' }} onClick={closeModalCommentDel}>Отменить</button>
        </div>
      </Modal>
      {/* Конец блока модального окна для удаления комментария ОС */}



      {/* Блок модального окна для удаления ОС */}
      <Modal
        isOpen={isModalDelOpen}
        onClose={closeModalDel}
        data={dataFromBackend} // передаём данные в модальное окно
      >
        <div style={{ display: 'flex', width: '100%', justifyContent: 'center' }}>
          <label className='ordinary_text'>Вы действительно хотите удалить "{state.emr_num}?"</label>
        </div>
        <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: '25px' }}>
          <button className='btn_reg' style={{ height: '35px' }} onClick={handleEMRDelete(state.emr_num)}>Удалить</button>
          <button className='btn_reg' style={{ height: '35px' }} onClick={closeModalDel}>Отменить</button>
        </div>
      </Modal>
      {/* Конец блока модального окна для удаления ОС */}
      



      {/* Верхняя полоса с кнопками "Изменить данные ОС" */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '45px',
        width: '100%',
      }}>
        <span style={{ marginRight: '30px' }}>{upperBand}</span>
        <Link
            to='/transfer_emr'
            state={{ emr_num: state.emr_num }}
            style={{ marginRight: '30px', width: '270px' }}
            type="button"
            className="btn"
            >
            Передать ОС другому пользователю
          </Link>
          
          <Link
            to='/edit_emr'
            state={{ emr_num: state.emr_num }}
            type="button"
            className="btn"
            >
            Изменить данные ОС
          </Link>
      </div>

  
      {heading} {/* Информационное сообщение */}

      {/* Номер и название основного средства */}
      <h3 className="emr_heading">Информация по ОС № {dataFromBackend.emr_data?.emr_num} {dataFromBackend.emr_data?.emr_descr_rus}</h3>

      <div className="full_part">

      {/* Левая половина */}
      <div className="half_part">
        
        <table className="table">
          <thead>
            <tr>
              <th colSpan="2" className="header-cell">
                Данные по ОС
              </th>
            </tr>
          </thead>
          <tbody>
              <tr>
                <td className="data-cell">Статус ОС</td>
                <td className="data-cell">{dataFromBackend.emr_data?.status?.status_emr_name}</td>
              </tr>
              <tr>
                <td className="data-cell">Описание оборудования на английском</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_descr_eng}</td>
              </tr>
              <tr>
                <td className="data-cell">Номер объекта ОС</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_obj_num}</td>
              </tr>
              <tr>
                <td className="data-cell">Дополнительный номер ОС</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_addit_num}</td>
              </tr>
              <tr>
                <td className="data-cell">Дата ввода ОС в эксплуатацию</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_date_expl}</td>
              </tr>
              <tr>
                <td className="data-cell">Состояние ОС</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_condition}</td>
              </tr>
              <tr>
                <td className="data-cell">Серийный номер</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_serial_num}</td>
              </tr>
              <tr>
                <td className="data-cell">Парт номер</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_part_num}</td>
              </tr>
              <tr>
                <td className="data-cell">Заводской (серийный номер)</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_factory_num}</td>
              </tr>
              <tr>
                <td className="data-cell">Модель</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_model}</td>
              </tr>
              <tr>
                <td className="data-cell">ММ номер</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_mm_num}</td>
              </tr>
              <tr>
                <td className="data-cell">Координата X</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_x_coord}</td>
              </tr>
              <tr>
                <td className="data-cell">Координата Y</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_y_coord}</td>
              </tr>
              <tr>
                <td className="data-cell">Объект нахождения ОС</td>
                <td className="data-cell">{dataFromBackend.emr_data?.location_num?.location_name}</td>
              </tr>
              <tr>
                <td className="data-cell">Детальное расположение оборудования</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_detailed_location}</td>
              </tr>
              <tr>
                <td className="data-cell">Номер последней инвентаризации ОС</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_num_last_invent}</td>
              </tr>
              <tr>
                <td className="data-cell">Номер последней ОС-2</td>
                <td className="data-cell">{dataFromBackend.emr_data?.emr_latest_emr2_num}</td>
              </tr>
              <tr>
                <td className="data-cell">Ответственный МОЛ</td>
                <td className="data-cell">{dataFromBackend.emr_data?.resp_mol?.users_surname} {dataFromBackend.emr_data?.resp_mol?.users_name} {dataFromBackend.emr_data?.resp_mol?.users_patronymic}</td>
              </tr>
              <tr>
                <td className="data-cell">Тип ОС</td>
                <td className="data-cell">{dataFromBackend.emr_data?.type?.type_emr_name}</td>
              </tr>
          </tbody>
        </table>
      
      </div>

      {/* Правая половина */}

      <div className="half_part">
        <table className="table">
          <thead>
            <tr>
              <th colSpan="2" className="header-cell">
                Данные пользователя, ответственного за ОС
              </th>
            </tr>
          </thead>
          <tbody>
              <tr>
                <td className="data-cell">ФИО</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_surname} {dataFromBackend.users_data?.users_name} {dataFromBackend.users_data?.users_patronymic}</td>
              </tr>
              <tr>
                <td className="data-cell">Рабочая электронная почта пользователя</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_working_email}</td>
              </tr>
              <tr>
                <td className="data-cell">Личная электронная почта пользователя</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_personal_email}</td>
              </tr>
              <tr>
                <td className="data-cell">Номер телефона для связи с пользователем</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_phone}</td>
              </tr>
              <tr>
                <td className="data-cell">Запасной номер телефона для связи с пользователем</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_second_phone}</td>
              </tr>
              <tr>
                <td className="data-cell">Номер рации для связи с пользователем</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_transmitter}</td>
              </tr>
              <tr>
                <td className="data-cell">Должность пользователя</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_position}</td>
              </tr>
              <tr>
                <td className="data-cell">Номер сотрудника (для СЭ)</td>
                <td className="data-cell">{dataFromBackend.users_data?.users_employees_number}</td>
              </tr>
              <tr>
                <td className="data-cell">Место работы пользователя (Объект)</td>
                <td className="data-cell">{dataFromBackend.users_data?.workplace?.location_name}</td>
              </tr>
              <tr>
                <td className="data-cell">Отдел / Служба пользователя</td>
                <td className="data-cell">{dataFromBackend.users_data.department?.department_name}</td>
              </tr>
              <tr>
                <td className="data-cell">Дисциплина пользователя</td>
                <td className="data-cell">{dataFromBackend.users_data?.subject?.subject_name}</td>
              </tr>
              <tr>
                <td className="data-cell">Компания пользователя</td>
                <td className="data-cell">{dataFromBackend.users_data?.company?.company_name}</td>
              </tr>
          </tbody>
        </table>
      </div>
      </div>
      

      {/* Комментарии */}
      <div>
        <div style={{ color: '#305BAB', fontWeight: 'bold', fontFamily: 'Arial, sans-serif', marginTop: '15px', fontSize: '18px' }}>Комментарии</div>
        {commentsFromBackend.map(item => (
          <div className="comments_main">

            <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', marginBottom: '15px' }}>
              <div style={{ display: 'flex', gap: '20px'}}>
                <div>
                  Дата: {item.comments_date}
                </div>

                <div>
                  Автор: {item?.author?.users_surname} {item?.author?.users_name} {item?.author?.users_patronymic}
                </div>
              </div>

              <div>
                {
                  (userRole === 3 || item?.comments_author === userId)
                    ? (<a role="button" className="link_comment_del" onClick={() => openModalCommentDel(item?.comments_id)}>Удалить комментарий</a>)
                    : null
                }
              </div>
            </div>

            <div>
              {item.comments_text}
            </div>

          </div>
        ))}
      </div>
      {/* Конец комментариев */}


      {/* Форма добавления новых комментариев */}
      <div>
        <form onSubmit={handleCommentAdd}>
          <div>
            <textarea
            id="new_comment_text"
            name="new_comment_text"
            value={formData.new_comment_text}
            onChange={handleChange}
            rows={4}
            cols={50}
            placeholder="Введите текст комментария"
            style={{ width: '100%' }}
            required
            />
          </div>
          
          <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          height: '45px',
          width: '100%',
          }}>
            <button
              type="submit"
              className="btn"
              >
              Добавить комментарий
            </button>
          </div>
        </form>
      </div>
      {/* Конец формы добавления новых комментариев */}


    </div>
  );
};



export default NewEMR;