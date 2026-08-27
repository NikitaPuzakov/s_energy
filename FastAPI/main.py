# Главный файл бэкенда с основным приложением и импортами всех роутов

from users.users_routes import router as users_router
from business_logic.business_logic_routes import router as business_logic_router
from admin.admin_routes import router as admin_router
from fastapi import FastAPI
from middleware import cors_middleware, SecurityHeadersMiddleware
from fastapi_sanitizer import SanitizerMiddleware # Библиотека для санитизации данных
#from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware

app = FastAPI()  # Создаем приложение app
app.include_router(users_router) # Добавляем все адреса системы пользователей
app.include_router(business_logic_router) # Добавляем все адреса системы бизнес-логики
app.include_router(admin_router) # Добавляем все адреса системы администрирования

# Применяем middleware
#app.add_middleware(SecurityHeadersMiddleware, csp=True) # Middleware – функция для добавления HTTP‑заголовков безопасности
cors_middleware(app) # Middleware – функция, определяющая список разрешенных адресов
app.add_middleware(SanitizerMiddleware, whitelist_fields=["password"]) # Middleware – функция для санитизации данных. Поле "password" не санитизируется
#app.add_middleware(HTTPSRedirectMiddleware) # Middleware – функция для перенаправления все входящих HTTP-запросов на HTTPS, а WS-запросов – на WSS