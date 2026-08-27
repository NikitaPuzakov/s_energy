/* Страница "Главная страница администратора" */
import api from "../../../functions/Api" // Перехватчик запросов, добавляющий Bearer токен в заголовки запросов на бэкенд
import React, { useState } from 'react';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import L1Tab from "./categoryTabs/L1Tab" // Tab 'L1'
import L2Tab from "./categoryTabs/L2Tab" // Tab 'L2'
import L3Tab from "./categoryTabs/L3Tab" // Tab 'L3'
import L4Tab from "./categoryTabs/L4Tab" // Tab 'L4'
import S2Tab from "./categoryTabs/S2Tab" // Tab 'S2'
import S3Tab from "./categoryTabs/S3Tab" // Tab 'S3'


const CategoryDataTab = () => {
   const [loadedCategoryTabs, setLoadedCategoryTabs] = useState([true, false, false, false]); // Состояние, показывающее какая вкладка открыта, чтобы загрузить её содержимое
  
    // Эта функция будет вызваться, когда пользователь переключается между вкладками
    // Эта функция нужна для того, чтобы загружать содержимое <TabPanel> только при переходе на соответствующую вкладку
    const handleCategoryTabSelect = (index) => {
      setLoadedCategoryTabs(prev => {
        const newLoaded = [...prev];
        if (!newLoaded[index]) {
          newLoaded[index] = true;  // Загружаем вкладку при первом открытии
        }
        return newLoaded;
      });
    };

    return (
      <Tabs onSelect={handleCategoryTabSelect}>
    <TabList>
      <Tab ><label className='ordinary_text'>Объекты нахождения ОС - L1</label></Tab>
      <Tab><label className='ordinary_text'>Названия компаний - L2</label></Tab>
      <Tab><label className='ordinary_text'>Названия отделов / служб - L3</label></Tab>
      <Tab><label className='ordinary_text'>Дисциплины - L4</label></Tab>
      <Tab><label className='ordinary_text'>Статусы ОС - S2</label></Tab>
      <Tab><label className='ordinary_text'>Типы ОС - S3</label></Tab>
    </TabList>


    {/* Вкладка "«Объекты нахождения ОС» - L1" */}
    <TabPanel>
      {loadedCategoryTabs[0] ? (
    <>
      <L1Tab/>
    </>
  ) : null}
    </TabPanel>


    {/* Вкладка "«Названия компаний» - L2" */}
    <TabPanel>
        {loadedCategoryTabs[1] ? (
    <>
      <L2Tab/>
    </>
  ) : null}
    </TabPanel>


    {/* Вкладка "«Названия отделов / служб» - L3" */}
    <TabPanel>
        {loadedCategoryTabs[2] ? (
    <>
      <L3Tab/>
    </>
  ) : null}
    </TabPanel>


    {/* Вкладка "«Дисциплины» - L4" */}
    <TabPanel>
        {loadedCategoryTabs[3] ? (
    <>
      <L4Tab/>
    </>
  ) : null}
    </TabPanel>


        {/* Вкладка "«Статусы ОС» - S2" */}
    <TabPanel>
        {loadedCategoryTabs[4] ? (
    <>
      <S2Tab/>
    </>
  ) : null}
    </TabPanel>


        {/* Вкладка "«Типы ОС» - S3" */}
    <TabPanel>
        {loadedCategoryTabs[5] ? (
    <>
      <S3Tab/>
    </>
  ) : null}
    </TabPanel>
  </Tabs>
  
    )
}

export default CategoryDataTab