import logging
import sys

class StdOutFilter(logging.Filter):
    """只允许 INFO 及以上级别到 stdout"""
    def filter(self, record):
        return record.levelno >= logging.INFO

class StdErrFilter(logging.Filter):
    """只允许 WARNING 及以上级别到 stderr"""
    def filter(self, record):
        return record.levelno >= logging.WARNING

def setup_logging():
    # 配置应用日志
    app_logger = logging.getLogger("app")
    app_logger.setLevel(logging.INFO)
    app_logger.propagate = False

    if not app_logger.handlers:
        # stdout handler - 输出 INFO 级别日志
        stdout_handler = logging.StreamHandler(sys.stdout)
        stdout_handler.addFilter(StdOutFilter())
        stdout_formatter = logging.Formatter(
            '%(asctime)s [%(levelname)s] %(name)s: %(message)s'
        )
        stdout_handler.setFormatter(stdout_formatter)

        # stderr handler - 输出 WARNING 和 ERROR 级别日志
        stderr_handler = logging.StreamHandler(sys.stderr)
        stderr_handler.addFilter(StdErrFilter())
        stderr_formatter = logging.Formatter(
            '%(asctime)s [%(levelname)s] %(name)s: %(message)s'
        )
        stderr_handler.setFormatter(stderr_formatter)

        app_logger.addHandler(stdout_handler)
        app_logger.addHandler(stderr_handler)

    # 配置 uvicorn 日志，输出到 stdout
    uvicorn_logger = logging.getLogger("uvicorn")
    uvicorn_logger.setLevel(logging.INFO)
    if not uvicorn_logger.handlers:
        uvicorn_handler = logging.StreamHandler(sys.stdout)
        uvicorn_handler.setFormatter(logging.Formatter('%(levelname)s: %(message)s'))
        uvicorn_logger.addHandler(uvicorn_handler)
        uvicorn_logger.propagate = False

    # 配置 uvicorn.access 日志，输出到 stdout
    uvicorn_access_logger = logging.getLogger("uvicorn.access")
    uvicorn_access_logger.setLevel(logging.INFO)
    if not uvicorn_access_logger.handlers:
        access_handler = logging.StreamHandler(sys.stdout)
        access_handler.setFormatter(logging.Formatter('%(levelname)s: %(message)s'))
        uvicorn_access_logger.addHandler(access_handler)
        uvicorn_access_logger.propagate = False
