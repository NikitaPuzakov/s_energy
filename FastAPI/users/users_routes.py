# В этом файле находятся все пути для системы пользователей
from .users_functions import create_new_user, check_unique_working_email, check_unique_personal_email, check_unique_employees_number, create_access_and_refresh_tokens, check_access_token, auth_user, check_refresh_token, authorized_users_route, get_users_data_by_id, edit_users_data
from business_logic.business_logic_functions import get_data_from_l2, get_data_from_l1, get_data_from_l3, get_data_from_l4
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from typing import Annotated, Dict
from schemas import UserRegisterSchema, ProfileEditorSchema
from fastapi import Depends, Response, APIRouter, Cookie
import settings


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login") # извлекает Bearer‑токен (Access-токен) из заголовка Authorization входящего в HTTP‑запрос


router = APIRouter(
    prefix="/users",  # Префикс для всех маршрутов в этом роутере
    tags=["Система пользователей"]    # Тег для группировки в документации Swagger
)


# Адрес, по которому принимаем данные из формы регистрации с фронтенда
@router.post('/register/')
def registration(form_data: UserRegisterSchema, response: Response):
    registration_errors = [] # Создаем список, содержащий сообщения об ошибках (наличие в БД значений, которые должны быть уникальными)
                             # (чтобы не было пользователей с одинаковыми users_working_email и/или users_personal_email и/или users_employees_number)
    # Проверяем, есть ли уже в БД значение, переданное с фронтенда (users_working_email)
    working_email_error = check_unique_working_email(form_data.users_working_email)
    if working_email_error: # Если есть - сооббщение об этом (working_email_error) добавляем в список с ошибками (registration_errors)
        registration_errors.append(working_email_error) # Добавляем сообщение об ошибке в список
    
    # Если пользователь передал данные о личном email (users_personal_email):
    if form_data.users_personal_email:
        # Проверяем, есть ли уже в БД значение, переданное с фронтенда (users_personal_email)
        personal_email_error = check_unique_personal_email(form_data.users_personal_email)
        if personal_email_error: # Если есть - сооббщение об этом (personal_email_error) добавляем в список с ошибками (registration_errors)
            registration_errors.append(personal_email_error)
    
    # Если пользователь передал данные о номере сотрудника (для СЭ) (users_employees_number):
    if form_data.users_employees_number:
        # Проверяем, есть ли уже в БД значение, переданное с фронтенда (users_employees_number)
        employees_number_error = check_unique_employees_number(form_data.users_employees_number)
        if employees_number_error: # Если есть - сооббщение об этом (employees_number_error) добавляем в список с ошибками (registration_errors)
            registration_errors.append(employees_number_error)
    
    # Если пользовательские данные отсутствуют в БД
    if not registration_errors:
        new_user_id = create_new_user(form_data) # Создаем запись о новом пользователе в БД. Получаем id созданного пользователя в БД или False (если запись не сделана)
        # Если не получилось создать запись о новом пользователе в БД
        if not new_user_id:
            # Возвращаем в формате JSON:
            # access_token - это access-токен созданного пользователя (токен или None)
            # errors - список с сообщением(ями) об ошибках (список или None)
            return {'access_token': None,
                    'errors': ['Ошибка в базе данных при создании нового пользователя. Попробуйте позже']}
                
        refresh_token, access_token = create_access_and_refresh_tokens(new_user_id) # Создаем новые access_token и refresh_token
        # Запись refresh-токена в cookies
        response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,          # Защита от доступа через JS (XSS)
        #secure=True,           # Только по HTTPS
        samesite="lax",         # Защита от CSRF
        max_age=settings.ACCESS_KEY_VALID_PERIOD  # Время жизни refresh-токена
        )
        return {'access_token': access_token,
                'errors': None}
    # Если пользовательский email уже есть в БД (т.е. такой пользователь уже зарегистрирован)
    else:
        return {'access_token': None, 
                'errors': registration_errors}


