// Этот код выполняет загрузку с бэкенда ('/users_selects/') данных для выпадающих списков на странице регистрации пользователя

import base_URL from "../config/Config"
import React, { useState, useEffect } from 'react';

const UsersSelect = () => {
  // Состояния для данных с бэкенда
  const [users_workplaces, setWorkplaces] = useState({});
  const [users_companies, setCompanies] = useState({});
  const [users_subjects, setSubjects] = useState({});
  const [users_departments, setDepartments] = useState({});

  // Флаги загрузки и ошибок
  const [select_loading, setLoading] = useState(true);
  const [select_error, setError] = useState(null);

  // Загрузка данных с бэкенда
  useEffect(() => {
    const fetchUsersSelect = async () => {
      try {
        const response = await fetch(base_URL + '/users/selects/');
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        
        // Преобразуем данные для удобства использования
        setWorkplaces(data.users_workplace || {});
        setDepartments(data.users_department || {});
        setSubjects(data.users_subject || {});
        setCompanies(data.users_company || {});

      } catch (err) {
        setError('Не удалось загрузить данные для выбора. Проверьте подключение к сети.');
        console.error('Ошибка загрузки данных:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsersSelect();
  }, []);

  // Рендеринг опций для users_workplace
  const WorkplaceOptions = () => {
  if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return users_workplaces.map(item => (
    <option key={item?.location_name} value={item?.location_id}>
      {item?.location_name}
    </option>
  ));
};


  // Рендеринг опций для users_company
  const CompanyOptions = () => {
    if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return users_companies.map(item => (
    <option key={item?.company_name} value={item?.company_id}>
      {item?.company_name}
    </option>
  ));
};


  // Рендеринг опций для users_department
  const DepartmentOptions = () => {
    if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return users_departments.map(item => (
    <option key={item?.department_name} value={item?.department_id}>
      {item?.department_name}
    </option>
  ));
};

  // Рендеринг опций для users_subject
  const SubjectOptions = () => {
    if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return users_subjects.map(item => (
    <option key={item?.subject_name} value={item?.subject_id}>
      {item?.subject_name}
    </option>
  ));
};
  // Возвращаем объект с функциями рендера
  return { WorkplaceOptions, DepartmentOptions, SubjectOptions, CompanyOptions };
};

export default UsersSelect;
 