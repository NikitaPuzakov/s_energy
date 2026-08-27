# Файл с функциями для основной логики

from models import User, L1, L2, L3, L4, S2, S3, A1, A2
from database import engine, session
from sqlalchemy.orm import selectinload, load_only
from datetime import date
from sqlalchemy import func


'''
Функция get_emr_data_by_id():
1) На вход получаем id основного средства (emr_num)
2) Делает запрос в таблицу a1
3) Функция возвращает полученные данные
'''
# Функция для получения всех данных из таблицы a1 - «Основные средства»
def get_emr_data_by_id(emr_num):
    # Выполняем запрос в БД
    emr_data = session.query(A1).options(
        selectinload(A1.status), # Загружаем статус ОС, связанный с данным основным средством
        selectinload(A1.location_num), # Загружаем объект нахождения ОС, связанный с данным основным средством
        selectinload(A1.type), # Загружаем тип ОС, связанный с данным основным средством
        # Загружаем три поля (фамилия, имя, отчество) ответственного МОЛа, связанного с данным основным средством
        selectinload(A1.resp_mol).load_only(User.users_surname, User.users_name, User.users_patronymic),
    ).where(A1.emr_num == emr_num).first()
    return emr_data


'''
Функция get_data_from_l1():
1) Делает запрос в таблицу l1
2) Функция возвращает полученные данные в виде словаря
'''
# Функция для получения всех данных из таблицы l1 - «Объекты нахождения ОС»
def get_data_from_l1():
    # Выполняем запрос в БД
    results = session.query(L1).all()
    return results


'''
Функция get_data_from_l2():
1) Делает запрос в таблицу l2
2) Функция возвращает полученные данные в виде словаря
'''
# Функция для получения всех данных из таблицы l2 - «Названия компаний»
def get_data_from_l2():
    # Выполняем запрос в БД
    results = session.query(L2).all()
    return results


'''
Функция get_data_from_l3():
1) Делает запрос в таблицу l3
2) Функция возвращает полученные данные в виде словаря
'''
# Функция для получения всех данных из таблицы l3 - «Названия отделов / служб»
def get_data_from_l3():
    # Выполняем запрос в БД
    results = session.query(L3).all()
    return results


'''
Функция get_data_from_l4():
1) Делает запрос в таблицу l4
2) Функция возвращает полученные данные в виде словаря
'''
# Функция для получения всех данных из таблицы l4 - «Дисциплины»
def get_data_from_l4():
    # Выполняем запрос в БД
    results = session.query(L4).all()
    return results


'''
Функция get_data_from_s2():
1) Делает запрос в таблицу s2
2) Функция возвращает полученные данные в виде словаря
'''
# Функция для получения всех данных из таблицы s2 - «Статусы ОС»
def get_data_from_s2():
    # Выполняем запрос в БД
    results = session.query(S2).all()
    return results


'''
Функция get_data_from_s3():
1) Делает запрос в таблицу s3
2) Функция возвращает полученные данные в виде словаря
'''
# Функция для получения всех данных из таблицы s3 - «Типы ОС»
def get_data_from_s3():
    # Выполняем запрос в БД
    results = session.query(S3).all()
    return results


'''
Функция get_comments_by_emr_id():
1) На вход получаем id основного средства
2) Делает запрос в таблицу a2
3) Функция возвращает полученные данные
'''
# Функция для получения всех данных из таблицы a2 - «Комментарии по основным средствам»
def get_comments_by_emr_id(comments_emr):
    # Выполняем запрос в БД. Получаем комменты по comments_emr
    comments_data = session.query(A2).options(
        # Загружаем три поля (фамилия, имя, отчество) автора, связанного с данным комментом
        selectinload(A2.author).load_only(User.users_surname, User.users_name, User.users_patronymic)
        ).where(A2.comments_emr == comments_emr).all()  
    return comments_data


'''
Функция get_emr_by_users_id():
1) На вход получаем id пользователя
2) Делает запрос в таблицу a1 - фильтрует только те основные средства, которые закрепленны за данным пользователем
3) Считаем количество движимых ОС, недвижимых ОС и общее число ОС
4) Функция возвращает список ОС пользователя, а также счетчики движимых ОС, недвижимых ОС и общее число ОС
'''
# Функция для получения списка ОС пользователя из таблицы a1 - «Основные средства»
def get_emr_by_users_id(users_id):
    # Выполняем запрос в БД
    emr_list = session.query(A1).options(
          load_only(A1.emr_num, # Берем только нужные нам поля
                    A1.emr_condition, 
                    A1.emr_descr_rus, 
                    A1.emr_descr_eng,
                    A1.emr_factory_num,
                    A1.emr_mm_num,
                    A1.emr_detailed_location,
                    A1.emr_latest_emr2_num,
                    A1.emr_type,
                    )).where(A1.emr_resp_user == users_id).all()
    
    emr_movable = 0 # Счетчик движимых ОС
    emr_immovable = 0 # Счетчик недвижимых ОС

    # Подсчитываем движимые и недвижимые ОС
    for i in emr_list:
        if i.emr_type == 1:
            emr_movable += 1
        else:
            emr_immovable += 1
    return emr_list, len(emr_list), emr_movable, emr_immovable


