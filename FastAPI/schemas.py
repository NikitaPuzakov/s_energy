from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import date

# Схема для валидации данных при регистрации
class UserRegisterSchema(BaseModel):
    users_surname: str = Field(min_length = 1, max_length = 40) # Фамилия сотрудника
    users_name: str = Field(min_length = 1, max_length = 40) # Имя сотрудника
    users_patronymic: Optional[str] = Field(min_length = 1, max_length = 40) # Отчество сотрудника (может быть строкой или None)
    users_working_email: EmailStr = Field(min_length = 1, max_length = 40) # Рабочая электронная почта пользователя (испольуется, как логин)
    users_personal_email: Optional[EmailStr] = Field(min_length = 1, max_length = 40) # Личная электронная почта пользователя
    users_phone: int # Номер телефона для связи с пользователем
    users_second_phone: Optional[int] # Запасной номер телефона для связи с пользователем (может быть целым числом или None)
    users_transmitter: Optional[int] # Номер рации для связи с пользователем (может быть целым числом или None)
    users_position: str = Field(min_length = 1, max_length = 40) # Должность пользователя
    users_employees_number: Optional[str] = Field(min_length = 1, max_length = 10) # Номер сотрудника (для СЭ) (может быть строкой или None)
    users_workplace: str # Место работы пользователя (Объект)(является id объекта из таблицы l1)
    users_department: int # Отдел / Служба пользователя (является id отдела из таблицы l3)
    users_subject: int # Дисциплина пользователя (является id дисциплины из таблицы l4)
    users_company: int # Компания пользователя (является id компании из таблицы l2)
    users_password: str = Field(min_length = 1, max_length = 40) # Еще не хэшированный пароль пользователя (в том виде, в котором ввел его пользователь)
    users_role: int = 1 # Роль пользователя в системе. На странице регистрации этого поля нет, поэтому сразу после регистрации оно всегда равно 1


# Схема для валидации данных при редактировании данных пользователя
class ProfileEditorSchema(BaseModel):
    users_id: int # ID пользователя
    users_surname: str = Field(min_length = 1, max_length = 40) # Фамилия сотрудника
    users_name: str = Field(min_length = 1, max_length = 40) # Имя сотрудника
    users_patronymic: Optional[str] = Field(min_length = 1, max_length = 40) # Отчество сотрудника (может быть строкой или None)
    users_working_email: EmailStr = Field(min_length = 1, max_length = 40) # Рабочая электронная почта пользователя (испольуется, как логин)
    users_personal_email: Optional[EmailStr] = Field(min_length = 1, max_length = 40) # Личная электронная почта пользователя
    users_phone: int # Номер телефона для связи с пользователем
    users_second_phone: Optional[int] # Запасной номер телефона для связи с пользователем (может быть целым числом или None)
    users_transmitter: Optional[int] # Номер рации для связи с пользователем (может быть целым числом или None)
    users_position: str = Field(min_length = 1, max_length = 40) # Должность пользователя
    users_employees_number: Optional[str] = Field(min_length = 1, max_length = 10) # Номер сотрудника (для СЭ) (может быть строкой или None)
    users_workplace: str # Место работы пользователя (Объект)(является id объекта из таблицы l1)
    users_department: int # Отдел / Служба пользователя (является id отдела из таблицы l3)
    users_subject: int # Дисциплина пользователя (является id дисциплины из таблицы l4)
    users_company: int # Компания пользователя (является id компании из таблицы l2)


