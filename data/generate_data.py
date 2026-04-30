import random
import csv
import os
from datetime import date, timedelta
from faker import Faker

fake = Faker("es_MX")
random.seed(42)

os.makedirs("csv", exist_ok=True)

NUM_USERS = 1500
NUM_POSTS = 2000
NUM_COMMENTS = 1000
NUM_HASHTAGS = 300
NUM_GROUPS = 200

INTERESTS = ["música", "viajes", "tecnología", "fotografía", "deportes", "cocina",
             "arte", "cine", "moda", "gaming", "naturaleza", "lectura", "fitness",
             "política", "ciencia", "negocios", "salud", "educación"]
TOPICS = ["fotografía", "arte", "deportes", "tecnología", "viajes", "música",
          "cocina", "gaming", "moda", "naturaleza", "educación", "salud"]
MEDIA_TYPES = ["image", "video", "text"]
REACTIONS = ["like", "love", "wow", "haha", "sad", "angry"]
DEVICES = ["mobile", "desktop", "tablet"]
ROLES = ["admin", "moderator", "member"]
COLLECTIONS = ["Favoritos", "Para leer", "Inspiración", "Trabajo", "Recetas", "Ideas"]
BLOCK_REASONS = ["spam", "acoso", "contenido inapropiado", "bot", "ofensivo"]


def rdate(y0=2020, y1=2026):
    s = date(y0, 1, 1)
    e = date(y1, 4, 28)
    return (s + timedelta(days=random.randint(0, (e - s).days))).isoformat()


def rlist(pool, lo=1, hi=4):
    return "|".join(random.sample(pool, random.randint(lo, min(hi, len(pool)))))


def write_csv(path, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)
    print(f"  OK {path}  ({len(rows)} filas)")


# ── NODOS ────────────────────────────────────────────────────────────────────

print("Generando nodos...")

user_ids = [f"user-{i:04d}" for i in range(1, NUM_USERS + 1)]
users = []
used_usernames = set()
for uid in user_ids:
    uname = fake.user_name() + str(random.randint(10, 999))
    while uname in used_usernames:
        uname = fake.user_name() + str(random.randint(10, 999))
    used_usernames.add(uname)
    users.append({
        "userId": uid,
        "username": uname,
        "email": fake.email(),
        "birthDate": rdate(1970, 2004),
        "isVerified": random.choice(["True", "False"]),
        "followersCount": random.randint(0, 50000),
        "interests": rlist(INTERESTS, 1, 4),
        "bio": fake.sentence(nb_words=10),
    })
write_csv("csv/users.csv", users)

post_ids = [f"post-{i:04d}" for i in range(1, NUM_POSTS + 1)]
posts = []
for pid in post_ids:
    posts.append({
        "postId": pid,
        "content": fake.text(max_nb_chars=200),
        "mediaType": random.choice(MEDIA_TYPES),
        "createdAt": rdate(2022, 2026),
        "likesCount": random.randint(0, 10000),
        "isPublic": random.choice(["True", "False"]),
        "tags": rlist(TOPICS, 1, 3),
        "viewCount": round(random.uniform(100.0, 100000.0), 1),
    })
write_csv("csv/posts.csv", posts)

comment_ids = [f"cmt-{i:04d}" for i in range(1, NUM_COMMENTS + 1)]
unames = [u["username"] for u in users]
comments = []
for cid in comment_ids:
    mentioned = random.sample(unames, random.randint(0, 2))
    comments.append({
        "commentId": cid,
        "text": fake.sentence(nb_words=random.randint(5, 20)),
        "createdAt": rdate(2022, 2026),
        "likesCount": random.randint(0, 500),
        "isEdited": random.choice(["True", "False"]),
        "mentions": "|".join(["@" + u for u in mentioned]),
    })
write_csv("csv/comments.csv", comments)

hashtag_ids = [f"tag-{i:03d}" for i in range(1, NUM_HASHTAGS + 1)]
tag_names_set = set()
while len(tag_names_set) < NUM_HASHTAGS:
    tag_names_set.add(fake.word() + str(random.randint(1, 9999)))
tag_names = list(tag_names_set)
hashtags = []
for i, tid in enumerate(hashtag_ids):
    hashtags.append({
        "tagId": tid,
        "name": tag_names[i],
        "postCount": random.randint(1, 10000),
        "createdAt": rdate(2020, 2024),
        "isTrending": random.choice(["True", "False"]),
        "relatedTopics": rlist(TOPICS, 1, 3),
    })
write_csv("csv/hashtags.csv", hashtags)

group_ids = [f"grp-{i:03d}" for i in range(1, NUM_GROUPS + 1)]
groups = []
for gid in group_ids:
    groups.append({
        "groupId": gid,
        "name": fake.catch_phrase()[:60],
        "description": fake.text(max_nb_chars=120),
        "createdAt": rdate(2020, 2025),
        "memberCount": random.randint(2, 5000),
        "isPrivate": random.choice(["True", "False"]),
        "topics": rlist(TOPICS, 1, 3),
        "rating": round(random.uniform(1.0, 5.0), 1),
    })
write_csv("csv/groups.csv", groups)

# ── RELACIONES ────────────────────────────────────────────────────────────────

print("\nGenerando relaciones...")

# FOLLOWS — cada usuario sigue al menos 1 otro (grafo conexo)
follows = []
seen_follows = set()
for u in users:
    targets = random.sample([x for x in user_ids if x != u["userId"]], random.randint(1, 5))
    for t in targets:
        key = (u["userId"], t)
        if key not in seen_follows:
            seen_follows.add(key)
            follows.append({
                "fromUser": u["userId"],
                "toUser": t,
                "since": rdate(2020, 2026),
                "notificationsEnabled": random.choice(["True", "False"]),
                "closeFriend": random.choice(["True", "False"]),
            })
