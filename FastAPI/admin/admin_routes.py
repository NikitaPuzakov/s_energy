# В этом файле находятся все пути для панели администратора
from .admin_functions import check_unique_emr_num, create_new_emr, data_from_db_for_export, create_new_l1, create_new_l2, create_new_l3, create_new_l4, create_new_s2, create_new_s3, del_l1, del_l2, del_l3, del_l4, del_s2, del_s3, edit_l1_in_db, edit_l2_in_db, edit_l3_in_db, edit_l4_in_db, edit_s2_in_db, edit_s3_in_db, check_unique_id_l1, check_unique_name_l1, check_unique_l2, check_unique_l3, check_unique_l4, check_unique_s2, check_unique_s3, search_emr_comb_in_db, search_emr_value, del_emr, search_users_in_db, edit_users_role_in_db, edit_users_password_in_db, delete_user_in_db
from fastapi import APIRouter, Response, Depends
from users.users_functions import admins_route, hash_password # Импортируем функции: 1) ограничивает допуск к адресу 2) хэширует пароль
from business_logic.business_logic_functions import get_data_from_l1, get_data_from_l2, get_data_from_l3, get_data_from_l4, get_data_from_s2, get_data_from_s3
import pandas as pd
import io
from typing import Dict
from schemas import AddEMRSchema, L1Schema, L2Schema, L3Schema, L4Schema, S2Schema, S3Schema, CombSearchEMRSchema


router = APIRouter(
    prefix="/admin",  # Префикс для всех маршрутов в этом роутере
    tags=["Админ-панель"]    # Тег для группировки в документации Swagger
)


# Адрес, по которому принимаем данные из формы создания нового основного средства (ОС)
@router.post('/add_emr/')
def add_emr(form_data: AddEMRSchema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем, есть ли в БД переданная с фронтенда emr_num
    # (чтобы не было ОС с одинаковым emr_num)
    # Если есть - check_emr_num равна списку с ошибками
    # Если нет - check_emr_num равна False
    check_emr_num = check_unique_emr_num(form_data.emr_num)
    # Если переданная с фронтенда emr_num в БД отсутствует
    if not check_emr_num:
        new_emr = create_new_emr(form_data) # Создаем запись о новом основном средстве (ОС) в БД. Получаем id созданного ОС в БД или False (если запись не сделана)
        # Если не получилось создать запись о новом основном средстве (ОС) в БД
        if not new_emr:
            # Возвращаем в формате JSON:
            # emr_num - это id созданного основного средства (ОС) (id или None)
            # errors - список с сообщением об ошибке (список или None)
            return {'emr_num': None,
                    'errors': ['Ошибка в базе данных при создании нового ОС. Попробуйте позже']}
        return {'emr_num': new_emr,
                'errors': None}
    # Если переданная с фронтенда emr_num уже есть в БД (т.е. такая ОС уже зарегистрирована)
    else:
        return {'emr_num': None, 
                'errors': check_emr_num}



# Адрес, по которому принимаем данные из формы создания нового основного средства (ОС)
@router.post('/export_db/')
def export_db(form_data: dict, access_token_data: Dict = Depends(admins_route)):
    # Получаем данные из БД
    data = data_from_db_for_export(form_data['Table'], form_data['FormatData'])
    # Создаём объект DataFrame
    df = pd.DataFrame(data)
    if form_data['FileType'] == 'xls':
        # Создаём буфер в памяти для Excel‑файла
        output = io.BytesIO()
        # Записываем DataFrame в буфер как Excel
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, sheet_name='Data', index=False)
        # Перемещаем указатель в начало буфера
        output.seek(0)
        # Получаем байтовые данные
        excel_data = output.getvalue()
        return Response(content=excel_data)
    elif form_data['FileType'] == 'csv':
        # Создаём буфер для текстовых данных
        output = io.StringIO()
        # Записываем DataFrame в буфер как CSV
        df.to_csv(output, index=False)
        # Получаем текстовые данные
        text_data = output.getvalue()
        # Преобразуем в bytes
        csv_data = text_data.encode('utf-8')
        return Response(content=csv_data)


 ###################################################################################
 ############### Блок для работы с таблицей L1 'Объекты нахождения ОС' #############
 ###################################################################################

# Адрес, по которому возвращаются данные из таблицы L1
@router.get('/get_data_from_l1/')
def data_from_l1():
    return get_data_from_l1() # Данные из таблицы L1


# Адрес, по которому принимаются данные из формы создания нового объекта нахождения ОС (L1)
@router.post('/add_l1/')
def add_l1(frontend_data: L1Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    errors = [] # Список для хранения ошибок
    if check_unique_id_l1(frontend_data.location_id):
        errors.append(f'ID "{frontend_data.location_id}" объекта нахождения ОС уже зарегистрирован. Выберите другой ID')
    if check_unique_name_l1(frontend_data.location_name):
        errors.append(f'Название объекта нахождения ОС "{frontend_data.location_name}" уже зарегистрировано. Выберите другое название')
    if errors:
        return {'errors': errors}
    create_new_l1(frontend_data) # Создаем новую запись в БД
    return get_data_from_l1() # Данные из таблицы L1


# Адрес, по которому удаляется объект нахождения ОС (L1)
@router.post('/delete_l1/')
def delete_l1(frontend_data: dict, access_token_data: Dict = Depends(admins_route)):
    del_l1(frontend_data['location_id']) # Удаляем запись из БД
    return get_data_from_l1() # Данные из таблицы L1


# Адрес, по которому редактируются данные объекта нахождения ОС (L1)
@router.post('/edit_l1/')
def edit_l1(frontend_data: L1Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    errors = [] # Список для хранения ошибок
    if check_unique_name_l1(frontend_data.location_name):
        errors.append(f'Название объекта нахождения ОС "{frontend_data.location_name}" уже зарегистрировано. Выберите другое название')
    if errors:
        return {'errors': errors}
    edit_l1_in_db(frontend_data) # Редактируем данные в БД
    return get_data_from_l1() # Данные из таблицы L1

 ###################################################################################
 ########### Конец блока для работы с таблицей L1 'Объекты нахождения ОС' ##########
 ###################################################################################


 ###################################################################################
 ################# Блок для работы с таблицей L2 'Названия компаний' ###############
 ###################################################################################

# Адрес, по которому возвращаются данные из таблицы L2
@router.get('/get_data_from_l2/')
def data_from_l2():
    return get_data_from_l2() # Данные из таблицы L2


# Адрес, по которому принимаются данные из формы создания новой компании (L2)
@router.post('/add_l2/')
def add_l2(frontend_data: L2Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    l2_errors = check_unique_l2(frontend_data)
    if l2_errors:
        return {'errors': l2_errors}
    create_new_l2(frontend_data) # Создаем новую запись в БД
    return get_data_from_l2() # Данные из таблицы L2


# Адрес, по которому удаляется компания (L2)
@router.post('/delete_l2/')
def delete_l2(frontend_data: dict, access_token_data: Dict = Depends(admins_route)):
    del_l2(frontend_data['company_id']) # Удаляем запись из БД
    return get_data_from_l2() # Данные из таблицы L2


# Адрес, по которому редактируются данные компании (L2)
@router.post('/edit_l2/')
def edit_l2(frontend_data: L2Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    l2_errors = check_unique_l2(frontend_data)
    if l2_errors:
        return {'errors': l2_errors}
    edit_l2_in_db(frontend_data) # Редактируем данные в БД
    return get_data_from_l2() # Данные из таблицы L2

 ###################################################################################
 ############# Конец блока для работы с таблицей L2 'Названия компаний' ############
 ###################################################################################


 ###################################################################################
 ############# Блок для работы с таблицей L3 'Названия отделов / служб' ############
 ###################################################################################

# Адрес, по которому возвращаются данные из таблицы L3
@router.get('/get_data_from_l3/')
def data_from_l3():
    return get_data_from_l3() # Данные из таблицы L3


# Адрес, по которому принимаются данные из формы создания нового названия отдела / служб (L3)
@router.post('/add_l3/')
def add_l3(frontend_data: L3Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_l3(frontend_data):
        return {'errors': [f'Название отдела / службы "{frontend_data.department_name}" уже зарегистрировано. Выберите другое название']}
    create_new_l3(frontend_data) # Создаем новую запись в БД
    return get_data_from_l3() # Данные из таблицы L3


# Адрес, по которому удаляется название отдела / службы (L3)
@router.post('/delete_l3/')
def delete_l3(frontend_data: dict, access_token_data: Dict = Depends(admins_route)):
    del_l3(frontend_data['department_id']) # Удаляем запись из БД
    return get_data_from_l3() # Данные из таблицы L3


# Адрес, по которому редактируются данные названия отдела / службы (L3)
@router.post('/edit_l3/')
def edit_l3(frontend_data: L3Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_l3(frontend_data):
        return {'errors': [f'Название отдела / службы "{frontend_data.department_name}" уже зарегистрировано. Выберите другое название']}
    edit_l3_in_db(frontend_data) # Редактируем данные в БД
    return get_data_from_l3() # Данные из таблицы L3

 ###################################################################################
 ######### Конец блока для работы с таблицей L3 'Названия отделов / служб' #########
 ###################################################################################


 ###################################################################################
 #################### Блок для работы с таблицей L4 'Дисциплины' ###################
 ###################################################################################

# Адрес, по которому возвращаются данные из таблицы L4
@router.get('/get_data_from_l4/')
def data_from_l4():
    return get_data_from_l4() # Данные из таблицы L4


# Адрес, по которому принимаются данные из формы создания новой дисциплины (L4)
@router.post('/add_l4/')
def add_l4(frontend_data: L4Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_l4(frontend_data):
        return {'errors': [f'Название дисциплины "{frontend_data.subject_name}" уже зарегистрировано. Выберите другое название']}
    create_new_l4(frontend_data) # Создаем новую запись в БД
    return get_data_from_l4() # Данные из таблицы L4


# Адрес, по которому удаляется дисциплина (L4)
@router.post('/delete_l4/')
def delete_l4(frontend_data: dict, access_token_data: Dict = Depends(admins_route)):
    del_l4(frontend_data['subject_id']) # Удаляем запись из БД
    return get_data_from_l4() # Данные из таблицы L4


# Адрес, по которому редактируются данные дисциплины (L4)
@router.post('/edit_l4/')
def edit_l4(frontend_data: L4Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_l4(frontend_data):
        return {'errors': [f'Название дисциплины "{frontend_data.subject_name}" уже зарегистрировано. Выберите другое название']}
    edit_l4_in_db(frontend_data) # Редактируем данные в БД
    return get_data_from_l4() # Данные из таблицы L4

 ###################################################################################
 ################ Конец блока для работы с таблицей L4 'Дисциплины' ################
 ###################################################################################


 ###################################################################################
 #################### Блок для работы с таблицей S2 'Статусы ОС' ###################
 ###################################################################################

# Адрес, по которому возвращаются данные из таблицы S2
@router.get('/get_data_from_s2/')
def data_from_s2():
    return get_data_from_s2() # Данные из таблицы S2


# Адрес, по которому принимаются данные из формы создания нового статуса ОС (S2)
@router.post('/add_s2/')
def add_s2(frontend_data: S2Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_s2(frontend_data):
        return {'errors': [f'Название статуса ОС "{frontend_data.status_emr_name}" уже зарегистрировано. Выберите другое название']}
    create_new_s2(frontend_data) # Создаем новую запись в БД
    return get_data_from_s2() # Данные из таблицы S2


# Адрес, по которому удаляется статус ОС (S2)
@router.post('/delete_s2/')
def delete_s2(frontend_data: dict, access_token_data: Dict = Depends(admins_route)):
    del_s2(frontend_data['status_emr_id']) # Удаляем запись из БД
    return get_data_from_s2() # Данные из таблицы S2


# Адрес, по которому редактируются данные названия статуса ОС (S2)
@router.post('/edit_s2/')
def edit_s2(frontend_data: S2Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_s2(frontend_data):
        return {'errors': [f'Название статуса ОС "{frontend_data.status_emr_name}" уже зарегистрировано. Выберите другое название']}
    edit_s2_in_db(frontend_data) # Редактируем данные в БД
    return get_data_from_s2() # Данные из таблицы S2

 ###################################################################################
 ################ Конец блока для работы с таблицей S2 'Статусы ОС' ################
 ###################################################################################


 ###################################################################################
 ##################### Блок для работы с таблицей S3 'Типы ОС' #####################
 ###################################################################################

# Адрес, по которому возвращаются данные из таблицы S3
@router.get('/get_data_from_s3/')
def data_from_s3():
    return get_data_from_s3() # Данные из таблицы S3


# Адрес, по которому принимаются данные из формы создания нового типа ОС (S3)
@router.post('/add_s3/')
def add_s3(frontend_data: S3Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_s3(frontend_data):
        return {'errors': [f'Название типа ОС "{frontend_data.type_emr_name}" уже зарегистрировано. Выберите другое название']}
    create_new_s3(frontend_data) # Создаем новую запись в БД
    return get_data_from_s3() # Данные из таблицы S3


# Адрес, по которому удаляется тип ОС (S3)
@router.post('/delete_s3/')
def delete_s3(frontend_data: dict, access_token_data: Dict = Depends(admins_route)):
    del_s3(frontend_data['type_emr_id']) # Удаляем запись из БД
    return get_data_from_s3() # Данные из таблицы S3


# Адрес, по которому редактируются данные названия типа ОС (S3)
@router.post('/edit_s3/')
def edit_s3(frontend_data: S3Schema, access_token_data: Dict = Depends(admins_route)):
    # Проверяем уникальность данных переданных с фронтенда (имеется ли данное значение в определенном поле БД)
    if check_unique_s3(frontend_data):
        return {'errors': [f'Название типа ОС "{frontend_data.type_emr_name}" уже зарегистрировано. Выберите другое название']}
    edit_s3_in_db(frontend_data) # Редактируем данные в БД
    return get_data_from_s3() # Данные из таблицы S3

 ###################################################################################
 ################## Конец блока для работы с таблицей S3 'Типы ОС' #################
 ###################################################################################


# Адрес, по которому принимаем данные из формы поиска основного средства (ОС) по комбинированным параметрам 
@router.post('/search_emr_comb/')
def search_emr_comb(form_data: CombSearchEMRSchema, access_token_data: Dict = Depends(admins_route)):
    return search_emr_comb_in_db(form_data)


# Адрес, по которому принимаем данные для поиска основного средства (ОС) по какому-то конкретному полю
# На данный момент поиск идет только по 'emr_num'. Но можно добавить и поиск по другим полям
@router.post('/search_emr_cat/')
def search_emr_comb(form_data: dict, access_token_data: Dict = Depends(admins_route)):
    return search_emr_value(form_data['category'], form_data['data'])


# Адрес, по которому удаляется основное средство (ОС)
@router.post('/delete_emr/')
def delete_emr(form_data: dict, access_token_data: Dict = Depends(admins_route)):
    return del_emr(form_data['emr_num'])


# Адрес, по которому происходит поиск пользователей
@router.post('/search_users/')
def search_users(form_data: dict, access_token_data: Dict = Depends(admins_route)):
    return search_users_in_db(form_data['category'], form_data['data'])


# Адрес, по которому изменяется роль пользователя
@router.post('/edit_users_role/')
def edit_users_role(form_data: dict, access_token_data: Dict = Depends(admins_route)):
    return edit_users_role_in_db(form_data)


# Адрес, по которому изменяется пароль пользователя
@router.post('/edit_users_password/')
def edit_users_password(form_data: dict, access_token_data: Dict = Depends(admins_route)):
    new_hashed_password = hash_password(form_data['users_password'])
    return edit_users_password_in_db(form_data['users_id'], new_hashed_password)


# Адрес, по которому удаляется аккаунт пользователя
@router.post('/delete_user/')
def delete_user(form_data: dict, access_token_data: Dict = Depends(admins_route)):
    return delete_user_in_db(form_data['users_id'])