# Адрес, по которому принимаем данные из формы авторизации с фронтенда
@router.post("/login/")
# OAuth2PasswordRequestForm - встроенная зависимость в библиотеке FastAPI, 
# которая автоматически извлекает "username" и "password" из данных формы с фронтенда 
# (именно так должны называться поля на фронтенде - этого требует FastAPI, 
# поэтому с фронтенда мы получаем: form_data.username - рабочая электронная почта
#                                  form_data.password - соответственно, введенный пользователем пароль)
async def login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()], response: Response):
    # Проверяем, есть ли пользователь с такой рабочей электронной почтой и паролем в БД
    # Если такой пользователь есть - мы получим его id
    # Если такого пользователя нет - получим False
    users_id = auth_user(form_data) # users_id будет равен id или False
    # Если пользователь прошел аутентификацию (users_id равен числу(int))
    if users_id:
        refresh_token, access_token = create_access_and_refresh_tokens(users_id) # Создаем access и refresh - токены
        # Запись refresh-токена в cookies
        response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,          # Защита от доступа через JS (XSS)
        #secure=True,           # Только по HTTPS
        samesite="lax",         # Защита от CSRF
        max_age=settings.ACCESS_KEY_VALID_PERIOD  # Время жизни refresh-токена
        )
        return {
            'access_token': access_token
        }
    # Если пользователь не прошел аутентификацию (access-токен равен None)
    else:
        return {
            'access_token': None
        }


# Адрес, по которому происходит выход из авторизации. Удаляет refresh-токен из cookies
@router.get('/logout/')
def delete_refresh_token_from_cookies(response: Response):
    response.delete_cookie('refresh_token')
    return None


# Адрес, который нужен для проверки того, авторизован ли пользователь (для отображения меню "Зарегистрироваться / Личный кабинет", а также для обновления токенов)
@router.post('/refresh/')
def refresh(response: Response, refresh_token: str = Cookie(None), access_token: str = Depends(oauth2_scheme)):
    users_data = check_access_token(access_token) # Проверяем access-токен на подлинность и срок годности. В ответ получаем словарь с данными из токена или False

    if users_data: # Если access-токен прошел проверку
        return access_token
    else: # Если access-токен не прошел проверку
        if refresh_token: # Если у пользователя есть refresh-токен
            data_from_refresh_token = check_refresh_token(refresh_token) # Проверяем refresh-токен. Если он валидный, то возвращаем данные из него. Если не валидный - возвращаем False
            if data_from_refresh_token: # Если refresh-токен валидный
                refresh_token, new_access_token = create_access_and_refresh_tokens(data_from_refresh_token['users_id']) # Создаем новые access_token и refresh_token
                # Запись refresh-токена в cookies
                response.set_cookie(
                key="refresh_token",
                value=refresh_token,
                httponly=True,          # Защита от доступа через JS (XSS)
                #secure=True,           # Только по HTTPS
                samesite="lax",         # Защита от CSRF
                max_age=settings.ACCESS_KEY_VALID_PERIOD  # Время жизни refresh-токена
                )
                return new_access_token
            else: # Если refresh-токен не валидный
                return None
        else:  # Если у пользователя нет refresh-токена
            return None


# Адрес, по которому возвращаются данные для отображения выпадающих списков "Место работы (Объект)", "Отдел / Служба", "Дисциплина", "Компания"
@router.get('/selects/')
def data_for_users_select():
    return {'users_workplace': get_data_from_l1(), # Данные из таблицы l1 'Объекты нахождения ОС'
            'users_department': get_data_from_l3(), # Данные из таблицы l3 'Названия отделов / служб'
            'users_subject': get_data_from_l4(), # Данные из таблицы l4 'Дисциплины'
            'users_company': get_data_from_l2(), # Данные из таблицы l2 'Названия компаний'
            }


# Адрес, по которому возвращаются данные о профиле пользователя
@router.post('/get_usres_data/')
def get_usres_data(frontend_data: dict, access_token_data: Dict = Depends(authorized_users_route)):
    # Проверяем право доступа пользователя
    if access_token_data['users_role'] != 3: # Если пользователь не админ
        if frontend_data['users_id'] != access_token_data['users_id']: # Если пользователь не является пользователем, о котором запрашиваются данные
            return False # Запрещаем доступ к основному средству
    users_data = get_users_data_by_id(frontend_data['users_id']) # Запрашиваем данные о пользователе
    return users_data


