# В этом файле находится все для работы БД

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Подключаемся к базе данных database
engine = create_engine('sqlite:///../database.db')

# Фабрика сессий
Session = sessionmaker(bind=engine)

# Экземпляр сессии
session = Session()
