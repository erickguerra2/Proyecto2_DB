const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");

// GET /api/social/feed
router.get("/feed", async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const skip  = parseInt(req.query.skip)  || 0;
  try {
    const data = await runQuery(
      `MATCH (u:User)-[:POSTED]->(p:Post)
       OPTIONAL MATCH (p)-[:TAGGED_WITH]->(h:Hashtag)
       WITH u, p, collect(DISTINCT h.name)[0..3] AS hashtags
       RETURN u.username      AS username,
              u.isVerified    AS isVerified,
              u.userId        AS userId,
              p.postId        AS postId,
              p.content       AS content,
              p.mediaType     AS mediaType,
              toString(p.createdAt) AS createdAt,
              p.likesCount    AS likesCount,
              p.isPublic      AS isPublic,
              p.viewCount     AS viewCount,
              hashtags
       ORDER BY p.createdAt DESC
       SKIP $skip LIMIT $limit`,
      { limit, skip }
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/social/trending
router.get("/trending", async (req, res) => {
  try {
    const data = await runQuery(
      `MATCH (p:Post)-[:TAGGED_WITH]->(h:Hashtag)
       WITH h, count(p) AS postCount
       RETURN h.name AS name, h.isTrending AS isTrending, postCount
       ORDER BY postCount DESC LIMIT 10`
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/social/suggestions
router.get("/suggestions", async (req, res) => {
  try {
    const data = await runQuery(
      `MATCH (u:User)
       OPTIONAL MATCH (u)<-[:FOLLOWS]-(f:User)
       WITH u, count(f) AS followers
       RETURN u.username   AS username,
              u.userId     AS userId,
              u.isVerified AS isVerified,
              u.bio        AS bio,
              u.interests  AS interests,
              followers
       ORDER BY followers DESC LIMIT 8`
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/social/profile/:username
router.get("/profile/:username", async (req, res) => {
  try {
    const data = await runQuery(
      `MATCH (u:User {username: $username})
       OPTIONAL MATCH (u)<-[:FOLLOWS]-(follower:User)
       OPTIONAL MATCH (u)-[:FOLLOWS]->(following:User)
       OPTIONAL MATCH (u)-[:POSTED]->(p:Post)
       WITH u,
            count(DISTINCT follower)  AS followers,
            count(DISTINCT following) AS followingCount,
            count(DISTINCT p)         AS postCount,
            collect(DISTINCT {postId: p.postId, content: p.content,
                              mediaType: p.mediaType, likesCount: p.likesCount,
                              createdAt: toString(p.createdAt)})[0..6] AS recentPosts
       RETURN u.username   AS username,
              u.userId     AS userId,
              u.isVerified AS isVerified,
              u.bio        AS bio,
              u.interests  AS interests,
              toString(u.birthDate) AS birthDate,
              followers, followingCount, postCount, recentPosts`,
      { username: req.params.username }
    );
    if (!data.length) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(data[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/social/groups
router.get("/groups", async (req, res) => {
  try {
    const data = await runQuery(
      `MATCH (g:Group)
       OPTIONAL MATCH (g)<-[:MEMBER_OF]-(u:User)
       OPTIONAL MATCH (g)<-[:BELONGS_TO]-(p:Post)
       WITH g, count(DISTINCT u) AS memberCount, count(DISTINCT p) AS postCount
       RETURN g.groupId     AS groupId,
              g.name        AS name,
              g.description AS description,
              toString(g.createdAt) AS createdAt,
              g.isPrivate   AS isPrivate,
              g.topics      AS topics,
              g.rating      AS rating,
              memberCount, postCount
       ORDER BY memberCount DESC LIMIT 24`
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/social/explore-users
router.get("/explore-users", async (req, res) => {
  try {
    const data = await runQuery(
      `MATCH (u:User)
       OPTIONAL MATCH (u)<-[:FOLLOWS]-(f:User)
       OPTIONAL MATCH (u)-[:POSTED]->(p:Post)
       WITH u, count(DISTINCT f) AS followers, count(DISTINCT p) AS posts
       RETURN u.username   AS username,
              u.userId     AS userId,
              u.isVerified AS isVerified,
              u.bio        AS bio,
              u.interests  AS interests,
              followers, posts
       ORDER BY followers DESC LIMIT 12`
    );
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/social/like
router.post("/like", async (req, res) => {
  const { userId, postId } = req.body;
  try {
    await runQuery(
      `MATCH (u:User {userId: $userId}), (p:Post {postId: $postId})
       MERGE (u)-[r:LIKED_POST]->(p)
       ON CREATE SET r.likedAt = date(), r.reactionType = 'like', r.isActive = true,
                     p.likesCount = p.likesCount + 1
       RETURN r`,
      { userId, postId }
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/social/follow
router.post("/follow", async (req, res) => {
  const { fromUserId, toUserId } = req.body;
  try {
    await runQuery(
      `MATCH (a:User {userId: $fromUserId}), (b:User {userId: $toUserId})
       MERGE (a)-[r:FOLLOWS]->(b)
       ON CREATE SET r.since = date(), r.notificationsEnabled = true, r.closeFriend = false,
                     b.followersCount = b.followersCount + 1
       RETURN r`,
      { fromUserId, toUserId }
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