write_csv("csv/follows.csv", follows)

# POSTED — cada post tiene un autor
posted_rels = []
for p in posts:
    posted_rels.append({
        "userId": random.choice(user_ids),
        "postId": p["postId"],
        "postedAt": p["createdAt"],
        "deviceUsed": random.choice(DEVICES),
        "location": fake.city(),
    })
write_csv("csv/posted.csv", posted_rels)

# LIKED_POST
liked_post = []
for _ in range(3000):
    liked_post.append({
        "userId": random.choice(user_ids),
        "postId": random.choice(post_ids),
        "likedAt": rdate(2022, 2026),
        "reactionType": random.choice(REACTIONS),
        "isActive": random.choice(["True", "False"]),
    })
write_csv("csv/liked_post.csv", liked_post)

# COMMENTED_ON — cada comentario enlaza usuario ↔ post
commented_on = []
for c in comments:
    commented_on.append({
        "userId": random.choice(user_ids),
        "postId": random.choice(post_ids),
        "commentId": c["commentId"],
        "commentedAt": c["createdAt"],
        "isAnonymous": random.choice(["True", "False"]),
    })
write_csv("csv/commented_on.csv", commented_on)

# REPLIED_TO — comentario responde a otro comentario (con propiedades)
replied_to = []
cids = comment_ids[:]
for _ in range(400):
    src, tgt = random.sample(cids, 2)
    replied_to.append({
        "fromComment": src,
        "toComment": tgt,
        "repliedAt": rdate(2022, 2026),
        "isQuote": random.choice(["True", "False"]),
        "mentionedUser": "@" + random.choice(unames),
    })
write_csv("csv/replied_to.csv", replied_to)

# TAGGED_WITH — cada post tiene al menos 1 hashtag (grafo conexo)
tagged_with = []
for p in posts:
    tags = random.sample(hashtag_ids, random.randint(1, 4))
    for i, tid in enumerate(tags):
        tagged_with.append({
            "postId": p["postId"],
            "tagId": tid,
            "taggedAt": p["createdAt"],
            "isPrimary": "True" if i == 0 else "False",
            "relevanceScore": round(random.uniform(0.1, 1.0), 2),
        })
write_csv("csv/tagged_with.csv", tagged_with)

# SHARED
shared = []
for _ in range(1000):
    shared.append({
        "userId": random.choice(user_ids),
        "postId": random.choice(post_ids),
        "sharedAt": rdate(2022, 2026),
        "shareMessage": fake.sentence(nb_words=5),
        "isPublic": random.choice(["True", "False"]),
    })
write_csv("csv/shared.csv", shared)

# MEMBER_OF — cada grupo tiene al menos 1 miembro
member_of = []
for g in groups:
    member_of.append({
        "userId": random.choice(user_ids),
        "groupId": g["groupId"],
        "joinedAt": rdate(2020, 2026),
        "role": "admin",
        "isActive": "True",
    })
for _ in range(2000):
    member_of.append({
        "userId": random.choice(user_ids),
        "groupId": random.choice(group_ids),
        "joinedAt": rdate(2020, 2026),
        "role": random.choice(ROLES),
        "isActive": random.choice(["True", "False"]),
    })
write_csv("csv/member_of.csv", member_of)

# BELONGS_TO — algunos posts pertenecen a grupos
belongs_to = []
for p in posts:
    if random.random() < 0.5:
        belongs_to.append({
            "postId": p["postId"],
            "groupId": random.choice(group_ids),
            "postedInGroupAt": p["createdAt"],
            "isPinned": random.choice(["True", "False"]),
            "approvedBy": random.choice(unames),
        })
write_csv("csv/belongs_to.csv", belongs_to)

# BLOCKED
blocked = []
for _ in range(200):
    u1, u2 = random.sample(user_ids, 2)
    blocked.append({
        "fromUser": u1,
        "toUser": u2,
        "blockedAt": rdate(2021, 2026),
        "reason": random.choice(BLOCK_REASONS),
        "isTemporary": random.choice(["True", "False"]),
    })
write_csv("csv/blocked.csv", blocked)

# SAVED_POST
saved_post = []
for _ in range(1500):
    saved_post.append({
        "userId": random.choice(user_ids),
        "postId": random.choice(post_ids),
        "savedAt": rdate(2022, 2026),
        "collectionName": random.choice(COLLECTIONS),
        "reminderSet": random.choice(["True", "False"]),
    })
write_csv("csv/saved_post.csv", saved_post)

# LIKED_COMMENT
liked_comment = []
for _ in range(1000):
    liked_comment.append({
        "userId": random.choice(user_ids),
        "commentId": random.choice(comment_ids),
        "likedAt": rdate(2022, 2026),
        "reactionType": random.choice(REACTIONS),
        "isActive": random.choice(["True", "False"]),
    })
write_csv("csv/liked_comment.csv", liked_comment)

total = NUM_USERS + NUM_POSTS + NUM_COMMENTS + NUM_HASHTAGS + NUM_GROUPS
print(f"\nGeneracion completa -> {total} nodos totales")
print(f"   User:{NUM_USERS}  Post:{NUM_POSTS}  Comment:{NUM_COMMENTS}  Hashtag:{NUM_HASHTAGS}  Group:{NUM_GROUPS}")
