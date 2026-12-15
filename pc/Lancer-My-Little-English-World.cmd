@echo off
rem Lance My Little English World sur le PC : petit serveur local (port 3333) puis ouvre le navigateur.
rem Il faut Node.js (deja installe pour Clara). Garde le meme port : les progres sont lies a cette adresse.
rem Pour arreter : ferme la fenetre "My Little English World - serveur".
cd /d "%~dp0"
start "My Little English World - serveur" /min cmd /c npx -y serve@14 site -l 3333 --no-clipboard
timeout /t 5 /nobreak >nul
start "" http://localhost:3333/
