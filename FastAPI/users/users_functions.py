# В этом файле находятся все функции для функционирования системы пользователей

import os 
from sqlalchemy.orm import selectinload, defer
from dotenv import load_dotenv
from sqlalchemy import exists, select
from models import User # , refresh_keys # Для расширенной версии системы пользователей
from database import engine, session
import time # Для указания времени жизни токенов
import settings
#  import secrets # Для расширенной версии системы пользователей # Для генерации случайного ключа refresh-токенов
import bcrypt # Библиотека для хэширования пароля
from jose import jwt, JWTError, ExpiredSignatureError # Библиотека для создани токенов
from fastapi.security import OAuth2PasswordBearer
from fastapi import Depends, HTTPException, status

load_dotenv() # Загружаем переменные из .env

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login") # извлекает Bearer‑токен (Access-токен) из заголовка Authorization входящего в HTTP‑запрос


'''
Функция hash_password():
1) Принимает password - пароль, введенный пользователем
2) Генерирует соль
3) Получает перец из переменных окружения
4) Объединяет пароль с перцем и переводит их в байтовый формат
5) Из пароля, перца и соли генерирует хэш
6) Функция возвращает сгенерированный хэш
'''
# Функция для создания хэша пароля при регистрации
def hash_password(password):
    pepper = os.environ.get('PEPPER_KEY')  # PEPPER_KEY — имя переменной окружения
    # Объединяем пароль с перцем и переводим их в байтовый формат
    # Библиотека bcrypt принимает пароль и соль только в байтовом формате
    password_pepper = (password + pepper).encode('utf-8')
    salt = bcrypt.gensalt()  # Генерация соли (уже в байтовом формате)
    hash = bcrypt.hashpw(password_pepper, salt)  # Создание хеша
    return hash


'''
Функция create_new_user():
1) Принимает JSON - объект с данными нового пользователя
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем нового пользователя в БД
def create_new_user(users_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_user = User(
                users_surname=users_data.users_surname, # Фамилия сотрудника
                users_name=users_data.users_name, # Имя сотрудника
                users_patronymic=users_data.users_patronymic, # Отчество сотрудника
                users_working_email=users_data.users_working_email, # Рабочая электронная почта пользователя (испольуется, как логин)
                users_personal_email=users_data.users_personal_email, # Личная электронная почта пользователя
                users_phone=users_data.users_phone, # Номер телефона для связи с пользователем
                users_second_phone=users_data.users_second_phone, # Запасной номер телефона для связи с пользователем
                users_transmitter=users_data.users_transmitter, # Номер рации для связи с пользователем
                users_position=users_data.users_position, # Должность пользователя
                users_employees_number=users_data.users_employees_number, # Номер сотрудника (для СЭ)
                users_workplace=users_data.users_workplace, # Место работы пользователя (Объект)
                users_department=users_data.users_department, # Отдел / Служба пользователя
                users_subject=users_data.users_subject, # Дисциплина пользователя
                users_company=users_data.users_company, # Компания пользователя
                users_hashed_password=hash_password(users_data.users_password), # Хэшированный пароль пользователя
                users_role=users_data.users_role, # Роль пользователя в системе
            )
            # Добавляем в сессию
            session.add(new_user)
            session.commit()  # Сохраняем в БД
            return new_user.users_id  # Запись в БД создана. Возвращаем id пользователя из БД. Это делается для того, чтобы убедиться, что запись сделана + так мы узнаем users_id нового пользователя
    except Exception:
        return False # Запись в БД не создана


'''
Функция auth_user():
1) Принимает JSON - объект с логином (адресом рабочей электронной почты) и нехешированным паролем пользователя
2) Проверяет есть ли данный адрес рабочей электронной почты в БД
3) Проверяет равны ли хэш пароля, пришедшего с фронта, и хэш пароля из БД
4) Функция возвращает:
 - id пользователя - если аутентификация пройдена
 - False - если аутентификация не пройдена
