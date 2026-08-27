# Файл с функциями для админ-панели

from sqlalchemy import exists
from database import engine, session
from models import User, L1, L2, L3, L4, S2, S3, A1, A2
from sqlalchemy.orm import selectinload


 ###################################################################################
 ############## Блок для работы с таблицей L1 'Объекты нахождения ОС' ##############
 ###################################################################################

'''
Функция edit_l1_in_db():
1) На вход получаем объект с данными (id записи и новое значение для поля)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления данных в таблице L1
def edit_l1_in_db(l1_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(L1).filter(L1.location_id == l1_data.location_id).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.location_name=l1_data.location_name # Название объекта нахождения ОС
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция del_l1():
1) На вход получаем id записи (id)
2) Делаеv запрос в БД - удаляем отдел с данным id
3) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
# Функция для удаления из таблицы L1
def del_l1(id):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(L1).filter(L1.location_id == id).delete()
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена


'''
Функция create_new_l1():
1) Принимает объект с данными новой записи
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем новую запись в таблице (L1) в БД
def create_new_l1(l1_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_l1 = L1(
                location_id=l1_data.location_id, # Название номер объекта нахождения ОС
                location_name=l1_data.location_name, # Название объекта нахождения ОС
            )
            # Добавляем в сессию
            session.add(new_l1)
            session.commit()  # Сохраняем в БД
            return True  # Запись в БД создана
    except Exception:
        return False # Запись в БД не создана


'''
Функция check_unique_id_l1():
1) Принимает id с фронтенда
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - True - если такое значение уже имеется в БД
 - False - если такого значения нет в БД
'''
def check_unique_id_l1(id):
    # Проверяем, есть ли location_id в передаваемых данных
    return session.query(session.query(L1).filter(L1.location_id == id).exists()).scalar()


'''
Функция check_unique_name_l1():
1) Принимает name с фронтенда
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - True - если такое значение уже имеется в БД
 - False - если такого значения нет в БД
'''
def check_unique_name_l1(name):
    # Проверяем, есть ли location_id в передаваемых данных
    return session.query(session.query(L1).filter(L1.location_name == name).exists()).scalar()

 ###################################################################################
 ########### Конец блока для работы с таблицей L1 'Объекты нахождения ОС' ##########
 ###################################################################################


 ###################################################################################
 ################ Блок для работы с таблицей L2 'Названия компаний' ################
 ###################################################################################

'''
Функция edit_l2_in_db():
1) На вход получаем объект с данными (id записи и новое значение для поля)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления данных в таблице L2
def edit_l2_in_db(l2_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(L2).filter(L2.company_id == l2_data.company_id).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.company_name=l2_data.company_name # Название компании
            row.company_contract=l2_data.company_contract # Номер договора с компанией
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция del_l2():
1) На вход получаем id записи (id)
2) Делаеv запрос в БД - удаляем отдел с данным id
3) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
# Функция для удаления из таблицы L2
def del_l2(id):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(L2).filter(L2.company_id == id).delete()
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена


'''
Функция create_new_l2():
1) Принимает объект с данными новой записи
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем новую запись в таблице (L2) в БД
def create_new_l2(l2_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_l2 = L2(
                company_name=l2_data.company_name, # Название компании
                company_contract=l2_data.company_contract, # Номер договора с компанией
            )
            # Добавляем в сессию
            session.add(new_l2)
            session.commit()  # Сохраняем в БД
            return True  # Запись в БД создана
    except Exception:
        return False # Запись в БД не создана


'''
Функция check_unique_l2():
1) Принимает массив значений с фронтенда
2) Проверяет, есть ли данные значения в БД
3) Функция возвращает:
 - Список ошибок - если такое(ие) значение(я) уже имеется в БД
 - False - если таких значений нет в БД
'''
def check_unique_l2(l2_data):
    errors = [] # Список для хранения ошибок
    # Флаги, показывающие, нужно ли проверять уникальность названия и контракта
    # Изначально считаем, что проверка нужна (True)
    name = True
    contract = True 
    # Проверяем, есть ли company_id в передаваемых данных
    # Наличие company_id означает, что проверка выполняется для редактирования данных
    # Отсутствие company_id означает, что проверка выполняется для создания новой записи
    if l2_data.company_id:
        row = session.query(L2).filter(L2.company_id == l2_data.company_id).first()
        # Если в найденной записи есть название компании
        if row.company_name:
            # Сравниваем название из базы с новым названием
            # Если совпадают — не нужно проверять уникальность (редактируем существующую запись)
            if row.company_name == l2_data.company_name:
                name = False
        # Если в найденной записи есть номер контракта
        if row.company_contract:
            # Сравниваем контракт из базы с новым контрактом
            # Если совпадают — не нужно проверять уникальность
            if row.company_contract == l2_data.company_contract:
                contract = False
    # Если флаг name остался True — проверяем уникальность названия компании
    if name:
        if session.query(exists().where(L2.company_name == l2_data.company_name)).scalar():
            errors.append(f'Название компании "{l2_data.company_name}" уже зарегистрировано. Выберите другое название')
    # Если флаг contract остался True — проверяем уникальность номера контракта
    if contract:
        if session.query(exists().where(L2.company_contract == l2_data.company_contract)).scalar():
            errors.append(f'Компания с контрактом "{l2_data.company_contract}" уже зарегистрирована. Выберите другой номер контракта')
    if len(errors) == 0: # Если список ошибок пуст — возвращаем False (все данные уникальны)
        return False
    else:
        return errors

 ###################################################################################
 ############# Конец блока для работы с таблицей L2 'Названия компаний' ############
 ###################################################################################


 ###################################################################################
 ############# Блок для работы с таблицей L3 'Названия отделов / служб' ############
 ###################################################################################

'''
Функция edit_l3_in_db():
1) На вход получаем объект с данными (id записи и новое значение для поля)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления данных в таблице L3
def edit_l3_in_db(l3_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(L3).filter(L3.department_id == l3_data.department_id).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.department_name=l3_data.department_name # Название отдела / службы
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция del_l3():
1) На вход получаем id записи (id)
2) Делаеv запрос в БД - удаляем отдел с данным id
3) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
# Функция для удаления из таблицы L3
def del_l3(id):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(L3).filter(L3.department_id == id).delete()
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена


'''
Функция create_new_l3():
1) Принимает объект с данными новой записи
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем новую запись в таблице (L3) в БД
def create_new_l3(l3_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_l3 = L3(
                department_name=l3_data.department_name, # Название дисциплины
            )
            # Добавляем в сессию
            session.add(new_l3)
            session.commit()  # Сохраняем в БД
            return True  # Запись в БД создана
    except Exception:
        return False # Запись в БД не создана


'''
Функция check_unique_l3():
1) Принимает значение с фронтенда
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - True - если такое значение уже имеется в БД
 - False - если такого значения нет в БД
'''
def check_unique_l3(l3_data):
    # Флаг, показывающий, нужно ли проверять уникальность названия
    # Изначально считаем, что проверка нужна (True)
    name = True
    # Проверяем, есть ли id в передаваемых данных
    # Наличие id означает, что проверка выполняется для редактирования данных
    # Отсутствие id означает, что проверка выполняется для создания новой записи
    if l3_data.department_id:
        row = session.query(L3).filter(L3.department_id == l3_data.department_id).first()
        # Сравниваем название из базы с новым названием
        # Если совпадают — не нужно проверять уникальность (редактируем существующую запись)
        if row.department_name == l3_data.department_name:
            name = False
    # Если флаг name остался True — проверяем уникальность названия компании
    if name:
        if session.query(exists().where(L3.department_name == l3_data.department_name)).scalar():
            return True
    else:
        return False
        
 ###################################################################################
 ######### Конец блока для работы с таблицей L3 'Названия отделов / служб' #########
 ###################################################################################


 ###################################################################################
 #################### Блок для работы с таблицей L4 'Дисциплины' ###################
 ###################################################################################

'''
Функция edit_l4_in_db():
1) На вход получаем объект с данными (id записи и новое значение для поля)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления данных в таблице L4
def edit_l4_in_db(l4_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(L4).filter(L4.subject_id == l4_data.subject_id).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.subject_name=l4_data.subject_name # Название дисциплины
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция del_l4():
1) На вход получаем id записи (id)
2) Делаеv запрос в БД - удаляем отдел с данным id
3) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
# Функция для удаления из таблицы L4
def del_l4(id):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(L4).filter(L4.subject_id == id).delete()
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена


'''
Функция create_new_l4():
1) Принимает объект с данными новой записи
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем новую запись в таблице (L4) в БД
def create_new_l4(l4_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_l4 = L4(
                subject_name=l4_data.subject_name, # Название дисциплины
            )
            # Добавляем в сессию
            session.add(new_l4)
            session.commit()  # Сохраняем в БД
            return True  # Запись в БД создана
    except Exception:
        return False # Запись в БД не создана


'''
Функция check_unique_l4():
1) Принимает значение с фронтенда
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - True - если такое значение уже имеется в БД
 - False - если такого значения нет в БД
'''
def check_unique_l4(l4_data):
    # Флаг, показывающий, нужно ли проверять уникальность названия
    # Изначально считаем, что проверка нужна (True)
    name = True
    # Проверяем, есть ли id в передаваемых данных
    # Наличие id означает, что проверка выполняется для редактирования данных
    # Отсутствие id означает, что проверка выполняется для создания новой записи
    if l4_data.subject_id:
        row = session.query(L4).filter(L4.subject_id == l4_data.subject_id).first()
        # Сравниваем название из базы с новым названием
        # Если совпадают — не нужно проверять уникальность (редактируем существующую запись)
        if row.subject_name == l4_data.subject_name:
            name = False
    # Если флаг name остался True — проверяем уникальность названия компании
    if name:
        if session.query(exists().where(L4.subject_name == l4_data.subject_name)).scalar():
            return True
    else:
        return False
    
 ###################################################################################
 ################ Конец блока для работы с таблицей L4 'Дисциплины' ################
 ###################################################################################


 ###################################################################################
 #################### Блок для работы с таблицей S2 'Статусы ОС' ###################
 ###################################################################################

'''
Функция edit_s2_in_db():
1) На вход получаем объект с данными (id записи и новое значение для поля)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления данных в таблице S2
def edit_s2_in_db(s2_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(S2).filter(S2.status_emr_id == s2_data.status_emr_id).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.status_emr_name=s2_data.status_emr_name # Название статуса ОС
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция del_s2():
1) На вход получаем id записи (id)
2) Делаеv запрос в БД - удаляем отдел с данным id
3) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
# Функция для удаления из таблицы S2
def del_s2(id):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(S2).filter(S2.status_emr_id == id).delete()
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена


'''
Функция create_new_s2():
1) Принимает объект с данными новой записи
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем новую запись в таблице (S2) в БД
def create_new_s2(s2_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_s2 = S2(
                status_emr_name=s2_data.status_emr_name, # Название статуса ОС
            )
            # Добавляем в сессию
            session.add(new_s2)
            session.commit()  # Сохраняем в БД
            return True  # Запись в БД создана
    except Exception:
        return False # Запись в БД не создана


'''
Функция check_unique_s2():
1) Принимает значение с фронтенда
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - True - если такое значение уже имеется в БД
 - False - если такого значения нет в БД
'''
def check_unique_s2(s2_data):
    # Флаг, показывающий, нужно ли проверять уникальность названия
    # Изначально считаем, что проверка нужна (True)
    name = True
    # Проверяем, есть ли id в передаваемых данных
    # Наличие id означает, что проверка выполняется для редактирования данных
    # Отсутствие id означает, что проверка выполняется для создания новой записи
    if s2_data.status_emr_id:
        row = session.query(S2).filter(S2.status_emr_id == s2_data.status_emr_id).first()
        # Сравниваем название из базы с новым названием
        # Если совпадают — не нужно проверять уникальность (редактируем существующую запись)
        if row.status_emr_name == s2_data.status_emr_name:
            name = False
    # Если флаг name остался True — проверяем уникальность названия компании
    if name:
        if session.query(exists().where(S2.status_emr_name == s2_data.status_emr_name)).scalar():
            return True
    else:
        return False
 ###################################################################################
 ################ Конец блока для работы с таблицей S2 'Статусы ОС' ################
 ###################################################################################


 ###################################################################################
 ###################### Блок для работы с таблицей S3 'Типы ОС' ####################
 ###################################################################################

'''
Функция edit_s3_in_db():
1) На вход получаем объект с данными (id записи и новое значение для поля)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления данных в таблице S3
def edit_s3_in_db(s3_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(S3).filter(S3.type_emr_id == s3_data.type_emr_id).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.type_emr_name=s3_data.type_emr_name # Название типа ОС
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция del_s3():
1) На вход получаем id записи (id)
2) Делаеv запрос в БД - удаляем отдел с данным id
3) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
# Функция для удаления из таблицы S3
def del_s3(id):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(S3).filter(S3.type_emr_id == id).delete()
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена


'''
Функция create_new_s3():
1) Принимает объект с данными новой записи
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем новую запись в таблице (S3) в БД
def create_new_s3(s3_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_s3 = S3(
                type_emr_name=s3_data.type_emr_name, # Название типа ОС
            )
            # Добавляем в сессию
            session.add(new_s3)
            session.commit()  # Сохраняем в БД
            return True  # Запись в БД создана
    except Exception:
        return False # Запись в БД не создана


'''
Функция check_unique_s3():
1) Принимает значение с фронтенда
2) Проверяет, есть ли данное значение в БД
3) Функция возвращает:
 - True - если такое значение уже имеется в БД
 - False - если такого значения нет в БД
'''
def check_unique_s3(s3_data):
    # Флаг, показывающий, нужно ли проверять уникальность названия
    # Изначально считаем, что проверка нужна (True)
    name = True
    # Проверяем, есть ли id в передаваемых данных
    # Наличие id означает, что проверка выполняется для редактирования данных
    # Отсутствие id означает, что проверка выполняется для создания новой записи
    if s3_data.type_emr_id:
        row = session.query(S3).filter(S3.type_emr_id == s3_data.type_emr_id).first()
        # Сравниваем название из базы с новым названием
        # Если совпадают — не нужно проверять уникальность (редактируем существующую запись)
        if row.type_emr_name == s3_data.type_emr_name:
            name = False
    # Если флаг name остался True — проверяем уникальность названия компании
    if name:
        if session.query(exists().where(S3.type_emr_name == s3_data.type_emr_name)).scalar():
            return True
    else:
        return False
    
 ###################################################################################
 ################# Конец блока для работы с таблицей S3 'Типы ОС' ##################
 ###################################################################################





'''
Функция create_new_emr():
1) Принимает JSON - объект с данными нового основного средства (ОС)
2) Пробует создать новую запись в БД
3) Функция возвращает:
 - True - если запись в БД создана
 - False - если запись в БД не создана
'''
# Создаем новое основное средство (ОС) в БД
def create_new_emr(emr_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_emr = A1(
                emr_num=emr_data.emr_num, # Основные средства (ОС). Также является первичным ключом
                emr_status=emr_data.emr_status, # Статус ОС (является id статуса из таблицы s2)
                emr_descr_rus=emr_data.emr_descr_rus, # Описание оборудования на русском
                emr_descr_eng=emr_data.emr_descr_eng, # Описание оборудования на английском
                emr_obj_num=emr_data.emr_obj_num, # Номер Объекта ОС
                emr_addit_num=emr_data.emr_addit_num, # Дополнительный номер ОС
                emr_date_expl=emr_data.emr_date_expl, # Дата ввода ОС в эксплуатацию
                emr_condition=emr_data.emr_condition, # Состояние ОС
                emr_serial_num=emr_data.emr_serial_num, # Серийный номер
                emr_part_num=emr_data.emr_part_num, # Парт номер
                emr_factory_num=emr_data.emr_factory_num, # Заводской (серийный номер)
                emr_model=emr_data.emr_model, # Модель
                emr_mm_num=emr_data.emr_mm_num, # ММ номер
                emr_x_coord=emr_data.emr_x_coord, # Координата X
                emr_y_coord=emr_data.emr_y_coord, # Координата Y
                emr_location_num=emr_data.emr_location_num, # Номер объекта нахождения ОС (является id объекта из таблицы l1)
                emr_detailed_location=emr_data.emr_detailed_location, # Детальное расположение оборудования
                emr_num_last_invent=emr_data.emr_num_last_invent, # Номер последней инвентаризации ОС
                emr_resp_user=emr_data.emr_resp_user, # Ответственный пользователь ОС (является id пользователя из таблицы users)
                emr_users_company=emr_data.emr_users_company, # Компания ответственного пользователя ОС (является id компании из таблицы l2)
                emr_latest_emr2_num=emr_data.emr_latest_emr2_num, # Номер последней ОС-2
                emr_resp_mol=emr_data.emr_resp_mol, # Ответственный МОЛ (является id пользователя из таблицы users)
                emr_type=emr_data.emr_type, # Тип ОС (является id типа ОС из таблицы s3)
            )
            # Добавляем в сессию
            session.add(new_emr)
            session.commit()  # Сохраняем в БД
            return new_emr.emr_num  # Запись в БД создана. Возвращаем id нового основного средства (ОС) из БД. Это делается для того, чтобы убедиться, что запись сделана + так мы узнаем emr_num нового ОС
    except Exception:
        return False # Запись в БД не создана


'''
Функция check_unique_emr_num():
1) Принимает emr_num нового оснновного средства
2) Проверяет есть ли данное значение в БД
3) Если есть - возвращает список с записью об этом
4) Если нет - возвращает False
'''
def check_unique_emr_num(emr_num):
    if session.query(exists().where(A1.emr_num == emr_num)).scalar(): # Делаем запрос в БД
        return [f'Основное средство "{emr_num}" уже зарегистрировано'] # Если emr_num уже есть в БД
    else: # Если emr_num нет в БД
        return False


'''
Функция data_from_db_for_export():
1) Принимает имя таблицы (Table) и формат данных (FormatData)
2) Внутри функции есть еще одна функция (original_data), которая возвращает данные из таблицы в истинном формате
3) Если FormatData = 'original' - возвращает данные из таблицы в истинном формате
4) Если FormatData = 'convenient' - возвращает данные из таблицы с переименованными названиями столбцов и данными из связанных таблиц
'''
def data_from_db_for_export(Table, FormatData):
    # Создаем внутреннюю функцию:
    def original_data(db_data):
        data = [row.__dict__ for row in db_data]
        # Удаляем служебную информацию SQLAlchemy:
        for row in data:
            row.pop('_sa_instance_state', None)
        return data
    
    if Table == 'users':
        from_db = session.query(User).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'ID пользователя': row.users_id,
                'Фамилия': row.users_surname,
                'Имя': row.users_name,
                'Отчество': row.users_patronymic,
                'Рабочий email': row.users_working_email,
                'Личный email': row.users_personal_email,
                'Телефон': row.users_phone,
                'Запасной телефон': row.users_second_phone,
                'Рация': row.users_transmitter,
                'Должность': row.users_position,
                'Номер сотрудника (для СЭ)': row.users_employees_number,
                'Место работы': row.workplace.location_name, 
                'Отдел / Служба пользователя': row.department.department_name,
                'Дисциплина пользователя': row.subject.subject_name,
                'Компания пользователя': row.company.company_name,
                'Хэшированный пароль': row.users_hashed_password,
                'Роль пользователя в системе': row.users_role,
                }
            for row in from_db
            ]
            return data
    elif Table == 'a1':
        from_db = session.query(A1).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'Основное средство': row.emr_num,
                'Статус': row.status.status_emr_name,
                'Описание на рус.': row.emr_descr_rus,
                'Описание на англ.': row.emr_descr_eng,
                'Номер Объекта ОС': row.emr_obj_num,
                'Дополнительный номер ОС': row.emr_addit_num,
                'Дата ввода ОС в эксплуатацию': row.emr_date_expl,
                'Состояние ОС': row.emr_condition,
                'Серийный номер': row.emr_serial_num,
                'Парт номер': row.emr_part_num,
                'Заводской (серийный номер)': row.emr_factory_num,
                'Модель': row.emr_model,
                'ММ номер': row.emr_mm_num,
                'Координата X': row.emr_x_coord,
                'Координата Y': row.emr_y_coord,
                'Объект нахождения ОС': row.location_num.location_name,
                'Детальное расположение оборудования': row.emr_detailed_location,
                'Номер последней инвентаризации ОС': row.emr_num_last_invent,
                'Ответственный пользователь ОС': f"{row.resp_user.users_surname} {row.resp_user.users_name} {row.resp_user.users_patronymic}",
                'Компания ответственного пользователя ОС': row.users_company.company_name,
                'Номер последней ОС-2': row.emr_latest_emr2_num,
                'Ответственный МОЛ': f"{row.resp_mol.users_surname} {row.resp_mol.users_name} {row.resp_mol.users_patronymic}",
                'Тип ОС': row.type.type_emr_name,
                }
            for row in from_db
            ]
            return data
    elif Table == 'a2':
        from_db = session.query(A2).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'ID коммента': row.comments_id,
                'Основное средство (ОС) к которому относится коммент': row.comments_emr,
                'Дата комментария': row.comments_date,
                'Автор комментария': f"{row.author.users_surname} {row.author.users_name} {row.author.users_patronymic}",
                'Текст комментария': row.comments_text,
                }
            for row in from_db
            ]
            return data
    elif Table == 'l1':
        from_db = session.query(L1).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'Номер объекта': row.location_id,
                'Название объекта': row.location_name,
                }
            for row in from_db
            ]
            return data
    elif Table == 'l2':
        from_db = session.query(L2).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'ID компании': row.company_id,
                'Название компании': row.company_name,
                'Номер договора с компанией': row.company_contract,
                }
            for row in from_db
            ]
            return data
    elif Table == 'l3':
        from_db = session.query(L3).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'ID отдела / службы': row.department_id,
                'Название отдела / службы': row.department_name,
                }
            for row in from_db
            ]
            return data
    elif Table == 'l4':
        from_db = session.query(L4).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'ID дисциплины': row.subject_id,
                'Название дисциплины': row.subject_name,
                }
            for row in from_db
            ]
            return data
    elif Table == 's2':
        from_db = session.query(S2).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'ID статуса ОС': row.status_emr_id,
                'Название статуса ОС': row.status_emr_name,
                }
            for row in from_db
            ]
            return data
    elif Table == 's3':
        from_db = session.query(S3).all()
        if FormatData == 'original':
            return original_data(from_db)
        elif FormatData == 'convenient':
            data = [
                {
                'ID типа ОС': row.type_emr_id,
                'Название типа ОС': row.type_emr_name,
                }
            for row in from_db
            ]
            return data