'''
Функция add_comment():
1) На вход получаем текст коммента (new_comment_text), id пользователя (users_id), номер emr к которому относится коммент (emr_num)
2) Определяет сегодняшнюю дату (today)
3) Делает запись в БД
4) Функция возвращает True - если запись сделана и False - если запись не сделана
'''
# Функция для добавления комментария в таблицу a2 - «Комментарии»
def add_comment(new_comment_text, users_id, emr_num):
    today = date.today()
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            new_comment = A2(
                comments_emr=emr_num, # Основное средство (ОС) к которому относится коммент
                comments_date=today, # Дата внесения комментария
                comments_author=users_id, # Автор комментария
                comments_text=new_comment_text, # Текст комментария
            )
            # Добавляем в сессию
            session.add(new_comment)
            session.commit()  # Сохраняем в БД
            return True  # Запись в БД создана
    except Exception:
        return False # Запись в БД не создана


'''
Функция del_comment():
1) На вход получаем id коммента (comment_id), id пользователя (users_id), роль пользователя (users_role)
2) Делаеv запрос в БД - получаем id пользователя
3) Если пользователь = автору (или пользователь - админ) - удаляем коммент
4) Функция возвращает True - если запись удалена и False - если запись не удалена
'''
# Функция для удаления комментария из таблицы a2 - «Комментарии»
def del_comment(comments_id, users_id, users_role):
    # Выполняем запрос в БД. Получаем id автора коммента
    comments_data = session.query(A2.comments_author).where(A2.comments_id == comments_id).first()
    if comments_data.comments_author == users_id or users_role == 3:
        try: # Пытаемся сделать запрос в БД
            with engine.connect() as connection:
                session.query(A2).filter(A2.comments_id == comments_id).delete()
                # Добавляем в сессию
                session.commit()  # Выполняем в БД
                return True  # Запись в БД удалена
        except Exception:
            return False # Запись в БД не удалена


'''
Функция list_users_name():
1) Делаеv запрос в БД - получаем id, имя, фамилию и отчество пользователя
3) Объединяем Фамилию + Имя + Отчество в одну строку
4) Функция возвращает словарь id: "Фаилия Имя Отчество"
'''
# Функция для удаления комментария из таблицы a2 - «Комментарии»
def list_users_name():
    results = session.query(
    User.users_id,
    func.concat( # Объединяем Фамилию + Имя + Отчество в одну строку
        User.users_surname, ' ',
        User.users_name, ' ',
        User.users_patronymic
    ).label('full_name')
    ).all()
    return dict(results)




'''
Функция edit_emr_in_db():
1) Делаеv запрос в БД - получаем id, имя, фамилию и отчество пользователя
3) Объединяем Фамилию + Имя + Отчество в одну строку
4) Функция возвращает словарь id: "Фаилия Имя Отчество"
'''
# Функция для исправления данных ОС в таблице a1 - «Основные средства»
def edit_emr_in_db(emr_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем ОС по emr_num
            emr = session.query(A1).filter(A1.emr_num == emr_data.emr_num).first()
            if not emr:
                return False  # ОС с указанным ID не найдено
            # Обновляем поля пользователя данными из users_data
            emr.emr_status=emr_data.emr_status # Статус ОС (является id статуса из таблицы s2)
            emr.emr_descr_rus=emr_data.emr_descr_rus # Описание оборудования на русском
            emr.emr_descr_eng=emr_data.emr_descr_eng # Описание оборудования на английском
            emr.emr_obj_num=emr_data.emr_obj_num # Номер Объекта ОС
            emr.emr_addit_num=emr_data.emr_addit_num # Дополнительный номер ОС
            emr.emr_date_expl=emr_data.emr_date_expl # Дата ввода ОС в эксплуатацию
            emr.emr_condition=emr_data.emr_condition # Состояние ОС
            emr.emr_serial_num=emr_data.emr_serial_num # Серийный номер
            emr.emr_part_num=emr_data.emr_part_num # Парт номер
            emr.emr_factory_num=emr_data.emr_factory_num # Заводской (серийный номер)
            emr.emr_model=emr_data.emr_model # Модель
            emr.emr_mm_num=emr_data.emr_mm_num # ММ номер
            emr.emr_x_coord=emr_data.emr_x_coord # Координата X
            emr.emr_y_coord=emr_data.emr_y_coord # Координата Y
            emr.emr_location_num=emr_data.emr_location_num # Номер объекта нахождения ОС (является id объекта из таблицы l1)
            emr.emr_detailed_location=emr_data.emr_detailed_location # Детальное расположение оборудования
            emr.emr_num_last_invent=emr_data.emr_num_last_invent # Номер последней инвентаризации ОС
            emr.emr_users_company=emr_data.emr_users_company # Компания ответственного пользователя ОС (является id компании из таблицы l2)
            emr.emr_latest_emr2_num=emr_data.emr_latest_emr2_num # Номер последней ОС-2
            emr.emr_resp_mol=emr_data.emr_resp_mol # Ответственный МОЛ (является id пользователя из таблицы users)
            emr.emr_type=emr_data.emr_type # Тип ОС (является id типа ОС из таблицы s3)
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована


'''
Функция edit_emr_user():
1) Делаеv запрос в БД - получаем id, имя, фамилию и отчество пользователя
3) Объединяем Фамилию + Имя + Отчество в одну строку
4) Функция возвращает словарь id: "Фаилия Имя Отчество"
'''
# Функция для исправления данных ОС в таблице a1 - «Основные средства»
def edit_emr_user(emr_data):
    try: # Пытаемся сделать запись в БД
        with engine.connect() as connection:
            # Ищем ОС по emr_num
            emr = session.query(A1).filter(A1.emr_num == emr_data['emr_num']).first()
            if not emr:
                return False  # ОС с указанным ID не найдено
            # Обновляем поля пользователя данными из users_data
            emr.emr_resp_user=emr_data['emr_resp_user'] # Ответственный пользователь ОС
            # Сохраняем изменения в БД
            session.commit()
            return True  # Запись в БД отредактирована
    except Exception:
        return False # Запись в БД не отредактирована