'''
def auth_user(users_data):
    working_email = users_data.username # Логин (Адрес рабочей электронной почты), введенный пользователем
    password = users_data.password # Пароль, введенный пользователем
    # Получаем данные пользователя из БД
    # Если строка не найдена (нет такого пользователя) - data_from_db будет None
    # Если строка найдена - data_from_db будет данными пользователя
    request = select(User).where(User.users_working_email == working_email)
    data_from_db = session.scalars(request).first() # Данные пользователя из БД

    # Если пользователь с такой рабочей электронной почтой есть в БД
    if data_from_db is not None:
        # Пользователь с фронтенда присылает обычный пароль, а в БД
        # содержится хэшированный пароль. Поэтому мы хэшируем пароль 
        # с фронта и сравниваем его с хэшем с бэка через функцию checkpw библиотеки bcrypt
        pepper = os.environ.get('PEPPER_KEY')  # PEPPER_KEY — имя переменной окружения
        # Объединяем пароль с перцем и переводим их в байтовый формат
        # Библиотека bcrypt принимает пароль и соль только в байтовом формате 
        password_pepper = (password + pepper).encode('utf-8')
        # Сравниваем пароль, полученный от пользователя с фронтенда и пароль из БД
        # Получаем True - если пароли равны или False - если не равны
        check_result = bcrypt.checkpw(password_pepper, data_from_db.users_hashed_password) # True или False
        # Если аутентификация пройдена успешно
        if check_result:
            return data_from_db.users_id # Возвращаем id пользователя
        # Если аутентификация не пройдена
        else:
            return False # Аутентификация не пройдена
    # Если пользователя с такой рабочей электронной почтой нет в БД
    else:
        return False # Аутентификация не пройдена


'''
Функция create_access_and_refresh_tokens():
1) Принимает id пользователя
2) Получаем из БД данные пользователя по его id
3) Высчитывает истечение срока годности для access-токена: настоящее время (в Unix-формате) + срок жизни access - токена
4) Получает из глобальных переменных секретные ключи и алгоритм шифрования для access-токена
5) Создает новый access-токен
6) Высчитывает истечение срока годности для refresh-токена: настоящее время (в Unix-формате) + срок жизни refresh - токена
7) Получает из глобальных переменных секретные ключи и алгоритм шифрования для refresh-токена
8) Создает новый refresh-токен
9) Изменяет в БД запись о старом refresh - токене или добавляет в БД запись о новом refresh - токене
10) Функция возвращает новые access и refresh - токены
'''
# Создаем новые access и refresh - токены
def create_access_and_refresh_tokens(id):
    # Получаем данные о пользователе из БД. Таким образом в токенах всегда будет самая актуальная информация о пользователе на случай, если админ изменит информацию пользователя в БД
    users_data = session.get(User, id)

    # Создаем access-токен
    expire_access = time.time() + settings.ACCESS_KEY_VALID_PERIOD # Текущее время в секундах + срок жизни access - токена
    # Словарь с информацией, которая будет храниться в access - токене
    to_encode_access = {'users_id': users_data.users_id, # id пользователя
                        'users_name': users_data.users_name, # Имя пользователя
                        'users_patronymic': users_data.users_patronymic, # Отчество пользователя
                        'users_role': users_data.users_role, # Роль пользователя
                        'exp': expire_access # Срок годности access - токена
                                             # В токене срок годности должен называться именно 'exp' и быть именно в Unix формате
                                             # - тогда срок годности будет автоматически проверяться библиотекой jose
                        }
    access_key = os.environ.get('ACCESS_KEY')  # ACCESS_KEY — имя переменной окружения. Секретный ключ для access - токена
    access_algorithm = os.environ.get('ACCESS_ALGORITHM')  # ACCESS_ALGORITHM — имя переменной окружения. Алгоритм шифрования для access - токена
    access_token = jwt.encode(to_encode_access, access_key, access_algorithm) # Создаем access-токен

    # Создаем refresh-токен
    '''
    Это для расширенной версии системы пользователей
    # Для того, чтобы не хранить в базе данных сам refresh-токен (он бывает разного размера и придется для его хранения выделить больше памяти)
    # создаем код фиксированной длины (refresh_tokens_key) и храним этот код в БД и в refresh-токене. 
    # А когда проверяем refresh-токен на оригинальность, то извлекаем refresh_tokens_key из refresh-токена и сравниваем его с тем, что в БД
    refresh_tokens_key = secrets.token_hex(32) # Генерируем случайный ключ для refresh-токена (64 символа)
    '''
    expire_refresh = time.time() + settings.ACCESS_KEY_VALID_PERIOD # Текущее время в секундах + срок жизни refresh - токена
    # Словарь с информацией, которая будет храниться в refresh - токене
    to_encode_refresh = {'users_id': users_data.users_id, # id пользователя
                         'users_role': users_data.users_role, # Роль пользователя
                         #Это для расширенной версии системы пользователей. Это нужно добавить в словарь ниже
                         #'refresh_tokens_key': refresh_tokens_key, # Случайный ключ
                         'exp': expire_refresh # Срок годности access - токена
                                               # В токене срок годности должен называться именно 'exp' и быть именно в Unix формате
                                               # - тогда срок годности будет автоматически проверяться библиотекой jose
                         }
    refresh_key = os.environ.get('REFRESH_KEY')  # REFRESH_KEY — имя переменной окружения. Секретный ключ для refresh - токена
    refresh_algorithm = os.environ.get('REFRESH_ALGORITHM')  # REFRESH_ALGORITHM — имя переменной окружения. Алгоритм шифрования для refresh - токена
    refresh_token = jwt.encode(to_encode_refresh, refresh_key, refresh_algorithm) # Создаем refresh-токен
    '''
    Это для расширенной версии системы пользователей
    # Меняем в БД старый refresh_tokens_key на новый refresh_tokens_key
    # Если старый refresh_tokens_key равен None 
    # (такое бывает при регистрации или если закончился срок годности предыдущего refresh - токена)
    # тогда запись о старом refresh - токене не изменяем в БД (потому что там о нем нет записи)
    if old_refresh_tokens_key is None:
        try: # Пытаемся сделать запись в БД в таблицу Refresh_key
            with engine.connect() as connection:
                query = insert(Refresh_key).values(
                    refresh_tokens_users_id=users_data.users_id, # ID сотрудника
                    refresh_tokens_key=refresh_tokens_key, # Сгенерированный случайный ключ
                    refresh_token_expire=expire_refresh, # Время (в Unix-формате) окончания срока годности refresh-токена
                    )
                connection.execute(query)
                connection.commit()
        except Exception:
            return refresh_token, access_token # Запись в БД не создана. Но все равно вернем токены. Пользователь не сможет ими пользоваться и ему придется авторизоваться, но так хотя бы не будет ошибки (нужно доделать!)
    # Если старый ключ (old_refresh_tokens_key) не равен None 
    # (такое бывает при обычном обновлении refresh - токена)
    # тогда изменяем запись о старом refresh_tokens_key из БД (потому что старый токен уже не действителен)
    else:
        try: # Пытаемся сделать запись в БД в таблицу refresh_keys
            with engine.connect() as connection:
                query = update(Refresh_key).where(
                    (Refresh_key.refresh_tokens_users_id == users_data.users_id) &
                    (Refresh_key.refresh_tokens_key == old_refresh_tokens_key)
                ).values(
                    refresh_tokens_users_id=users_data.users_id, # ID пользователя, которому принадлежит данный refresh-токен
                    refresh_tokens_key=refresh_tokens_key, # Сгенерированный случайный ключ
                    refresh_token_expire=expire_refresh, # Время (в Unix-формате) окончания срока годности refresh-токена
                )
                connection.execute(query)
                connection.commit()
        except Exception:
            return refresh_token, access_token # Запись в БД не создана. Но все равно вернем токены. Пользователь не сможет ими пользоваться и ему придется авторизоваться, но так хотя бы не будет ошибки (нужно доделать!)
    '''

    return refresh_token, access_token # В случае расширенной версии системы пользователей, эту строку нужно убрать


'''
Функция check_access_token():
1) Принимает access - токен
2) Получает из глобальных переменных секретный ключ и алгоритм шифрования access - токена
3) Расшифровывает access - токен
4) Функция возвращает:
 - Словарь с данными из токена - если токен подлинный и его срок годности не истек
 - False - если токен не подлинный или истек его срок годности