'''
Функция search_emr_comb_in_db():
1) Принимает данные (data) в которых есть значения ряда полей (emr_status, emr_location_num, emr_resp_user, emr_users_company, emr_resp_mol, emr_type)
2) Создается список условий для запроса. В зависимости от наличия значения поля, в этот список добавляются условия
3) Делается запрос в БД, который учитывает все условия
4) Возвращает список объектов, подошедших под все условия (или пустой список)
'''
def search_emr_comb_in_db(data):
    conditions = [] # Список условий для запроса
    if data.emr_status:
        conditions.append(A1.emr_status == data.emr_status)
    if data.emr_location_num:
        conditions.append(A1.emr_location_num == data.emr_location_num)
    if data.emr_resp_user:
        conditions.append(A1.emr_resp_user == data.emr_resp_user)
    if data.emr_users_company:
        conditions.append(A1.emr_users_company == data.emr_users_company)
    if data.emr_resp_mol:
        conditions.append(A1.emr_resp_mol == data.emr_resp_mol)
    if data.emr_type:
        conditions.append(A1.emr_type == data.emr_type)

    emr_list = session.query(A1).filter(*conditions).all()
    return emr_list


'''
Функция search_emr_value():
1) Принимает имя поля (field) и значение для этого поля (value)
2) Готовит условие запроса (condition) в зависимости от имени поля
3) Делается запрос в БД, который учитывает все условия
4) Возвращает список объектов, подошедших под все условия (или пустой список)
'''
def search_emr_value(field, value):
    if field == 'emr_num':
        condition = A1.emr_num == value
    emr_list = session.query(A1).filter(condition).all()
    return emr_list


