# SocialGraph — Red Social con Neo4j

Proyecto 2 · Bases de Datos · 7mo Semestre

**Integrantes**
- Diego Patzán — 23525
- Erick Guerra — 23208
- Ihan Marroquin — 23108

---

## Descripción

SocialGraph es una red social modelada como grafo en Neo4j AuraDB. La aplicación permite crear, consultar, actualizar y eliminar nodos y relaciones directamente desde una interfaz web, además de ejecutar consultas Cypher predefinidas y algoritmos de análisis de grafos.
[![Ver video](https://img.youtube.com/vi/4gMY9j_q3IA/0.jpg)](https://youtu.be/4gMY9j_q3IA)

---

## Stack

| Capa | Tecnología |
|---|---|
| Base de datos | Neo4j AuraDB (cloud) |
| Backend | Node.js + Express |
| Frontend | React 18 + Vite + TailwindCSS |
| Generación de datos | Python + Faker |
| Carga inicial | Script Python + neo4j driver |

---

## Modelo de datos

### Labels (nodos)

**Base:**
- `User` — usuario de la red (username, email, bio, followersCount, isVerified, birthDate, interests, location)
- `Post` — publicación (content, mediaUrl, mediaType, likesCount, commentsCount, createdAt, device)
- `Comment` — comentario en un post (text, likesCount, createdAt, isEdited, depth)
- `Hashtag` — etiqueta temática (name, postsCount, followersCount, isTrending, category)
- `Group` — comunidad/grupo (name, description, membersCount, isPrivate, createdAt, topic)

**Extendidos (multi-label):**
- `Moderator`, `Admin`, `Influencer`, `Brand`, `VIPUser` — se combinan con `User`

### Relaciones (12 tipos)

| Relación | Descripción |
|---|---|
| `FOLLOWS` | Un usuario sigue a otro |
| `POSTED` | Un usuario publicó un post |
| `LIKED_POST` | Un usuario dio like a un post |
| `COMMENTED_ON` | Un comentario pertenece a un post |
| `REPLIED_TO` | Un comentario responde a otro |
| `TAGGED_WITH` | Un post usa un hashtag |
| `SHARED` | Un usuario compartió un post |
| `MEMBER_OF` | Un usuario es miembro de un grupo |
| `BELONGS_TO` | Un post pertenece a un grupo |
| `BLOCKED` | Un usuario bloqueó a otro |
| `SAVED_POST` | Un usuario guardó un post |
| `LIKED_COMMENT` | Un usuario dio like a un comentario |

---

## Estructura del proyecto

```
Proyecto2_DB_Prueba/
├── backend/
│   ├── src/
│   │   ├── index.js          # Entry point Express
│   │   ├── db.js             # Conexión Neo4j + helpers
│   │   └── routes/
│   │       ├── nodes.js      # CRUD nodos
│   │       ├── relationships.js  # CRUD relaciones
│   │       ├── queries.js    # 6 consultas Cypher predefinidas
│   │       ├── csv.js        # Carga de CSVs
│   │       ├── stats.js      # Conteos generales
│   │       └── social.js     # Feed, explorar, grupos, perfil
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Feed.jsx          # Inicio / feed de posts
│   │   │   ├── Dashboard.jsx     # Estadísticas de la BD
│   │   │   ├── Explore.jsx       # Buscar usuarios
│   │   │   ├── Groups.jsx        # Listado de grupos
│   │   │   ├── UserProfile.jsx   # Perfil de usuario
│   │   │   ├── Nodes.jsx         # CRUD nodos (6 tabs)
│   │   │   ├── Relationships.jsx # CRUD relaciones (5 tabs)
│   │   │   ├── Queries.jsx       # Consultas Cypher predefinidas
│   │   │   ├── DataScience.jsx   # Algoritmos de análisis
│   │   │   ├── AdminPanel.jsx    # Panel CRUD alternativo
│   │   │   └── CsvUpload.jsx     # Carga de CSVs
│   │   ├── components/
│   │   │   ├── Sidebar.jsx       # Navegación lateral
│   │   │   ├── Navbar.jsx
│   │   │   ├── PostCard.jsx
│   │   │   ├── Table.jsx
│   │   │   └── RightSidebar.jsx
│   │   └── api/client.js         # Axios — todas las llamadas al backend
│   └── package.json
└── data/
    ├── generate_data.py  # Genera CSVs con datos falsos (Faker)
    ├── load_data.py      # Carga los CSVs a Neo4j AuraDB
    └── requirements.txt
```

---

## Configuración

### Variables de entorno

Crear `backend/.env`:

## Instalación y ejecución

### Backend

```bash
cd backend
npm install
npm run dev       # desarrollo con nodemon
# o
npm start         # producción
```

Corre en `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Corre en `http://localhost:5173`

### Generar datos (opcional)

```bash
cd data
pip install -r requirements.txt
python generate_data.py   # genera /data/csv/*.csv
python load_data.py       # carga los CSVs a Neo4j
```

Genera aproximadamente:
- 1500 usuarios
- 2000 posts
- 1000 comentarios
- 300 hashtags
- 200 grupos
- ~5000+ relaciones

---

## API — endpoints

### Nodos `GET|POST|PATCH|DELETE /api/nodes`

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/nodes` | Crear nodo (body: `{ labels, properties }`) |
| GET | `/api/nodes?label=User` | Listar/filtrar nodos |
| GET | `/api/nodes?label=User&aggregate=count` | Conteo |
| GET | `/api/nodes/:id` | Nodo por ID interno |
| PATCH | `/api/nodes/:id/properties` | Actualizar props de 1 nodo |
| PATCH | `/api/nodes/bulk/properties` | Actualizar props en varios nodos |
| DELETE | `/api/nodes/:id` | Eliminar 1 nodo |
| DELETE | `/api/nodes/bulk` | Eliminar múltiples nodos |
| DELETE | `/api/nodes/:id/properties` | Eliminar props de 1 nodo |
| DELETE | `/api/nodes/bulk/properties` | Eliminar props de varios nodos |

### Relaciones `GET|POST|PATCH|DELETE /api/relationships`

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/relationships` | Crear relación (`{ fromId, toId, type, properties }`) |
| GET | `/api/relationships?type=FOLLOWS&limit=20` | Listar relaciones |
| PATCH | `/api/relationships/:id/properties` | Actualizar props de 1 relación |
| PATCH | `/api/relationships/bulk/properties` | Actualizar props en varias |
| DELETE | `/api/relationships/:id` | Eliminar 1 relación |
| DELETE | `/api/relationships/bulk` | Eliminar múltiples relaciones |
| DELETE | `/api/relationships/:id/properties` | Eliminar props |
| DELETE | `/api/relationships/bulk/properties` | Eliminar props en bulk |

### Otros

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/stats` | Conteo de nodos y relaciones por tipo |
| GET | `/api/queries` | Lista de consultas disponibles (con Cypher) |
| GET | `/api/queries/:id` | Ejecutar consulta por ID |
| POST | `/api/csv/upload` | Subir CSV para carga masiva |
| GET | `/api/social/feed` | Posts recientes |
| GET | `/api/social/explore` | Usuarios para explorar |
| GET | `/api/social/groups` | Grupos |
| GET | `/api/social/profile/:username` | Perfil de usuario |

---

## Consultas Cypher predefinidas

| ID | Nombre | Autor |
|---|---|---|
| q1 | Top 10 usuarios con más seguidores | Diego Patzán |
| q2 | Hashtags más usados en posts | Diego Patzán |
| q3 | Usuarios que se siguen mutuamente | Erick Guerra |
| q4 | Posts con mayor engagement | Erick Guerra |
| q5 | Grupos con más posts publicados | Ihan Marroquin |
| q6 | Recomendación por intereses compartidos | Ihan Marroquin |

---

## Algoritmos de Data Science

**Influence Score** — Centralidad ponderada calculada en Cypher nativo:

```
Score = seguidores × 3 + likes recibidos × 2 + posts × 1.5 + grupos × 0.5
```

**Community Detection** — Detección de comunidades por intereses compartidos:

```cypher
UNWIND u.interests AS interest
GROUP BY interest
COUNT usuarios → comunidades por temática
```

---

## Páginas de la aplicación

| Ruta | Página | Descripción |
|---|---|---|
| `/` | Feed | Posts recientes de la red |
| `/dashboard` | Dashboard | Estadísticas generales de la BD |
| `/explore` | Explorar | Buscar y explorar usuarios |
| `/groups` | Grupos | Listado de comunidades |
| `/profile/:username` | Perfil | Detalle de usuario |
| `/nodes` | Gestión de Nodos | CRUD completo de nodos |
| `/relationships` | Gestión de Relaciones | CRUD completo de relaciones |
| `/queries` | Consultas | 6 consultas Cypher predefinidas |
| `/datasci` | Data Science | Algoritmos de análisis de grafos |
| `/admin` | Admin CRUD | Panel alternativo de administración |
| `/csv` | Cargar CSV | Carga masiva de datos |
