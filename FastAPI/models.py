from sqlalchemy import Column, Integer, String, Date, ForeignKey
from sqlalchemy.orm import declarative_base, relationship


# Базовый класс для моделей
Base = declarative_base()


###########################################################
###  В базе данных 'database.db' имеются таблицы:       ###
###  users - «Пользователи»                             ###
###  a1 - «Основные средства»                           ###
###  a2 - «Комментарии по основным средствам»           ###
###  l1 - «Объекты нахождения ОС»                       ###
###  l2 - «Названия компаний»                           ###
###  l3 - «Названия отделов / служб»                    ###
###  l4 - «Дисциплины»                                  ###
###  s2 - «Статусы ОС»                                  ###
###  s3 - «Типы ОС»                                     ###
###########################################################


#############################################################################
#######                Таблица users - «Пользователи»                 #######
#############################################################################

class User(Base):
    __tablename__ = 'users'
    users_id = Column(Integer, primary_key=True, autoincrement=True, unique=True) # ID пользователя: уникальный код, автоматически выдаваемый каждому пользователю при регистрации
    users_surname = Column(String(40), nullable=False) # Фамилия сотрудника
    users_name = Column(String(40), nullable=False) # Имя сотрудника
    users_patronymic = Column(String(40)) # Отчество сотрудника
    users_working_email = Column(String(40), unique=True, nullable=False) # Рабочая электронная почта пользователя (испольуется, как логин)
    users_personal_email = Column(String(40), unique=True) # Личная электронная почта пользователя
    users_phone = Column(Integer, nullable=False) # Номер телефона для связи с пользователем
    users_second_phone = Column(Integer) # Запасной номер телефона для связи с пользователем
    users_transmitter = Column(Integer) # Номер рации для связи с пользователем
    users_position = Column(String(40), nullable=False) # Должность пользователя
    users_employees_number = Column(String(10)) # Номер сотрудника (для СЭ) *здесь нельзя указать "nullable=False", потому что у многих сотрудников нет этого номера, а значит у них у всех будет одинаковое значение этого поля - "None"*
    users_workplace = Column(String(4), ForeignKey('l1.location_id'), nullable=False) # Место работы пользователя (Объект)(является id объекта из таблицы l1)
    users_department = Column(Integer, ForeignKey('l3.department_id'), nullable=False) # Отдел / Служба пользователя (является id отдела из таблицы l3)
    users_subject = Column(Integer, ForeignKey('l4.subject_id'), nullable=False) # Дисциплина пользователя (является id дисциплины из таблицы l4)
    users_company = Column(Integer, ForeignKey('l2.company_id'), nullable=False) # Компания пользователя (является id компании из таблицы l2)
    users_hashed_password = Column(String(40), nullable=False) # Хэшированный пароль пользователя
    users_role = Column(Integer, nullable=False) # Роль пользователя в системе
    
    workplace = relationship("L1") # Взаимосвязь с таблицей L1
    department = relationship("L3")
    subject = relationship("L4")
    company = relationship("L2")
    emr = relationship("A1", back_populates='resp_user', foreign_keys='A1.emr_resp_user') # Обратная связь с 'resp_user'
    emr_as_mol = relationship("A1", back_populates='resp_mol', foreign_keys='A1.emr_resp_mol')


#############################################################################
#######                Таблица a1 - «Основные средства»               #######
#############################################################################

class A1(Base):
    __tablename__ = 'a1'
    emr_num = Column(Integer, nullable=False, unique=True, primary_key=True) # Основные средства (ОС). Также является первичным ключом
    emr_status = Column(Integer, ForeignKey('s2.status_emr_id'), nullable=False) # Статус ОС (является id статуса из таблицы s2)
    emr_descr_rus = Column(String(40), nullable=False) # Описание оборудования на русском
    emr_descr_eng = Column(String(40), nullable=False) # Описание оборудования на английском
    emr_obj_num = Column(Integer) # Номер Объекта ОС
    emr_addit_num = Column(Integer) # Дополнительный номер ОС
    emr_date_expl = Column(Date) # Дата ввода ОС в эксплуатацию
    emr_condition = Column(String, nullable=False) # Состояние ОС
    emr_serial_num = Column(String(40)) # Серийный номер
    emr_part_num = Column(String(40)) # Парт номер
    emr_factory_num = Column(String(40)) # Заводской (серийный номер)
    emr_model = Column(String(40)) # Модель
    emr_mm_num = Column(Integer, nullable=False) # ММ номер
    emr_x_coord = Column(Integer) # Координата X
    emr_y_coord = Column(Integer) # Координата Y
    emr_location_num = Column(String(4), ForeignKey('l1.location_id'), nullable=False) # Номер объекта нахождения ОС (является id объекта из таблицы l1)
    emr_detailed_location = Column(String(120)) # Детальное расположение оборудования
    emr_num_last_invent = Column(String(40)) # Номер последней инвентаризации ОС
    emr_resp_user = Column(Integer, ForeignKey('users.users_id'), nullable=False) # Ответственный пользователь ОС (является id пользователя из таблицы users)
    emr_users_company = Column(Integer, ForeignKey('l2.company_id'), nullable=False) # Компания ответственного пользователя ОС (является id компании из таблицы l2)
    emr_latest_emr2_num = Column(String(40)) # Номер последней ОС-2
    emr_resp_mol = Column(Integer, ForeignKey('users.users_id'), nullable=False) # Ответственный МОЛ (является id пользователя из таблицы users)
    emr_type = Column(Integer, ForeignKey('s3.type_emr_id'), nullable=False) # Тип ОС (является id типа ОС из таблицы s3)

    status = relationship("S2")
    location_num = relationship("L1")
    resp_user = relationship("User", foreign_keys=[emr_resp_user], back_populates='emr') # Обратная связь с 'emr' из User
    users_company = relationship("L2")
    resp_mol = relationship("User", foreign_keys=[emr_resp_mol], back_populates='emr_as_mol')
    type = relationship("S3")
    comments = relationship("A2", back_populates='emr') # Обратная связь с 'emr' из A2