'''
Функция del_emr():
1) На вход получаем id ОС (emr_num)
3) Удаляем ОС
4) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
def del_emr(emr_num):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(A1).filter(A1.emr_num == emr_num).delete()
            # Добавляем в сессию
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена


'''
Функция search_users_in_db():
1) Принимает имя поля (field) и значение для этого поля (value)
2) Готовит условие запроса (condition) в зависимости от имени поля
3) Делается запрос в БД, который учитывает все условия
4) Возвращает список объектов, подошедших под все условия (или пустой список)
'''
def search_users_in_db(field, value):
    if field == 'users_role':
        condition = User.users_role == value
    if field == 'users_id':
        condition = User.users_id == value
    users_list = session.query(User).filter(condition).options(selectinload(User.company), selectinload(User.workplace)).all()
    return users_list


'''
Функция edit_users_role_in_db():
1) На вход получаем данные пользователя (Id и новую роль)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления роли в таблице User
def edit_users_role_in_db(data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(User).filter(User.users_id == data['users_id']).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.users_role=data['users_role'] # Роль пользователя
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция edit_users_password_in_db():
1) На вход получаем данные пользователя (Id и новый пароль)
2) Находим строку по id
3) Вносим изменения и делаем запрос в БД
4) Функция возвращает:
 - True - если исправления в БД внесены
 - False - если исправления в БД не внесены
'''
# Функция для исправления роли в таблице User
def edit_users_password_in_db(id, hashed_password):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем запись по id
            row = session.query(User).filter(User.users_id == id).first()
            if not row:
                return False  # Запись с указанным ID не найдена
            # Обновляем поля записи
            row.users_hashed_password=hashed_password # Пароль пользователя
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция delete_user_in_db():
1) На вход получаем id пользователя (id)
3) Удаляем аккаунт пользователя
4) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
def delete_user_in_db(id):
    try: # Пытаемся сделать запрос в БД
        with engine.connect() as connection:
            session.query(User).filter(User.users_id == id).delete()
            # Добавляем в сессию
            session.commit()  # Выполняем в БД
            return True  # Запись в БД удалена
    except Exception:
        return False # Запись в БД не удалена