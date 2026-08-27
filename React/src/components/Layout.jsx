/* Основной шаблон оформления */
import logo from './images/logo.svg'

import './styles/layout.css'
import { Outlet, useOutletContext } from 'react-router-dom';

const Layout = ({ children }) => {
  const dataFromToken = useOutletContext(); // Получаем данные access-токена из из контекста родительского элемента
  const userRole = dataFromToken['users_role']; // Получаем роль пользователя из access-токена

  // Блок "Войти / Зарегистрироваться / Личный кабинет"
  let block;
  if (userRole > 0) {
    block = <div className="div-register">
              <div className="register"><a href="/personal_account">Личный кабинет</a></div>
            </div>;
  } else {
    block = <div className="div-register">
              <div className="register"><a href="/login">Войти</a><pre> / </pre><a href="/register">Зарегистрироваться</a></div>
            </div>;
  }

  return (
<div className="body">

  {/* Верхнее меню */}
  <div className="top-bar">
    <nav className="top-menu">
      <div className="container-logo">
        <img src={logo} className="logo" alt="Sakhalinenergy"/>
      </div>
      <ul>
        <li><a href="/">Домашняя<br />страница</a></li>
        <li><a href="/procedure">Процедуры<br />Общества</a></li>
        <li><a href="/wiki">WIKI ОБТК</a></li>
        <li><a href="/questions_answers">Вопросы и ответы</a></li>
        <li><a href="/support">Поддержка</a></li>
      </ul>
      {/* Импортируем блок с "Войти/Зарегистрироваться" или "Личный кабинет" */}
          {block}
      </nav>
  </div>

  {/* Блок с основным контентом (импортируем из страницы) */}
  <div className="content">
    <Outlet context={dataFromToken} /> {/* Здесь будет отображаться дочерний компонент */}
  </div>

  {/* Нижнее меню */}
  <div className="bottom-bar">
    <div className="bottom-menu-hr">
      <hr />
      <nav className="bottom-menu">
        <div className="bottom-menu-copyright-div"><p className="copyright">© 2026 my-site.<br />Все права защищены.</p></div>
          <ul>
            <li className="bottom-menu item-1"><a href="/conf_info">Конфиденциальность личной информации и данных</a></li>
            <li className="bottom-menu item-2"><a href="/user_agreement">Пользовательское <br /> соглашение</a></li>
            <li className="bottom-menu item-3"><a href="/cookies_policy">Политика обработки файлов cookie</a></li>
          </ul>
      </nav>
    </div>
  </div>

</div>
)}

export default Layout