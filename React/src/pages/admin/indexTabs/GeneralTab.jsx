/* Страница "Главная страница администратора" */
import api from "../../../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import React, { useState } from 'react';


const GeneralTab = () => {
  const [selectedTable, setSelectedTable] = useState('');
  const [selectedFileType, setSelectedFileType] = useState('');
  const [selectedFormatData, setSelectedFormatData] = useState('');

  const handleExportClick = async (form_change) => {
    form_change.preventDefault(); // Отменяет стандартную отправку формы (перезагрузку страницы)

    // Отправляем POST‑запрос на бэкенд на '/admin/export_db/':
    try {
      // Отправляем запрос на бэкенд
      const response = await api.post('/admin/export_db/', 
      {Table: selectedTable, FileType: selectedFileType, FormatData: selectedFormatData}, 
      {responseType: 'blob'});
    // Настраиваем скачивание файла
    const fileName = `${selectedTable}.${selectedFileType}`; // Определяем имя скачиваемого файла
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    // Обработка сетевых ошибок и ошибок сервера
    } catch (err) {
      setErrors('Ошибка соединения с сервером');// Выводим пользователю сообщение 'Ошибка соединения с сервером'
    }
  };

    return (
    <div>
      {/* Содержимое вкладки "Общее" */}
      <label className='ordinary_text'><h3>Экспорт из БД</h3></label>
      <form style={{
        marginBottom: '10px'
      }}
      onSubmit={handleExportClick}>
        <div style={{
        display: 'flex',
        gap: '20px',
        marginBottom: '10px'
      }}>
        {/* Выбор таблицы для экспорта */}
        <select style={{width: '250px'}} 
          value={selectedTable}
          onChange={(e) => setSelectedTable(e.target.value)}
          required>
          <option value="">Выберите таблицу для экспорта</option>
          <option value="users">«Пользователи» - Users</option>
          <option value="a1">«Основные средства» - A1</option>
          <option value="a2">«Комментарии по основным средствам»  - A2</option>
          <option value="l1">«Объекты нахождения ОС» - L1</option>
          <option value="l2">«Названия компаний» - L2</option>
          <option value="l3">«Названия отделов / служб» - L3</option>
          <option value="l4">«Дисциплины» - L4</option>
          <option value="s2">«Статусы ОС» - S2</option>
          <option value="s3">«Типы ОС» - S3</option>
        </select>

        {/* Выбор тип файла для экспорта */}
        <select style={{width: '250px'}} 
          value={selectedFileType}
          onChange={(e) => setSelectedFileType(e.target.value)}
          required>
          <option value="">Выберите тип файла для экспорта</option>
          <option value="csv">CSV</option>
          <option value="xls">Excel</option>
        </select>

        {/* Выбор формата данных для экспорта */}
        <select style={{width: '250px'}} 
          value={selectedFormatData}
          onChange={(e) => setSelectedFormatData(e.target.value)}
          required>
          <option value="">Выберите формат данных</option>
          <option value="original">Данные в исходном формате</option>
          <option value="convenient">Данные в удобном формате</option>
        </select>
        </div>

        {/* Кнопка для экспорта */}
        <button
          type="submit"
          className="btn"
        >
          Получить файл
        </button>
      </form>
      <label className='ordinary_text'>* Формат данных <br/>
        <b>Данные в исходном формате:</b> имена столбцов и содержимое ячеек идентично базе данных (для резервного копирования БД)<br/>
        <b>Данные в удобном формате:</b> названия столбцов на русском, содержимое ячеек - вместо id объектов из других таблиц вставлены значения этих объектов
      </label>
    </div>
    )
}

export default GeneralTab