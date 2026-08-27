// Этот код выполняет загрузку с бэкенда ('/users_selects/') данных для выпадающих списков на странице регистрации пользователя

import base_URL from "../config/Config"
import React, { useState, useEffect } from 'react';
import api from "../functions/Api"

const EMRSelect = () => {
  // Состояния для данных с бэкенда  
  const [emr_status, setEMRStatus] = useState({});
  const [emr_location_num, setWorkplaces] = useState({});
  const [emr_users_company, setCompanies] = useState({});
  const [emr_type, setOSType] = useState({});


  // Флаги загрузки и ошибок
  const [select_loading, setLoading] = useState(true);
  const [select_error, setError] = useState(null);

  // Загрузка данных с бэкенда
  useEffect(() => {
    const fetchEMRSelect = async () => {
      try {
        const response = await api.get('/business_logic/emr_selects/');
        
        // Преобразуем данные для удобства использования
        setEMRStatus(response.data.emr_status || {});
        setWorkplaces(response.data.emr_location_num || {});
        setCompanies(response.data.emr_users_company || {});
        setOSType(response.data.emr_type || {});

      } catch (err) {
        setError('Не удалось загрузить данные для выбора. Проверьте подключение к сети.');
        console.error('Ошибка загрузки данных:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEMRSelect();
  }, []);

  // Рендеринг опций для emr_status
  const EMRStatusOptions = () => {
  if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return emr_status.map(item => (
    <option key={item?.status_emr_name} value={item?.status_emr_id}>
      {item?.status_emr_name}
    </option>
  ));
};


  // Рендеринг опций для emr_location_num
  const WorkplacesOptions = () => {
    if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return emr_location_num.map(item => (
    <option key={item?.location_name} value={item?.location_id}>
      {item?.location_name}
    </option>
  ));
};


  // Рендеринг опций для emr_users_company
  const CompaniesOptions = () => {
    if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return emr_users_company.map(item => (
    <option key={item?.company_name} value={item?.company_id}>
      {item?.company_name}
    </option>
  ));
};

  // Рендеринг опций для emr_type
  const OSTypeOptions = () => {
    if (select_loading) {
    return <option disabled>Загрузка данных...</option>;
  }

  if (select_error) {
    return <option disabled>Ошибка загрузки данных</option>;
  }

  return emr_type.map(item => (
    <option key={item?.type_emr_name} value={item?.type_emr_id}>
      {item?.type_emr_name}
    </option>
  ));
};
  // Возвращаем объект с функциями рендера
  return { EMRStatusOptions, WorkplacesOptions, CompaniesOptions, OSTypeOptions };
};

export default EMRSelect;
 