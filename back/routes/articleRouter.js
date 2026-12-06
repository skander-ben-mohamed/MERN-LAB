const express = require ("express") ;
const router = express . Router () ;
const articleController = require ("../controller/articleController") ;
const { protect } = require ("../middlewares/authMiddleware") ;
// Remarque capitale : Le préfixe '/api/articles' est défini dans server.js.
// Ici, '/' représente donc la racine de la ressource : '/api/articles' !

// Public read routes (Session 7: catalogue + detail, no token needed)
router.get("/", articleController.getAllArticles);
router.get("/:id", articleController.getArticleById);

// Protected write operations (Session 8: JWT Bearer required)
router.post ("/", protect , articleController.createArticle ) ;
router.put("/:id", protect , articleController.updateArticle ) ;
router.delete ("/:id", protect , articleController.deleteArticle ) ;
module.exports = router ;