'''
# Проверяем подлинность и срок годности access-токена
def check_access_token(access_token):
    access_key = os.environ.get('ACCESS_KEY')  # ACCESS_KEY — имя переменной окружения. Секретный ключ для access - токена
    access_algorithm = os.environ.get('ACCESS_ALGORITHM')  # ACCESS_ALGORITHM — имя переменной окружения. Алгоритм шифрования для access - токена    
    try:
        # Декодируем access-токен и проверяем его срок годности
        decoded_access_token = jwt.decode(
            access_token,
            access_key,
            access_algorithm
        )
        return decoded_access_token
    except ExpiredSignatureError: # Срок действия токена истёк
        return False
    except JWTError: # Ошибка валидации токена (токен не настоящий)
        return False


'''
Функция check_refresh_token():
1) Принимает refresh - токен
2) Получает из глобальных переменных секретный ключ и алгоритм шифрования refresh - токена
3) Расшифровывает refresh - токен
4) Функция возвращает:
 - Словарь с данными из токена - если токен подлинный и его срок годности не истек
 - False - если токен не подлинный или истек его срок годности
'''
# Проверяем подлинность и срок годности refresh-токена
def check_refresh_token(refresh_token):
    refresh_key = os.environ.get('REFRESH_KEY')  # REFRESH_KEY — имя переменной окружения. Секретный ключ для refresh - токена
    refresh_algorithm = os.environ.get('REFRESH_ALGORITHM')  # REFRESH_ALGORITHM — имя переменной окружения. Алгоритм шифрования для refresh - токена    
    try:
        # Декодируем refresh-токен и проверяем его срок годности
        decoded_refresh_token = jwt.decode(
            refresh_token,
            refresh_key,
            refresh_algorithm
        )
        '''
        Эта часть функции для расширенной системы пользователей:
        1) Получает случайный ключ для данного refresh - токена из БД
        2) Сравнивает случайный ключ refresh - токена из БД со случайным ключом refresh - токена из самого токена

        # Получаем случайный ключ refresh - токена из БД
        refresh_tokens_key_from_db = session.get(Refresh_key, decoded_refresh_token['refresh_tokens_key']) # Если случайный ключ refresh - токена найден в БД - получаем экземпляр модели Refresh_key, если не найден - None
        # Если случайный ключ refresh - токена найден в БД
        if refresh_tokens_key_from_db:
            # Сравниваем случайный ключ refresh - токена из БД со случайным ключом refresh - токена из самого токена
            if refresh_tokens_key_from_db.refresh_tokens_key == decoded_refresh_token['refresh_tokens_key']:
                return decoded_refresh_token # Клчючи равны, возвращаем словарь с информацией из токена
            else:
                return False # Клчючи не равны
        # Если случайный ключ refresh - токена не найден в БД
        else:
            return False
        '''
        return decoded_refresh_token # Возвращаем словарь с информацией из токена
    except ExpiredSignatureError: # Срок действия токена истёк
        return False
    except JWTError: # Ошибка валидации токена
        return False


'''
Функция admins_route():
1) Принимает access - токен в виде строки из oauth2_scheme
2) Определяет список ролей, допущенных к адресу (только для админов)
3) Расшифровывает access - токен
4) Функция возвращает:
 - Словарь с данными из access-токена - если токен подлинный, его срок годности не истек, роль из access - токена есть в списке ролей (roles)
 - Ошибку 401 - если токен не подлинный, или истек его срок годности, или роль из токена не соответствует допущенным
