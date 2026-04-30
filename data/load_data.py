import csv
import os
from neo4j import GraphDatabase
from dotenv import load_dotenv

load_dotenv()

URI = os.getenv("NEO4J_URI")
USER = os.getenv("NEO4J_USERNAME")
PASSWORD = os.getenv("NEO4J_PASSWORD")
DB = os.getenv("NEO4J_DATABASE", "neo4j")

driver = GraphDatabase.driver(URI, auth=(USER, PASSWORD))
BATCH = 500


def run_batch(session, query, rows):
    for i in range(0, len(rows), BATCH):
        session.run(query, rows=rows[i : i + BATCH])


def load_csv(filename):
    with open(f"csv/{filename}", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def b(val):
    return val == "True"


def setup_constraints():
    print("Creando constraints...")
    stmts = [
        "CREATE CONSTRAINT user_id IF NOT EXISTS FOR (n:User) REQUIRE n.userId IS UNIQUE",
        "CREATE CONSTRAINT post_id IF NOT EXISTS FOR (n:Post) REQUIRE n.postId IS UNIQUE",
        "CREATE CONSTRAINT comment_id IF NOT EXISTS FOR (n:Comment) REQUIRE n.commentId IS UNIQUE",
        "CREATE CONSTRAINT hashtag_id IF NOT EXISTS FOR (n:Hashtag) REQUIRE n.tagId IS UNIQUE",
        "CREATE CONSTRAINT group_id IF NOT EXISTS FOR (n:Group) REQUIRE n.groupId IS UNIQUE",
    ]
    with driver.session(database=DB) as s:
        for stmt in stmts:
            s.run(stmt)
    print("  ✓ Constraints OK")


def load_users():
    rows = load_csv("users.csv")
    print(f"Cargando {len(rows)} usuarios...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MERGE (u:User {userId: r.userId})
        SET u.username        = r.username,
            u.email           = r.email,
            u.birthDate       = date(r.birthDate),
            u.isVerified      = (r.isVerified = 'True'),
            u.followersCount  = toInteger(r.followersCount),
            u.interests       = CASE WHEN r.interests <> '' THEN split(r.interests,'|') ELSE [] END,
            u.bio             = r.bio
        """, rows)
    print("  ✓ Usuarios cargados")


def load_posts():
    rows = load_csv("posts.csv")
    print(f"Cargando {len(rows)} posts...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MERGE (p:Post {postId: r.postId})
        SET p.content    = r.content,
            p.mediaType  = r.mediaType,
            p.createdAt  = date(r.createdAt),
            p.likesCount = toInteger(r.likesCount),
            p.isPublic   = (r.isPublic = 'True'),
            p.tags       = CASE WHEN r.tags <> '' THEN split(r.tags,'|') ELSE [] END,
            p.viewCount  = toFloat(r.viewCount)
        """, rows)
    print("  ✓ Posts cargados")


def load_comments():
    rows = load_csv("comments.csv")
    print(f"Cargando {len(rows)} comentarios...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MERGE (c:Comment {commentId: r.commentId})
        SET c.text       = r.text,
            c.createdAt  = date(r.createdAt),
            c.likesCount = toInteger(r.likesCount),
            c.isEdited   = (r.isEdited = 'True'),
            c.mentions   = CASE WHEN r.mentions <> '' THEN split(r.mentions,'|') ELSE [] END
        """, rows)
    print("  ✓ Comentarios cargados")


def load_hashtags():
    rows = load_csv("hashtags.csv")
    print(f"Cargando {len(rows)} hashtags...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MERGE (h:Hashtag {tagId: r.tagId})
        SET h.name          = r.name,
            h.postCount     = toInteger(r.postCount),
            h.createdAt     = date(r.createdAt),
            h.isTrending    = (r.isTrending = 'True'),
            h.relatedTopics = CASE WHEN r.relatedTopics <> '' THEN split(r.relatedTopics,'|') ELSE [] END
        """, rows)
    print("  ✓ Hashtags cargados")


def load_groups():
    rows = load_csv("groups.csv")
    print(f"Cargando {len(rows)} grupos...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MERGE (g:Group {groupId: r.groupId})
        SET g.name        = r.name,
            g.description = r.description,
            g.createdAt   = date(r.createdAt),
            g.memberCount = toInteger(r.memberCount),
            g.isPrivate   = (r.isPrivate = 'True'),
            g.topics      = CASE WHEN r.topics <> '' THEN split(r.topics,'|') ELSE [] END,
            g.rating      = toFloat(r.rating)
        """, rows)
    print("  ✓ Grupos cargados")


def load_follows():
    rows = load_csv("follows.csv")
    print(f"Cargando {len(rows)} FOLLOWS...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (a:User {userId: r.fromUser}), (b:User {userId: r.toUser})
        MERGE (a)-[rel:FOLLOWS {since: date(r.since)}]->(b)
        SET rel.notificationsEnabled = (r.notificationsEnabled = 'True'),
            rel.closeFriend          = (r.closeFriend = 'True')
        """, rows)
    print("  ✓ FOLLOWS cargados")


def load_posted():
    rows = load_csv("posted.csv")
    print(f"Cargando {len(rows)} POSTED...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (u:User {userId: r.userId}), (p:Post {postId: r.postId})
        MERGE (u)-[rel:POSTED]->(p)
        SET rel.postedAt   = date(r.postedAt),
            rel.deviceUsed = r.deviceUsed,
            rel.location   = r.location
        """, rows)
    print("  ✓ POSTED cargados")


def load_liked_post():
    rows = load_csv("liked_post.csv")
    print(f"Cargando {len(rows)} LIKED_POST...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (u:User {userId: r.userId}), (p:Post {postId: r.postId})
        MERGE (u)-[rel:LIKED_POST {likedAt: date(r.likedAt)}]->(p)
        SET rel.reactionType = r.reactionType,
            rel.isActive     = (r.isActive = 'True')
        """, rows)
    print("  ✓ LIKED_POST cargados")


def load_commented_on():
    rows = load_csv("commented_on.csv")
    print(f"Cargando {len(rows)} COMMENTED_ON...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (u:User {userId: r.userId}), (p:Post {postId: r.postId})
        MERGE (u)-[rel:COMMENTED_ON {commentId: r.commentId}]->(p)
        SET rel.commentedAt  = date(r.commentedAt),
            rel.isAnonymous  = (r.isAnonymous = 'True')
        """, rows)
    print("  ✓ COMMENTED_ON cargados")


def load_replied_to():
    rows = load_csv("replied_to.csv")
    print(f"Cargando {len(rows)} REPLIED_TO...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (a:Comment {commentId: r.fromComment}), (b:Comment {commentId: r.toComment})
        MERGE (a)-[rel:REPLIED_TO]->(b)
        SET rel.repliedAt     = date(r.repliedAt),
            rel.isQuote       = (r.isQuote = 'True'),
            rel.mentionedUser = r.mentionedUser
        """, rows)
    print("  ✓ REPLIED_TO cargados")


def load_tagged_with():
    rows = load_csv("tagged_with.csv")
    print(f"Cargando {len(rows)} TAGGED_WITH...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (p:Post {postId: r.postId}), (h:Hashtag {tagId: r.tagId})
        MERGE (p)-[rel:TAGGED_WITH]->(h)
        SET rel.taggedAt       = date(r.taggedAt),
            rel.isPrimary      = (r.isPrimary = 'True'),
            rel.relevanceScore = toFloat(r.relevanceScore)
        """, rows)
    print("  ✓ TAGGED_WITH cargados")


def load_shared():
    rows = load_csv("shared.csv")
    print(f"Cargando {len(rows)} SHARED...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (u:User {userId: r.userId}), (p:Post {postId: r.postId})
        MERGE (u)-[rel:SHARED {sharedAt: date(r.sharedAt)}]->(p)
        SET rel.shareMessage = r.shareMessage,
            rel.isPublic     = (r.isPublic = 'True')
        """, rows)
    print("  ✓ SHARED cargados")


def load_member_of():
    rows = load_csv("member_of.csv")
    print(f"Cargando {len(rows)} MEMBER_OF...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (u:User {userId: r.userId}), (g:Group {groupId: r.groupId})
        MERGE (u)-[rel:MEMBER_OF {joinedAt: date(r.joinedAt)}]->(g)
        SET rel.role     = r.role,
            rel.isActive = (r.isActive = 'True')
        """, rows)
    print("  ✓ MEMBER_OF cargados")


def load_belongs_to():
    rows = load_csv("belongs_to.csv")
    print(f"Cargando {len(rows)} BELONGS_TO...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (p:Post {postId: r.postId}), (g:Group {groupId: r.groupId})
        MERGE (p)-[rel:BELONGS_TO]->(g)
        SET rel.postedInGroupAt = date(r.postedInGroupAt),
            rel.isPinned        = (r.isPinned = 'True'),
            rel.approvedBy      = r.approvedBy
        """, rows)
    print("  ✓ BELONGS_TO cargados")


def load_blocked():
    rows = load_csv("blocked.csv")
    print(f"Cargando {len(rows)} BLOCKED...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (a:User {userId: r.fromUser}), (b:User {userId: r.toUser})
        MERGE (a)-[rel:BLOCKED {blockedAt: date(r.blockedAt)}]->(b)
        SET rel.reason      = r.reason,
            rel.isTemporary = (r.isTemporary = 'True')
        """, rows)
    print("  ✓ BLOCKED cargados")


def load_saved_post():
    rows = load_csv("saved_post.csv")
    print(f"Cargando {len(rows)} SAVED_POST...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (u:User {userId: r.userId}), (p:Post {postId: r.postId})
        MERGE (u)-[rel:SAVED_POST {savedAt: date(r.savedAt)}]->(p)
        SET rel.collectionName = r.collectionName,
            rel.reminderSet    = (r.reminderSet = 'True')
        """, rows)
    print("  ✓ SAVED_POST cargados")


def load_liked_comment():
    rows = load_csv("liked_comment.csv")
    print(f"Cargando {len(rows)} LIKED_COMMENT...")
    with driver.session(database=DB) as s:
        run_batch(s, """
        UNWIND $rows AS r
        MATCH (u:User {userId: r.userId}), (c:Comment {commentId: r.commentId})
        MERGE (u)-[rel:LIKED_COMMENT {likedAt: date(r.likedAt)}]->(c)
        SET rel.reactionType = r.reactionType,
            rel.isActive     = (r.isActive = 'True')
        """, rows)
    print("  ✓ LIKED_COMMENT cargados")


if __name__ == "__main__":
    print("=== Cargando datos en Neo4j AuraDB ===\n")
    setup_constraints()
    print()
    load_users()
    load_posts()
    load_comments()
    load_hashtags()
    load_groups()
    print()
    load_follows()
    load_posted()
    load_liked_post()
    load_commented_on()
    load_replied_to()
    load_tagged_with()
    load_shared()
    load_member_of()
    load_belongs_to()
    load_blocked()
    load_saved_post()
    load_liked_comment()
    driver.close()
    print("\n✅ Carga completa en Neo4j AuraDB")
