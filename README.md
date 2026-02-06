# 🏎️ Scan & Race (Nom de code)

**Scan & Race** est un jeu de course multijoueur "phygital" où les joueurs personnalisent physiquement leurs véhicules sur papier, puis les numérisent pour participer à une compétition en temps réel dans un environnement 3D.

## 🌟 Vision du Produit

Transformer un simple dessin colorié à la main en un modèle 3D texturé et performant. Le jeu combine l'activité créative du dessin avec l'excitation de la course multijoueur.

## ✨ Fonctionnalités Clés

-   **Atelier de Dessin :** Imprimez un patron (UV map) et coloriez-le.
-   **Système de Scan intelligent :**
    -   Utilisation de QR codes pour identifier le modèle de voiture.
    -   Capture et application dynamique de la texture dessinée.
-   **Stats Dynamiques (Algorithme de Couleur) :**
    -   🔴 **Rouge dominant :** Augmente la **Vitesse maximale**.
    -   🟢 **Vert dominant :** Améliore la **Maniabilité**.
    -   🔵 **Bleu dominant :** Augmente l'**Accélération**.
-   **Course Multijoueur 3D :**
    -   Compétition en temps réel via WebSockets (Socket.io).
    -   Moteur de rendu 3D avec Three.js.
    -   Gestion simple de la physique (ralentissement hors-piste).
    -   Leaderboard et affichage des pseudos.

## 🛠️ Stack Technique

-   **Frontend :** Three.js (3D), HTML5 Canvas, CSS3.
-   **Backend :** Node.js, Express.js.
-   **Temps réel :** Socket.io.
-   **Traitement d'image :** API Canvas et bibliothèque `jsQR`.

## 🚀 Installation et Lancement

1.  **Prérequis :** Assurez-vous d'avoir [Node.js](https://nodejs.org/) installé.
2.  **Installation des dépendances :**
    ```bash
    npm install express socket.io
    ```
3.  **Lancement du serveur :**
    ```bash
    node server.js
    ```
4.  **Accès au jeu :** Ouvrez votre navigateur sur `http://localhost:3000`.

## 🎮 Comment jouer ?

1.  **Préparez votre voiture :**
    -   Cliquez sur "Télécharger le patron à colorier" sur la page d'accueil ou accédez directement à `/template.html`.
    -   Imprimez le patron et coloriez-le en suivant les instructions pour les stats.
2.  **Numérisez :**
    -   Activez votre webcam.
    -   Alignez les 4 QR codes du patron dans le cadre du scanner.
    -   Cliquez sur **Capturer** une fois le modèle détecté.
3.  **Rejoignez la course :**
    -   Entrez votre pseudo dans le lobby.
    -   Admirez l'aperçu 3D de votre création.
    -   Cliquez sur **Rejoindre la course**.
4.  **Contrôles :**
    -   `Z` / `W` : Accélérer
    -   `S` : Reculer / Freiner
    -   `Q` / `A` : Tourner à gauche
    -   `D` : Tourner à droite

## 📁 Structure du Projet

-   `server.js` : Serveur principal et gestion des WebSockets.
-   `public/` : Fichiers statiques du frontend.
    -   `index.html` : Interface utilisateur principale.
    -   `template.html` : Patron à imprimer.
    -   `js/scanner.js` : Logique de scan et d'analyse de couleurs.
    -   `js/game.js` : Moteur de jeu 3D et synchronisation réseau.
    -   `models/carModels.js` : Définitions des stats de base des véhicules.

## 🗺️ Roadmap Future

-   [ ] Migration vers une base de données (MongoDB/PostgreSQL) pour sauvegarder les skins.
-   [ ] Amélioration de la correction de perspective (Homographie).
-   [ ] Nouveaux circuits et bonus sur la piste.
-   [ ] Système de modération des skins.