# Схема для валидации данных для добавления EMR
class AddEMRSchema(BaseModel):
    emr_num: int # Основные средства (ОС)
    emr_status: int # Статус ОС
    emr_descr_rus: str = Field(max_length = 40) # Описание оборудования на русском
    emr_descr_eng: str = Field(max_length = 40) # Описание оборудования на английском
    emr_obj_num: Optional[int] # Номер Объекта ОС
    emr_addit_num: Optional[int] # Дополнительный номер ОС
    emr_date_expl: Optional[date] # Дата ввода ОС в эксплуатацию
    emr_condition: str # Состояние ОС
    emr_serial_num: Optional[str] # Серийный номер
    emr_part_num: Optional[str] # Парт номер
    emr_factory_num: Optional[str] # Заводской (серийный номер)
    emr_model: Optional[str] # Модель
    emr_mm_num: int # ММ номер
    emr_x_coord: Optional[int] # Координата X
    emr_y_coord: Optional[int] # Координата Y
    emr_location_num: str = Field(min_length = 4, max_length = 4) # Номер объекта нахождения ОС
    emr_detailed_location: Optional[str] # Детальное расположение оборудования
    emr_num_last_invent: Optional[str] # Номер последней инвентаризации ОС
    emr_resp_user: int # Ответственный пользователь ОС
    emr_users_company: int # Компания ответственного пользователя ОС
    emr_latest_emr2_num: Optional[str] # Номер последней ОС-2
    emr_resp_mol: int # Ответственный МОЛ
    emr_type: int # Тип ОС


# Схема для комбинированного поиска EMR
class CombSearchEMRSchema(BaseModel):
    emr_status: Optional[int] # Статус ОС
    emr_location_num: Optional[str] = Field(min_length = 4, max_length = 4) # Номер объекта нахождения ОС
    emr_resp_user: Optional[int] # Ответственный пользователь ОС
    emr_users_company: Optional[int] # Компания ответственного пользователя ОС
    emr_resp_mol: Optional[int] # Ответственный МОЛ
    emr_type: Optional[int] # Тип ОС


# Схема для валидации данных для редактирования EMR
class EditEMRSchema(BaseModel):
    emr_num: int # Основные средства (ОС)
    emr_status: int # Статус ОС
    emr_descr_rus: str = Field(max_length = 40) # Описание оборудования на русском
    emr_descr_eng: str = Field(max_length = 40) # Описание оборудования на английском
    emr_obj_num: Optional[int] # Номер Объекта ОС
    emr_addit_num: Optional[int] # Дополнительный номер ОС
    emr_date_expl: Optional[date] # Дата ввода ОС в эксплуатацию
    emr_condition: str # Состояние ОС
    emr_serial_num: Optional[str] # Серийный номер
    emr_part_num: Optional[str] # Парт номер
    emr_factory_num: Optional[str] # Заводской (серийный номер)
    emr_model: Optional[str] # Модель
    emr_mm_num: int # ММ номер
    emr_x_coord: Optional[int] # Координата X
    emr_y_coord: Optional[int] # Координата Y
    emr_location_num: str = Field(min_length = 4, max_length = 4) # Номер объекта нахождения ОС
    emr_detailed_location: Optional[str] # Детальное расположение оборудования
    emr_num_last_invent: Optional[str] # Номер последней инвентаризации ОС
    emr_users_company: int # Компания ответственного пользователя ОС
    emr_latest_emr2_num: Optional[str] # Номер последней ОС-2
    emr_resp_mol: int # Ответственный МОЛ
    emr_type: int # Тип ОС


# Схема для валидации данных L1
class L1Schema(BaseModel):
    location_id: str = Field(max_length = 4) # Номер объекта (4 символа: буквы + цифры)
    location_name: str = Field(max_length = 40) # Название объекта


# Схема для валидации данных L2
class L2Schema(BaseModel):
    company_id: Optional[int] = None # ID компании
    company_name: str = Field(max_length = 40) # Название компании
    company_contract: Optional[str] = Field(default = None, max_length = 40) # Номер договора с компанией


# Схема для валидации данных L3
class L3Schema(BaseModel):
    department_id: Optional[int] = None # ID отдела / службы
    department_name: str = Field(max_length = 40) # Название отдела / службы


# Схема для валидации данных L4
class L4Schema(BaseModel):
    subject_id: Optional[int] = None # ID дисциплины
    subject_name: str = Field(max_length = 40) # Название дисциплины


# Схема для валидации данных S2
class S2Schema(BaseModel):
    status_emr_id: Optional[int] = None # ID статуса ОС
    status_emr_name: str = Field(max_length = 40) # Название статуса ОС


# Схема для валидации данных S3
class S3Schema(BaseModel):
    type_emr_id: Optional[int] = None # ID типа ОС
    type_emr_name: str = Field(max_length = 40) # Название типа ОС