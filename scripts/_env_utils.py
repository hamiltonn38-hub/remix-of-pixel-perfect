"""Utilitário seguro para leitura de variáveis de ambiente (.env / os.environ) nos scripts PITS."""

import os
from typing import Dict, Tuple

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ENV_PATH = os.path.join(ROOT_DIR, ".env")


def load_dotenv_file(env_path: str = ENV_PATH) -> Dict[str, str]:
    values: Dict[str, str] = {}
    if not os.path.exists(env_path):
        return values
    with open(env_path, "r", encoding="utf-8") as handle:
        for raw_line in handle:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            values[key.strip()] = val.strip().strip("'\"")
    return values


def get_mapbiomas_credentials() -> Tuple[str, str]:
    """Retorna (MAPBIOMAS_EMAIL, MAPBIOMAS_PASSWORD) exclusivamente de os.environ ou .env local."""
    dotenv_values = load_dotenv_file()
    email = (os.environ.get("MAPBIOMAS_EMAIL") or dotenv_values.get("MAPBIOMAS_EMAIL") or "").strip()
    password = (os.environ.get("MAPBIOMAS_PASSWORD") or dotenv_values.get("MAPBIOMAS_PASSWORD") or "").strip()
    if not email or not password:
        raise RuntimeError(
            "Credenciais MAPBIOMAS_EMAIL e MAPBIOMAS_PASSWORD ausentes. "
            "Configure-as no ambiente ou no arquivo .env local (consulte .env.example)."
        )
    return email, password
