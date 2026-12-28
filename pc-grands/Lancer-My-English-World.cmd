@echo off
rem Lance My English World (9-15 ans) sur le PC : petit serveur local (port 3334) puis ouvre le navigateur.
rem Il faut Node.js. Garde le meme port : les progres sont lies a cette adresse.
rem Le port 3334 est different de celui de My Little English World (3333) : les deux applis peuvent tourner ensemble.
rem Pour arreter : ferme la fenetre "My English World - serveur".
cd /d "%~dp0"
start "My English World - serveur" /min cmd /c npx -y serve@14 site -l 3334 --no-clipboard
timeout /t 5 /nobreak >nul
start "" http://localhost:3334/
