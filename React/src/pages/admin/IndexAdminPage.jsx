/* Страница "Главная страница администратора" */
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import api from "../../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import React, { useState } from 'react';
import GeneralTab from "./indexTabs/GeneralTab" // Tab 'Общее'
import EMRTab from "./indexTabs/EMRTab" // Tab 'Основные средства'
import UsersTab from "./indexTabs/UsersTab" // Tab 'Пользователи'
import CategoryDataTab from "./indexTabs/CategoryDataTab" // Tab 'Категориальные данные'


const IndexAdminPage = () => {

  const [loadedTabs, setLoadedTabs] = useState([true, false, false, false]); // Состояние, показывающее какая вкладка открыта, чтобы загрузить её содержимое

  // Эта функция будет вызваться, когда пользователь переключается между вкладками
  // Эта функция нужна для того, чтобы загружать содержимое <TabPanel> только при переходе на соответствующую вкладку
  const handleTabSelect = (index) => {
    setLoadedTabs(prev => {
      const newLoaded = [...prev];
      if (!newLoaded[index]) {
        newLoaded[index] = true;  // Загружаем вкладку при первом открытии
      }
      return newLoaded;
    });
  };


    return (
      <Tabs onSelect={handleTabSelect}>
    <TabList>
      <Tab ><label className='ordinary_text'>Общее</label></Tab>
      <Tab><label className='ordinary_text'>Основные средства</label></Tab>
      <Tab><label className='ordinary_text'>Пользователи</label></Tab>
      <Tab><label className='ordinary_text'>Категориальные данные</label></Tab>
    </TabList>


    {/* Вкладка "Общее" */}
    <TabPanel>
      {loadedTabs[0] ? (
    <>
      <GeneralTab/>
    </>
  ) : null}
    </TabPanel>


    {/* Вкладка "Основные средства" */}
    <TabPanel>
        {loadedTabs[1] ? (
    <>
      <EMRTab/>
    </>
  ) : null}
    </TabPanel>


    {/* Вкладка "Пользователи" */}
    <TabPanel>
        {loadedTabs[2] ? (
    <>
      <UsersTab/>
    </>
  ) : null}
    </TabPanel>


    {/* Вкладка "Категориальные данные" */}
    <TabPanel>
        {loadedTabs[3] ? (
    <>
      <CategoryDataTab/>
    </>
  ) : null}
    </TabPanel>
  </Tabs>
  
    )
}

export default IndexAdminPage