'''
# Функция, которая проверяет доступ пользователя к адресу (роуту)
# и допускает к роуту только администраторов (users_role = 3)
async def admins_route(token: str = Depends(oauth2_scheme)):
    roles = [3] # Роль для допуска к адресу
    data_from_access_token = check_access_token(token) # Проверяем access-токен на валидность. Из функции получаем данные из access-токена или False
    # Если access-токен не валидный
    if data_from_access_token is False:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Basic"}
        )
    # Если 'users_role' из токена есть среди допущенных к адресу ролей (roles)
    if data_from_access_token['users_role'] in roles:
        return data_from_access_token
    # Если 'users_role' из токена отсутствует среди допущенных к адресу ролей (roles)
    else:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No access rights",
            headers={"WWW-Authenticate": "Basic"}
        )


'''
Функция authorized_users_route():
1) Принимает access - токен в виде строки из oauth2_scheme
2) Определяет список ролей, допущенных к адресу (админов и авторизованных пользователей с подтвержденным администратором аккаунтом)
3) Расшифровывает access - токен
4) Функция возвращает:
 - Словарь с данными из access-токена - если токен подлинный, его срок годности не истек, роль из access - токена есть в списке ролей (roles)
 - Ошибку 401 - если токен не подлинный, или истек его срок годности, или роль из токена не соответствует допущенным
