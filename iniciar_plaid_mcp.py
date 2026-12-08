"""Inicia o servidor MCP da Plaid (Sandbox).

Le PLAID_CLIENT_ID e PLAID_SECRET das variaveis de ambiente do usuario no
Windows (registro), para que nenhuma chave fique escrita em arquivo.
Usa plaid-python < 48, porque a versao 48 quebra o mcp-server-plaid 0.1.1
(ModuleNotFoundError: No module named 'plaid.api').
"""
import os
import shutil
import subprocess
import sys
import winreg

NOMES = ("PLAID_CLIENT_ID", "PLAID_SECRET")

env = os.environ.copy()
with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as chave:
    for nome in NOMES:
        if not env.get(nome):
            try:
                env[nome] = winreg.QueryValueEx(chave, nome)[0]
            except FileNotFoundError:
                sys.exit(f"Variavel {nome} nao encontrada no Windows.")

uvx = shutil.which("uvx") or os.path.expandvars(
    r"%LOCALAPPDATA%\Microsoft\WinGet\Packages"
    r"\astral-sh.uv_Microsoft.Winget.Source_8wekyb3d8bbwe\uvx.exe"
)
sys.exit(subprocess.call([uvx, "--with", "plaid-python<48", "mcp-server-plaid"], env=env))
