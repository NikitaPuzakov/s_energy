import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import ProtectedRoute from './functions/ProtectedRoute';
import AccessTokenData from './functions/AccessTokenData';
import { AccessTokenLoader } from './functions/AccessTokenLoader';
import Layout from './components/Layout' // Общий шаблон
// Импорт страниц:
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PersonalPage from './pages/PersonalPage'
import IndexAdminPage from './pages/admin/IndexAdminPage'
import AddNewEMRPage from './pages/admin/AddNewEMR'
import EMRPage from './pages/EMRPage'
import EditProfilePage from './pages/EditProfilePage'
import EditEMRPage from './pages/EditEMRPage'
import TransferEMRPage from './pages/TransferEMRPage'
import AdminEditProfilePage from './pages/admin/AdminEditProfilePage'
import WikiPage from './pages/static_pages/WikiPage'
import QuestionsAnswersPage from './pages/static_pages/QuestionsAnswersPage'
import IndexPage from './pages/static_pages/IndexPage'
import ProcedurePage from './pages/static_pages/ProcedurePage'
import Page404 from './pages/static_pages/Page404'
import SupportPage from './pages/static_pages/SupportPage'
import ConfidentialityInfoPage from './pages/static_pages/ConfidentialityInfoPage'
import UserAgreementPage from './pages/static_pages/UserAgreementPage'
import CookiesPolicyPage from './pages/static_pages/CookiesPolicyPage'


// Дерево путей
const router = createBrowserRouter ([
  {
    path: '/',
    element: <AccessTokenData />, // При загрузке любой страницы сначала получаем данные из access-токена
    loader: AccessTokenLoader, // Проверяет валидность access-токена, отправляя его на бэкенд
    children: [
      {
        element: <Layout />, // Общий макет для страниц
        children: [
          {
            // Маршруты для всех пользователей (роль 0, 1, 2, 3)
            element: <ProtectedRoute roles={[0, 1, 2, 3]} />,
            children: [
              {
                index: true, // Соответствует пути '/', Главная страница
                element: <IndexPage/>,
              },
              {
                path: 'procedure', // Процедуры
                element: <ProcedurePage/>,
              },
              {
                path: 'wiki', // Wiki
                element: <WikiPage/>,
              },
              {
                path: 'questions_answers', // Вопросы и ответы
                element: <QuestionsAnswersPage/>,
              },
              {
                path: 'support', // Поддержка
                element: <SupportPage/>,
              },
              {
                path: 'conf_info', // Конфиденциальность информации
                element: <ConfidentialityInfoPage/>,
              },
              {
                path: 'user_agreement', // Пользовательское соглашение
                element: <UserAgreementPage/>,
              },
              {
                path: 'cookies_policy', // Политика обработки файлов cookie
                element: <CookiesPolicyPage/>,
              },
            ],
          },

          {
            // Маршруты для неавторизованных пользователей (роль 0)
            element: <ProtectedRoute roles={[0]} />,
            children: [
              {
                path: 'login',
                element: <LoginPage/>, // Страница авторизации
              },
              {
                path: 'register',
                element: <RegisterPage/>, // Страница регистрации
              },
            ],
          },

          {
            // Маршруты для авторизованных пользователей (роль 1, 2, 3)
            element: <ProtectedRoute roles={[1, 2, 3]} />,
            children: [
              {
                path: 'personal_account', // Личный кабинет
                element: <PersonalPage/>,
              },
              {
                path: 'emr', // Страница новой или измененной ОС
                element: <EMRPage/>,
              },
            ],
          },

          {
            // Маршруты для авторизованных пользователей (роль 2, 3)
            element: <ProtectedRoute roles={[2, 3]} />,
            children: [
              {
                path: 'edit_profile', // Страница редактирования профиля пользователя
                element: <EditProfilePage/>,
              },
              {
                path: 'edit_emr', // Страница редактирования ОС
                element: <EditEMRPage/>,
              },
              {
                path: 'transfer_emr', // Страница передачи ОС другому пользователю
                element: <TransferEMRPage/>,
              },
            ],
          },

          {
            // Маршруты для админа (роль 3)
            element: <ProtectedRoute roles={[3]} />,
            children: [
              {
                path: 'admin', // Главная страница администратора
                element: <IndexAdminPage/>,
              },
              {
                path: 'add_new_emr', // Страница добавления нового ОС
                element: <AddNewEMRPage/>,
              },
              {
                path: 'edit_profile_by_admin', // Страница добавления нового ОС
                element: <AdminEditProfilePage/>,
              },
            ],
          },
          
        ],
      },
    ],
    },

      // Маршрут 404 — должен быть последним в списке
      {
        path: '*',
        element: <Page404 />, // Страница 404
      },
]);


function App() {
  return (
    <RouterProvider router={router} />
  );
}

export default App;
