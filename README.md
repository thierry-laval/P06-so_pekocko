# ![OpenClassrooms](https://github.com/thierry-laval/archives/blob/master/images/Logo_OpenClassrooms.png?raw=true) OpenClassrooms-Développeur Web

_`Début de formation le 20/04/2020`_

## Auteur

👤 &nbsp; **Thierry LAVAL** [🇫🇷 Contactez moi 🇬🇧](<thierrylaval@gmx.com>)

* Github: [@Thierry Laval](https://github.com/thierry-laval)
* LinkedIn: [@Thierry Laval](https://www.linkedin.com/in/thierry-laval)
* Visitez ==> 🏠 [Site Web](https://thierrylaval.dev)

***

## 📎 Projet 6 - Construire une API sécurisée pour l'application d'avis gastronomiques So Pekocko (Mis à jour en 2026)

![left 100%](Instructions/logo.jpg)

Application de démonstration pour découvrir une API REST et une interface Angular autour de sauces piquantes. Le projet comprend une liste de sauces, des comptes de démonstration, l'ajout de sauces et les votes.

## Démarrage rapide

### Prérequis

- Node.js **26.15.0** (version choisie pour le projet) et npm. Angular prend aussi en charge Node **24.15+**.
- Installer Node.js depuis [nodejs.org](https://nodejs.org/); le fichier `.nvmrc` indique la version 26.15.0.
- MongoDB Community **8.0** installé et démarré sur cet ordinateur.

### 1. Installer le projet

À la racine du dépôt, exécuter :

```sh
npm run setup
```

Cette commande crée `backend/.env` depuis le modèle s'il n'existe pas, puis installe les dépendances verrouillées du backend et du frontend.

### 2. Démarrer MongoDB

MongoDB est la base de données locale du projet.

**macOS avec Homebrew :**

```sh
brew tap mongodb/brew
brew install mongodb-community@8.0
brew services start mongodb-community@8.0
```

Si MongoDB est déjà installé, seule la dernière commande est nécessaire.

Si une version récente de Homebrew bloque une formule comme « non fiable », vérifier d'abord que le dépôt `mongodb/brew` vient bien de `https://github.com/mongodb/homebrew-brew`, puis approuver avec `brew trust --formula mongodb/brew/mongodb-community@8.0` et suivre les indications de Homebrew pour ses dépendances officielles.

**Linux :** installer MongoDB Community en suivant le [guide officiel](https://www.mongodb.com/docs/manual/administration/install-community/), puis démarrer le service avec `sudo systemctl start mongod`.

**Windows :** installer MongoDB Community depuis le [guide officiel](https://www.mongodb.com/docs/manual/administration/install-community/); le service MongoDB peut ensuite être démarré depuis l'application Services.

### 3. Charger les données de démonstration

```sh
npm run seed
```

La commande ajoute ou remet en place un compte et deux sauces fictives dans la base locale :

| Champ | Valeur |
|---|---|
| Email | `demo@piquante.test` |
| Mot de passe | `Demo1234` |

Ce compte est uniquement destiné à la démonstration sur une machine locale.

### 4. Lancer le backend et le frontend

```sh
npm start
```

Cette commande ouvre les deux serveurs dans le même terminal. Appuyer sur `Ctrl+C` pour les arrêter.

| Partie | Adresse |
|---|---|
| Application | [http://localhost:4200](http://localhost:4200) |
| Page d'état de l'API | [http://localhost:3000](http://localhost:3000) |

Se connecter avec le compte de démonstration ci-dessus. La page d'état de l'API indique si MongoDB est connectée.

## Commandes utiles

Toutes les commandes se lancent depuis la racine du dépôt :

```sh
npm run setup     # Préparer .env et installer les dépendances
npm run seed      # Créer ou réinitialiser le compte et les sauces de démonstration
npm start         # Lancer l'API et l'interface
npm test          # Lancer les tests backend et frontend
npm run lint      # Vérifier le code frontend
npm run build     # Construire le frontend
```

Au premier lancement des tests frontend, installer le navigateur de test avec :

```sh
npm --prefix frontend exec -- playwright install chromium
```

## Configuration locale

Le fichier `backend/.env.example` est le modèle de configuration. `npm run setup` le copie vers `backend/.env` sans écraser un fichier existant. Par défaut, le backend utilise `mongodb://127.0.0.1:27017/so_pekocko`.

Pour choisir un autre MongoDB, modifier `DB_URI` dans `backend/.env`. Les valeurs d'exemple pour les secrets servent uniquement à cette démonstration locale. Ne pas réutiliser cette configuration pour un vrai service ou un déploiement public.

## Ce qui a été remis à jour

- **Dépendances** : versions modernisées et fichiers lock synchronisés; les installations reproductibles se font avec `npm ci`.
- **Frontend** : application migrée d'Angular 7 vers Angular 22; Sass remplace `node-sass`, et Playwright/ESLint remplacent Protractor/Karma/TSLint.
- **Backend** : Express 5 utilise ses parseurs JSON et formulaire intégrés. Le plugin de sanitisation incompatible avec Mongoose 9 a été remplacé par un hook de modèle compatible, sans supprimer l'échappement des champs texte.
- **Versions compatibles** : Angular 22.3.3 exige TypeScript `>=6.0 <6.1`; TypeScript 7 est donc plus récent, mais incompatible avec ce projet.
- **Affichage des sauces** : la liste utilise directement l'Observable HTTP et le `async` pipe Angular. Cela corrige l'écran qui restait bloqué sur le chargement après la réponse de l'API.
- **Démonstration** : MongoDB locale, compte et sauces fictifs, et une seule commande pour démarrer les deux serveurs rendent le projet immédiatement explorable.
- **API** : la page d'accueil du backend affiche l'état du serveur et de MongoDB. Les routes de sauces continuent de demander une authentification.
- **Tests** : les tests navigateur couvrent la connexion, la consultation, les votes, la création, la modification, la suppression et l'affichage des erreurs. Les tests backend vérifient l'authentification, les droits du propriétaire et la sanitisation.

Pour voir les versions installées ou les alertes actuelles des dépendances :

```sh
npm --prefix backend outdated
npm --prefix frontend outdated
npm --prefix backend audit
npm --prefix frontend audit
```

## Structure

```text
backend/     API Express et modèles MongoDB
frontend/    Application Angular
scripts/     Préparation locale et démarrage des deux serveurs
```

***

### 🚦 &nbsp; Les documents de présentation et livrables

→ [Le lien vers le dépôt Git public contenant le code de l’API.](https://github.com/thierry-laval/so_pekocko)

→ [Le lien vers le fichier pdf donné en tant que livrable.](https://drive.google.com/file/d/1XXAiwnn27O38xPH-HlFFoFYgR69VlH0f/view?usp=sharing)

***

### 📝 &nbsp; License

Copyright © 2020 [Thierry Laval](https://github.com/thierry-laval).

Ce projet est sous licence [MIT](/backend/LICENCE).

[Voir mon travail]: <InsertUrl>

[Template]: <InsertUrl>

[Git project]: https://github.com/thierry-laval/so_pekocko

***

Donnez une ⭐️ &nbsp; si ce projet vous a plu !

<p>&hearts; Love Markdown<p>
