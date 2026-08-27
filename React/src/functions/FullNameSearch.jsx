import Select, { components } from 'react-select';
import { matchSorter } from 'match-sorter'; // Библиотека для фильтрации поиска
import api from "../functions/Api"
import React, { useState, useEffect } from 'react';


const FullNameSearch = () => {

  const [result, setResult] = useState(''); // Состояние для хранения данных(ФИО и id пользователей из БД), полученных с бэкенда
  const [isLoading, setIsLoading] = useState(false); // Состояние загрузки данных с бэкенда
  const [inputValue, setInputValue] = useState(''); // Состояние для хранения значения для поиска, введенного пользователем

  // Функция, которая получает ФИО и id пользователей из БД с бэкенда
  const getDataFromBackend = async () => {
    setIsLoading(true); // Устанавливаем состояние загрузки
    setResult(''); // Очищаем предыдущий результат
    try {
      const response = await api.get('/business_logic/test/');
      setResult(response.data); // Сохраняем результат в состояние
    } catch (error) {
      setResult(`Произошла ошибка: ${error.message}`);
    } finally {
      setIsLoading(false); // Снимаем состояние загрузки
    }
  };

  // Выполняем запрос при монтировании компонента (это позволяет выполнять запрос на бэкенд один раз при загрузке страницы)
  useEffect(() => {
    getDataFromBackend();
  }, []);


  // Список данных, в которых выполняется поиск
  const options = Object.entries(result).map(([key, value]) => ({
  value: key,
  label: value
  }));

  const filteredOptions = matchSorter(options, inputValue, { keys: ['label'] }); // Создаем модуль для фильтрации поиска
};



const SearchPage = () => {
  return (
    <div>
    <Select options={filteredOptions} 
    onInputChange={setInputValue}
    id="emr_model" 
    name="emr_model" 
    placeholder="Введите ФИО сотрудника" />
    </div>
  );
};


export default SearchPage;