#################################################################################
#######          Таблица a2 - «Комментарии по основным средствам»         #######
#################################################################################

class A2(Base):
    __tablename__ = 'a2'
    comments_id = Column(Integer, primary_key=True, autoincrement=True) # Первичный ключ записи
    comments_emr = Column(Integer, ForeignKey('a1.emr_num'), nullable=False) # Основное средство (ОС) к которому относится коммент (является id ОС из таблицы a1)
    comments_date = Column(Date, nullable=False) # Дата внесения комментария
    comments_author = Column(Integer, ForeignKey('users.users_id'), nullable=False) # Автор комментария (является id пользователя из таблицы users)
    comments_text = Column(String, nullable=False) # Текст комментария

    emr = relationship("A1", back_populates='comments')
    author = relationship("User", foreign_keys=[comments_author])


#############################################################################
#######              Таблица l1 - «Объекты нахождения ОС»             #######
#############################################################################

class L1(Base):
    __tablename__ = 'l1'
    location_id = Column(String(4), primary_key=True, unique=True, nullable=False) # Номер объекта (4 символа: буквы + цифры)
    location_name = Column(String(40), unique=True, nullable=False) # Название объекта


#############################################################################
#######               Таблица l2 - «Названия компаний»                #######
#############################################################################

class L2(Base):
    __tablename__ = 'l2'
    company_id = Column(Integer, primary_key=True, autoincrement=True, unique=True, nullable=False) # Номер компании (цифры)
    company_name = Column(String(40), unique=True, nullable=False) # Название компании
    company_contract = Column(String(40), unique=True) # Номер договора с компанией


#############################################################################
#######           Таблица l3 - «Названия отделов / служб»             #######
#############################################################################

class L3(Base):
    __tablename__ = 'l3'
    department_id = Column(Integer, primary_key=True, autoincrement=True, unique=True, nullable=False) # Номер отдела / службы (цифры)
    department_name = Column(String(40), unique=True, nullable=False) # Название отдела / службы


#############################################################################
#######                  Таблица l4 - «Дисциплины»                    #######
#############################################################################

class L4(Base):
    __tablename__ = 'l4'
    subject_id = Column(Integer, primary_key=True, autoincrement=True, unique=True, nullable=False) # Номер дисциплины (цифры)
    subject_name = Column(String(40), unique=True, nullable=False) # Название дисциплины


#############################################################################
#######                   Таблица s2 - «Статусы ОС»                   #######
#############################################################################

class S2(Base):
    __tablename__ = 's2'
    status_emr_id = Column(Integer, primary_key=True, autoincrement=True, unique=True, nullable=False) # Первичный ключ статуса ОС
    status_emr_name = Column(String(40), unique=True, nullable=False) # Название статуса ОС


#############################################################################
#######                     Таблица s3 - «Типы ОС»                    #######
#############################################################################

class S3(Base):
    __tablename__ = 's3'
    type_emr_id = Column(Integer, primary_key=True, autoincrement=True, unique=True, nullable=False) # Первичный ключ типа ОС
    type_emr_name = Column(String(40), unique=True, nullable=False) # Название типа ОС


'''
Эта таблица для расширенной версии системы пользователей - когда в refresh - токене зашит ключ,
который также хранится в базе данных. При каждой смене refresh - токена, выдается новый ключ, 
который также записывается в БД
#############################################################################
#######       Таблица refresh_keys - «Ключи для refresh - токена»      #######
#############################################################################

class Refresh_key(Base):
    __tablename__ = 'refresh_keys'
    refresh_tokens_users_id = Column(Integer, nullable=False) # ID пользователя, которому принадлежит данный refresh-токен
    refresh_tokens_key = Column(String(64), unique=True, nullable=False, primary_key=True) # Случайный ключ refresh-токена
    refresh_token_expire = Column(Integer, nullable=False) # Время (в Unix-формате) окончания срока годности refresh-токена

'''