'''
# Функция, которая проверяет доступ пользователя к адресу (роуту)
# и допускает к роуту только админов и авторизованных пользователей 
# с подтвержденным администратором аккаунтом (users_role = 2 или 3)
async def authorized_users_route(token: str = Depends(oauth2_scheme)):
    roles = [2, 3] # Роли для допуска к адресу
    data_from_access_token = check_access_token(token) # Проверяем access-токен на валидность. Из функции получаем данные из access-токена или False
    # Если access-токен не валидный
    if data_from_access_token is False:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Basic"}
        )
    # Если 'users_role' из токена есть среди допущенных к адресу ролей (roles)
    if data_from_access_token['users_role'] in roles:
        return data_from_access_token
    # Если 'users_role' из токена отсутствует среди допущенных к адресу ролей (roles)
    else:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No access rights",
            headers={"WWW-Authenticate": "Basic"}
        )


'''
Функция get_users_data_by_id():
1) На вход получаем id пользователя
2) Делает запрос в таблицу users
3) Преобразуем данные в словарь
4) Функция возвращает полученные данные в виде словаря
'''
# Функция для получения всех данных из таблицы users - «Пользователи»
def get_users_data_by_id(users_id):
        # Выполняем запрос в БД. Получаем строку по users_id
    users_data = session.query(User).options(
        defer(User.users_hashed_password), # Отменяем загрузку поля с паролем (не нужно передавать данные о пароле на фронтенд)
        selectinload(User.workplace), # Загружаем название объекта нахождения ОС, связанного с данным пользователем
        selectinload(User.department), # Загружаем название отдела / службы, связанное с данным пользователем
        selectinload(User.subject), # Загружаем дисциплину, связанную с данным пользователем
        selectinload(User.company), # Загружаем название компаниии, связанной с данным пользователем
    ).where(User.users_id == users_id).first()

    return users_data


'''
Функция check_unique_working_email():
1) Принимает working_email пользователя
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - Строку о сообщении, что в БД уже есть такое значение working_email
   (если такое значение уже имеется в БД)
 - False - если такого значения нет в БД
'''
def check_unique_working_email(users_working_email):
    if session.query(exists().where(User.users_working_email == users_working_email)).scalar():
        return f'Рабочая почта "{users_working_email}" уже зарегистрирована. Возможно, у Вас уже имеется зарегистрированный аккаунт'
    else:
        return False


'''
Функция check_unique_personal_email():
1) Принимает personal_email пользователя
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - Строку о сообщении, что в БД уже есть такое значение personal_email
   (если такое значение уже имеется в БД)
 - False - если такого значения нет в БД
'''
def check_unique_personal_email(users_personal_email):
    if session.query(exists().where(User.users_personal_email == users_personal_email)).scalar():
        return f'Адрес электронной почты "{users_personal_email}" уже используется в другой учётной записи'
    else:
        return False


'''
Функция check_unique_employees_number():
1) Принимает employees_number пользователя
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - Строку о сообщении, что в БД уже есть такое значение employees_number
   (если такое значение уже имеется в БД)
 - False - если такого значения нет в БД
'''
def check_unique_employees_number(users_employees_number):
    if session.query(exists().where(User.users_employees_number == users_employees_number)).scalar():
        f'Номер сотрудника (для СЭ) "{users_employees_number}" уже используется в другой учётной записи. Возможно, у Вас уже имеется зарегистрированный аккаунт'
    else:
        return False


'''
Функция edit_users_data():
1) Принимает JSON - объект с данными пользователя для редактирования
2) Проверяем, есть ли пользователь с указанным id
2) Пробуем внести новые данные в запись в БД
3) Функция возвращает:
 - True - если запись в БД отредактирована
 - False - если запись в БД не отредактирована
'''
# Редактируем данные пользователя в БД
def edit_users_data(users_data, users_id):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем пользователя по users_id
            user = session.query(User).filter(User.users_id == users_id).first()

            if not user:
                return False  # Пользователь с указанным ID не найден

           # Обновляем поля пользователя данными из users_data
            user.users_surname = users_data.users_surname
            user.users_name = users_data.users_name
            user.users_patronymic = users_data.users_patronymic
            user.users_working_email = users_data.users_working_email
            user.users_personal_email = users_data.users_personal_email
            user.users_phone = users_data.users_phone
            user.users_second_phone = users_data.users_second_phone
            user.users_transmitter = users_data.users_transmitter
            user.users_position = users_data.users_position
            user.users_employees_number = users_data.users_employees_number
            user.users_workplace = users_data.users_workplace
            user.users_department = users_data.users_department
            user.users_subject = users_data.users_subject
            user.users_company = users_data.users_company

            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована