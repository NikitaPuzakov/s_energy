# В этом файле находятся все пути бизнес-логики
from .business_logic_functions import get_data_from_l1, get_data_from_l2, get_data_from_s2, get_data_from_s3, get_emr_data_by_id, get_comments_by_emr_id, get_emr_by_users_id, add_comment, del_comment, list_users_name, edit_emr_in_db, edit_emr_user
from fastapi import APIRouter, Depends
from users.users_functions import authorized_users_route, get_users_data_by_id # Импортируем функцию, которая ограничивает допуск к адресу
from typing import Dict
from schemas import EditEMRSchema

router = APIRouter(
    prefix="/business_logic",  # Префикс для всех маршрутов в этом роутере
    tags=["Бизнес-логика"]    # Тег для группировки в документации Swagger
)


# Адрес, по которому возвращаются данные для отображения выпадающих списков для создания / редактирования ОС
@router.get('/emr_selects/')
def data_for_users_select(access_token_data: Dict = Depends(authorized_users_route)):
    return {'emr_status': get_data_from_s2(), # Данные из таблицы s2 'Статусы ОС'
            'emr_location_num': get_data_from_l1(), # Данные из таблицы l1 'Объекты нахождения ОС'
            'emr_users_company': get_data_from_l2(), # Данные из таблицы l2 'Названия компаний'
            'emr_type': get_data_from_s3(), # Данные из таблицы s3 'Типы ОС'
            }


# Путь, по которому возвращаем список, состоящий из 'ФИО пользователя' - 'id пользователя' 
@router.get('/get_users_name/')
def get_users_name(access_token_data: Dict = Depends(authorized_users_route)):
    return list_users_name()


# Адрес, по которому возвращаются данные об ОС (непосредственно данные ОС, данные об ответственном пользователе и комментарии)
@router.post('/get_emr_data/')
def get_emr_data(frontend_data: dict, access_token_data: Dict = Depends(authorized_users_route)):
    emr_data = get_emr_data_by_id(frontend_data['emr_num']) # Получаем из БД данные об основном средстве
    if emr_data is None: # Если данные из БД об основном средстве не получены
        return False # Запрещаем доступ к основному средству
    # Проверяем право доступа пользователя
    if access_token_data['users_role'] != 3: # Если пользователь не админ
        if emr_data.emr_resp_user != access_token_data['users_id']: # Если пользователь не является ответственным за данное основное средство (ОС)
            return False # Запрещаем доступ к основному средству
    users_data = get_users_data_by_id(emr_data.emr_resp_user) # Получаем из БД данные об ответственном пользователе
    comments_data = get_comments_by_emr_id(frontend_data['emr_num']) # Получаем из БД комментари для данного основного средства
    return {'emr_data': emr_data,
            'users_data': users_data,
            'comments_data': comments_data}


# Адрес, по которому возвращаются данные для загурзки списка ОС пользователя, а также счетчики движимых ОС, недвижимых ОС и общее число ОС
@router.get('/get_users_emr_list/')
def get_users_emr_list(access_token_data: Dict = Depends(authorized_users_route)):
    emr_list, emr_total, emr_movable, emr_immovable = get_emr_by_users_id(access_token_data['users_id']) # Получаем список ОС пользователя, а также счетчики движимых ОС, недвижимых ОС и общее число ОС
    return {'emr_list': emr_list, 'emr_total': emr_total, 'emr_movable': emr_movable, 'emr_immovable': emr_immovable} # Возвращаем все в виде JSON


# Адрес, по которому добавляются новые комментарии
@router.post('/add_new_comment/')
def add_new_comment(frontend_data: dict, access_token_data: Dict = Depends(authorized_users_route)):
    add_comment(frontend_data['new_comment_text'], access_token_data['users_id'], frontend_data['emr_num']) # Записываем данные комментария в БД
    comments_data = get_comments_by_emr_id(frontend_data['emr_num']) # Получаем из БД комментари для данного основного средства
    return {'comments_data': comments_data}


# Адрес, по которому удаляются комментарии
@router.post('/delete_comment/')
def delete_comment(frontend_data: dict, access_token_data: Dict = Depends(authorized_users_route)):
    del_comment(frontend_data['comment_id'],access_token_data['users_id'], access_token_data['users_role'], ) # Удаляем комментарий из БД
    comments_data = get_comments_by_emr_id(frontend_data['emr_num']) # Получаем из БД комментари для данного основного средства
    return {'comments_data': comments_data}



# Адрес, по которому возвращаются данные об ОС для его редактирования (непосредственно данные ОС, список пользователей (id: ФИО))
@router.post('/get_emr_data_for_edit/')
def get_emr_data_for_edit(frontend_data: dict, access_token_data: Dict = Depends(authorized_users_route)):
    emr_data = get_emr_data_by_id(frontend_data['emr_num']) # Получаем из БД данные об основном средстве
    if emr_data is None: # Если данные из БД об основном средстве не получены
        return False # Запрещаем доступ к основному средству
    # Проверяем право доступа пользователя
    if access_token_data['users_role'] != 3: # Если пользователь не админ
        if emr_data.emr_resp_user != access_token_data['users_id']: # Если пользователь не является ответственным за данное основное средство (ОС)
            return False # Запрещаем доступ к основному средству
    return {'emr_data': emr_data, 'list_users_name': list_users_name()}


# Адрес, по которому принимаются данные для редактирования ОС
@router.post('/edit_emr/')
def edit_emr(frontend_data: EditEMRSchema, access_token_data: Dict = Depends(authorized_users_route)):
    emr_data = get_emr_data_by_id(frontend_data.emr_num) # Получаем из БД данные об основном средстве
    if emr_data is None: # Если данные из БД об основном средстве не получены
        return False # Запрещаем доступ к основному средству
    # Проверяем право доступа пользователя
    if access_token_data['users_role'] != 3: # Если пользователь не админ
        if emr_data.emr_resp_user != access_token_data['users_id']: # Если пользователь не является ответственным за данное основное средство (ОС)
            return False # Запрещаем доступ к основному средству
    result_of_editing_emr = edit_emr_in_db(frontend_data) # Редактируем запись об ОС в БД. Получаем True (если запись изменена) или False (если запись не изменена)
    return result_of_editing_emr


# Адрес, по которому принимаются данные для передачи ОС другому пользователю
@router.post('/transfer_emr/')
def transfer_emr(frontend_data: dict, access_token_data: Dict = Depends(authorized_users_route)):
    emr_data = get_emr_data_by_id(frontend_data['emr_num']) # Получаем из БД данные об основном средстве
    if emr_data is None: # Если данные из БД об основном средстве не получены
        return False # Запрещаем доступ к основному средству
    # Проверяем право доступа пользователя
    if access_token_data['users_role'] != 3: # Если пользователь не админ
        if emr_data.emr_resp_user != access_token_data['users_id']: # Если пользователь не является ответственным за данное основное средство (ОС)
            return False # Запрещаем доступ к основному средству
    result_of_editing_emr = edit_emr_user(frontend_data) # Редактируем запись о пользователе ОС в БД. Получаем True (если запись изменена) или False (если запись не изменена)
    return result_of_editing_emr