# Адрес, по которому принимаются данные для редактирования профиля пользователя
@router.post('/edit_profile/')
def edit_profile(response: Response, frontend_data: ProfileEditorSchema, access_token_data: Dict = Depends(authorized_users_route)):
    # Проверяем право доступа пользователя
    
    if access_token_data['users_role'] != 3: # Если пользователь не админ
        if frontend_data.users_id != access_token_data['users_id']: # Если пользователь не является ответственным за данное основное средство (ОС)
            return False # Запрещаем доступ к основному средству
    
    users_data = get_users_data_by_id(frontend_data.users_id) # Запрашиваем данные о пользователе из БД

    edit_errors = [] # Создаем список, содержащий сообщения об ошибках (наличие в БД значений, которые должны быть уникальными)
                             # (чтобы не было пользователей с одинаковыми users_working_email и/или users_personal_email и/или users_employees_number)

    # Проверяем, изменил ли пользователь users_working_email, сравнивая значение с фронтенда с тем, что уже есть в БД
    if frontend_data.users_working_email != users_data.users_working_email:
        # Проверяем, есть ли уже в БД значение, переданное с фронтенда (users_working_email)
        working_email_error = check_unique_working_email(frontend_data.users_working_email)
        if working_email_error: # Если есть - сооббщение об этом (working_email_error) добавляем в список с ошибками (edit_errors)
            edit_errors.append(working_email_error) # Добавляем сообщение об ошибке в список

    # Проверяем, изменил ли пользователь users_personal_email, сравнивая значение с фронтенда с тем, что уже есть в БД
    if frontend_data.users_personal_email != users_data.users_personal_email:   
        # Проверяем, есть ли уже в БД значение, переданное с фронтенда (users_personal_email)
        personal_email_error = check_unique_personal_email(frontend_data.users_personal_email)
        if personal_email_error: # Если есть - сооббщение об этом (personal_email_error) добавляем в список с ошибками (edit_errors)
            edit_errors.append(personal_email_error)

    # Проверяем, изменил ли пользователь users_employees_number, сравнивая значение с фронтенда с тем, что уже есть в БД
    if frontend_data.users_employees_number != users_data.users_employees_number:    
        # Проверяем, есть ли уже в БД значение, переданное с фронтенда (users_employees_number)
        employees_number_error = check_unique_employees_number(frontend_data.users_employees_number)
        if employees_number_error: # Если есть - сооббщение об этом (employees_number_error) добавляем в список с ошибками (edit_errors)
            edit_errors.append(employees_number_error)

    if not edit_errors:
        result_of_editing_users_data = edit_users_data(frontend_data, frontend_data.users_id) # Редактируем запись о пользователе в БД. Получаем True (если запись изменена) или False (если запись не изменена)
        # Если не получилось редактировать запись пользователя в БД
        if not result_of_editing_users_data:
            # Возвращаем в формате JSON:
            # access_token - это access-токен пользователя (токен или None)
            # errors - список с сообщением(ями) об ошибках (список или None)
            return {'access_token': None,
                    'errors': ['Ошибка в базе данных при редактировании данных пользователя. Попробуйте позже']}

        refresh_token, access_token = create_access_and_refresh_tokens(frontend_data.users_id) # Создаем новые access_token и refresh_token
        # Запись refresh-токена в cookies
        response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,          # Защита от доступа через JS (XSS)
        #secure=True,           # Только по HTTPS
        samesite="lax",         # Защита от CSRF
        max_age=settings.ACCESS_KEY_VALID_PERIOD  # Время жизни refresh-токена
        )
        return {'access_token': access_token,
                'errors': None}
    # Если уникальные данные с фронтенда уже есть в БД
    else:
        return {'access_token': None, 
                'errors': edit_errors}
