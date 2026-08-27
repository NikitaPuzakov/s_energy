# В этом файле находятся все Middleware - функции

from fastapi import FastAPI, Response
from fastapi.requests import Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
import settings

###########################################
# Middleware функция, которая проверяет,  #
# чтобы запросы принимались только лишь   #
# из списка разрешенных адресов (origins) #
###########################################


def cors_middleware(app):
    # Применяет CORS‑middleware к приложению FastAPI
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ORIGINS, # Разрешенные адреса
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


###########################################
# Middleware функция, которая добавляет   #
# HTTP‑заголовки безопасности в ответ     #
# (response) пользователю от сервера      #
###########################################

# Все HTTP‑заголовки безопасности:
security_headers = {
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "require-corp",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=(), payment=()",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "X-Content-Type-Options": "nosniff"
}

# Класс, перехватывающий каждый запрос от пользователя, 
# благодаря middleware – функции, и добавляющий HTTP‑заголовки безопасности
# в ответ (response) пользователю от сервера
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    def __init__(self, app: FastAPI, csp: bool = True) -> None:
        super().__init__(app)
        self.csp = csp

    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request) # Передача запроса дальше по цепочке обработки (к роуту или следующему middleware) и получение ответа
        response.headers.update(security_headers) # Добавление всех заголовков из словаря security_headers к ответу
        return response